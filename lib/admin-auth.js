import { NextResponse } from 'next/server';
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
  // The conflict update serializes increments across all server instances.
  const bucket=Math.floor(now/windowMs),id=key+':'+bucket;
  const {rows:[row]}=await db.query(
    'INSERT INTO portfolio.rate_limits(id,count,expires_at) VALUES($1,1,$2) ON CONFLICT(id) DO UPDATE SET count=LEAST(portfolio.rate_limits.count+1,$3) RETURNING count',
    [id,new Date((bucket+2)*windowMs),limit+1]);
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
  const {rows:[row]}=await db.query('UPDATE portfolio.admin_sessions SET last_seen=$1 WHERE id=$2 AND epoch=$3 AND expires_at>$1 AND last_seen>$4 RETURNING id',[now,id,epoch(config),new Date(now.getTime()-SESSION_IDLE)]);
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
  const accepted=await db.query('INSERT INTO portfolio.admin_state(id,counter,updated_at) VALUES($1,$2,now()) ON CONFLICT(id) DO UPDATE SET counter=EXCLUDED.counter,updated_at=now() WHERE portfolio.admin_state.counter<EXCLUDED.counter RETURNING id',[id,counter]);
  if(!accepted.rowCount)throw new HttpError(401,'Invalid credentials or verification code');
  const token=randomToken(),now=new Date();
  await db.query('INSERT INTO portfolio.admin_sessions(id,epoch,created_at,last_seen,expires_at) VALUES($1,$2,$3,$3,$4)',[sha256(token),epoch(config),now,new Date(now.getTime()+SESSION_MAX)]);
  await audit(db,'login_success');
  const response=json({ok:true});response.cookies.set(cookieName(config),token,{httpOnly:true,secure:config.secure,sameSite:'strict',path:'/',maxAge:SESSION_MAX/1000});
  return response;
}
export async function logout(request,ctx){
  await ctx.db.query('DELETE FROM portfolio.admin_sessions WHERE id=$1',[ctx.sessionId]);await audit(ctx.db,'logout');
  const r=json({ok:true});r.cookies.set(cookieName(ctx.config),'',{httpOnly:true,secure:ctx.config.secure,sameSite:'strict',path:'/',maxAge:0});return r;
}
export function parseId(id){if(typeof id!=='string'||!/^[1-9][0-9]{0,18}$/.test(id)||BigInt(id)>9223372036854775807n)throw new HttpError(400,'Invalid record ID');return id;}
