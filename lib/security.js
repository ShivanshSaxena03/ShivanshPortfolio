import { createHash, createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt=promisify(scryptCallback);
export const PASSWORD_OPTIONS={N:32768,r:8,p:3,maxmem:64*1024*1024};
export const randomToken=()=>randomBytes(32).toString('base64url');
export const sha256=(value)=>createHash('sha256').update(value).digest('hex');
function equal(a,b){return a.length===b.length&&timingSafeEqual(a,b);}
export async function passwordHash(password,salt=randomBytes(16)){
  const key=await scrypt(password,salt,64,PASSWORD_OPTIONS);
  return 'scrypt:'+salt.toString('hex')+':'+key.toString('hex');
}
export async function verifyPassword(password,encoded){
  if(typeof password!=='string'||password.length>256||!/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/.test(encoded||''))return false;
  const [,salt,hash]=encoded.split(':');
  const actual=await scrypt(password,Buffer.from(salt,'hex'),64,PASSWORD_OPTIONS);
  return equal(actual,Buffer.from(hash,'hex'));
}
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function encodeBase32(bytes){
  let value=0,bits=0,out='';for(const b of bytes){value=(value<<8)|b;bits+=8;while(bits>=5){out+=alphabet[(value>>>(bits-5))&31];bits-=5;}}
  if(bits)out+=alphabet[(value<<(5-bits))&31];return out;
}
export function decodeBase32(s){
  if(typeof s!=='string'||!/^[A-Z2-7]{32,128}$/.test(s))throw Error('Invalid TOTP secret');
  let bits=0,value=0,out=[];for(const c of s){value=(value<<5)|alphabet.indexOf(c);bits+=5;if(bits>=8){out.push((value>>>(bits-8))&255);bits-=8;}}return Buffer.from(out);
}
export function totpAt(secret,counter){
  const buffer=Buffer.alloc(8);buffer.writeBigUInt64BE(BigInt(counter));
  const h=createHmac('sha1',decodeBase32(secret)).update(buffer).digest();
  const offset=h[h.length-1]&15;return String((h.readUInt32BE(offset)&0x7fffffff)%1000000).padStart(6,'0');
}
export function matchTotp(secret,code,time=Date.now()){
  if(typeof code!=='string'||!/^\d{6}$/.test(code))return null;
  const current=Math.floor(time/30000);
  for(const counter of [current,current-1,current+1])if(equal(Buffer.from(totpAt(secret,counter)),Buffer.from(code)))return counter;
  return null;
}
export function getSecurityConfig(){
  const {APP_ORIGIN,ADMIN_PASSWORD_HASH,ADMIN_TOTP_SECRET,ADMIN_SECURITY_KEY}=process.env;
  let origin;try{const u=new URL(APP_ORIGIN);if(u.origin!==APP_ORIGIN||u.username||u.password)return null;
    const loopback=['localhost','127.0.0.1','[::1]'].includes(u.hostname);
    if(u.protocol!=='https:'&&!(u.protocol==='http:'&&loopback))return null;origin=u.origin;
  }catch{return null;}
  if(!/^[A-Za-z0-9_-]{43,128}$/.test(ADMIN_SECURITY_KEY||''))return null;
  if(!/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/.test(ADMIN_PASSWORD_HASH||''))return null;
  try{decodeBase32(ADMIN_TOTP_SECRET);}catch{return null;}
  return {origin,passwordHash:ADMIN_PASSWORD_HASH,totpSecret:ADMIN_TOTP_SECRET,key:ADMIN_SECURITY_KEY,secure:origin.startsWith('https:')};
}
export function originMatches(request,origin){
  return request.headers.get('origin')===origin && !['cross-site'].includes(request.headers.get('sec-fetch-site'));
}
export function privateKey(value,key){return createHmac('sha256',key).update(value).digest('hex');}
export function identityKey(request,config){
  // Only accept proxy-provided IPs when the deployment is explicitly trusted.
  // Vercel sets x-vercel-forwarded-for. Never trust arbitrary forwarded headers.
  const header=process.env.VERCEL==='1'?'x-vercel-forwarded-for':process.env.TRUSTED_IP_HEADER;
  const ip=header?(request.headers.get(header)||'unknown').split(',')[0].trim().slice(0,100):'unknown';
  return privateKey(ip,config.key);
}
export class HttpError extends Error{constructor(status,message){super(message);this.status=status;}}
export async function readJson(request,max=8192){
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))throw new HttpError(415,'JSON required');
  const declared=Number(request.headers.get('content-length')||0);if(declared>max)throw new HttpError(413,'Request too large');
  if(!request.body)throw new HttpError(400,'Invalid request');
  const reader=request.body.getReader();let size=0;const chunks=[];
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();throw new HttpError(413,'Request too large');}chunks.push(Buffer.from(value));}}
  finally{reader.releaseLock();}
  try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks)));}catch{throw new HttpError(400,'Invalid JSON');}
}
