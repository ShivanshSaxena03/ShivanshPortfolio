import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDb, audit } from './db.js';
import { getSecurityConfig, originMatches, identityKey, randomToken, sha256, privateKey, HttpError, verifyPassword, matchTotp } from './security.js';
export const SESSION_MAX=8*60*60*1000,SESSION_IDLE=30*60*1000;
export function json(data,status=200,headers={}){
  return NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store, max-age=0','Pragma':'no-cache','X-Content-Type-Options':'nosniff',...headers}});
}
export function errorResponse(error){
  if(error instanceof HttpError)return json({error:error.message},error.status,error.status===429?{'Retry-After':'60'}:{});
  console.error('Portfolio protected operation failed');return json({error:'Service temporarily unavailable'},503);
}
export async function securityContext(request,{mutation=false}={}){
  const config=getSecurityConfig();if(!config)throw new HttpError(503,'Admin or inquiry service is not configured');
  if(mutation&&!originMatches(request,config.origin))throw new HttpError(403,'Request origin not allowed');
  return {config,db:await getDb(),identity:identityKey(request,config)};
}
export async function takeRate(db,key,limit,windowMs,now=Date.now()){
  // A counter per fixed window; _id is unique and increment is atomic across instances.
  const bucket=Math.floor(now/windowMs);
  const id=key+':'+bucket;
  let row;
  try{row=await db.collection('rate_limits').findOneAndUpdate({_id:id},{$inc:{count:1},$setOnInsert:{expiresAt:new Date((bucket+2)*windowMs)}},{upsert:true,returnDocument:'after'});}
  catch(e){if(e.code!==11000)throw e;row=await db.collection('rate_limits').findOneAndUpdate({_id:id},{$inc:{count:1}},{returnDocument:'after'});}
  if(!row||row.count>limit)throw new HttpError(429,'Too many requests. Try again later.');
}
function cookieName(config){return config.secure?'__Host-portfolio_admin':'portfolio_admin_local';}
function epoch(config){return privateKey(config.passwordHash+':'+config.totpSecret,config.key);}
function tokenFrom(request,config){const t=request.cookies.get(cookieName(config))?.value;return typeof t==='string'&&/^[A-Za-z0-9_-]{43}$/.test(t)?t:null;}
export async function adminContext(request,{mutation=false}={}){
  const context=await securityContext(request,{mutation});const {db,config,identity}=context;
  await takeRate(db,'admin-request:'+identity,180,60000);
  const token=tokenFrom(request,config);if(!token)throw new HttpError(401,'Sign in required');
  const now=new Date(),id=sha256(token);
  const row=await db.collection('admin_sessions').findOneAndUpdate({_id:id,epoch:epoch(config),expiresAt:{$gt:now},lastSeen:{$gt:new Date(now.getTime()-SESSION_IDLE)}},{$set:{lastSeen:now}},{returnDocument:'after'});
  if(!row)throw new HttpError(401,'Session expired. Sign in again.');
  return {...context,sessionId:id};
}
export async function login(request,body,context){
  const {config,db,identity}=context;
  // Both local and global limits precede the memory-hard password operation.
  await takeRate(db,'login-global',25,15*60000);
  await takeRate(db,'login-ip:'+identity,5,15*60000);
  const pw=typeof body?.password==='string'?body.password:'';
  const code=typeof body?.code==='string'?body.code:'';
  const correct=await verifyPassword(pw,config.passwordHash);
  const counter=matchTotp(config.totpSecret,code);
  if(!correct||counter===null){await audit(db,'login_failed');throw new HttpError(401,'Invalid credentials or verification code');}
  // Prevent a previously accepted authenticator code from being replayed.
  const id='totp:'+epoch(config);
  try{
    const r=await db.collection('admin_state').updateOne({_id:id,counter:{$lt:counter}},{$set:{counter,updatedAt:new Date()}},{upsert:true});
    if(r.matchedCount===0&&r.upsertedCount===0)throw new HttpError(401,'Invalid credentials or verification code');
  }catch(e){if(e.code===11000)throw new HttpError(401,'Invalid credentials or verification code');throw e;}
  const token=randomToken(),now=new Date();
  await db.collection('admin_sessions').insertOne({_id:sha256(token),epoch:epoch(config),createdAt:now,lastSeen:now,expiresAt:new Date(now.getTime()+SESSION_MAX)});
  await audit(db,'login_success');
  const response=json({ok:true});response.cookies.set(cookieName(config),token,{httpOnly:true,secure:config.secure,sameSite:'strict',path:'/',maxAge:SESSION_MAX/1000});
  return response;
}
export async function logout(request,ctx){
  await ctx.db.collection('admin_sessions').deleteOne({_id:ctx.sessionId});await audit(ctx.db,'logout');
  const r=json({ok:true});r.cookies.set(cookieName(ctx.config),'',{httpOnly:true,secure:ctx.config.secure,sameSite:'strict',path:'/',maxAge:0});return r;
}
export function parseId(id){if(typeof id!=='string'||!/^[0-9a-f]{24}$/i.test(id))throw new HttpError(400,'Invalid record ID');return new ObjectId(id);}
