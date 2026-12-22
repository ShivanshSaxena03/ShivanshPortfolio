import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto';
import { decodeBase32, encodeBase32, privateKey, HttpError } from './security.js';

// The Vercel credentials are the bootstrap and offline recovery mechanism.
// A database override applies only to the exact generation of those credentials.
export function epoch(config){return privateKey(config.passwordHash+':'+config.totpSecret,config.key);}
const encryptionKey=config=>createHmac('sha256',config.key).update('portfolio-admin-encryption-v1').digest();
export function seal(config,purpose,value){
  const nonce=randomBytes(12), cipher=createCipheriv('aes-256-gcm',encryptionKey(config),nonce);
  cipher.setAAD(Buffer.from(purpose));
  const ciphertext=Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);
  return [nonce,cipher.getAuthTag(),ciphertext].map(b=>b.toString('base64url')).join('.');
}
export function unseal(config,purpose,token){
  if(typeof token!=='string'||token.length>2048||!/^[-\w]+\.[-\w]+\.[-\w]+$/.test(token))throw Error('Invalid encrypted value');
  const [nonce,tag,body]=token.split('.').map(s=>Buffer.from(s,'base64url'));
  if(nonce.length!==12||tag.length!==16)throw Error('Invalid encrypted value');
  const decipher=createDecipheriv('aes-256-gcm',encryptionKey(config),nonce);
  decipher.setAAD(Buffer.from(purpose));decipher.setAuthTag(tag);
  return JSON.parse(Buffer.concat([decipher.update(body),decipher.final()]).toString('utf8'));
}
export async function effectiveConfig(db,bootstrap){
  const bootstrapEpoch=epoch(bootstrap);
  const {rows:[row]}=await db.query("SELECT password_hash,totp_encrypted,updated_at FROM portfolio.admin_credentials WHERE id='owner' AND bootstrap_epoch=$1",[bootstrapEpoch]);
  if(!row)return {...bootstrap,bootstrapEpoch,updatedAt:null};
  if(!/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/.test(row.password_hash))throw Error('Invalid credential record');
  const totpSecret=unseal(bootstrap,'credential:'+bootstrapEpoch,row.totp_encrypted);
  decodeBase32(totpSecret);
  return {...bootstrap,passwordHash:row.password_hash,totpSecret,bootstrapEpoch,updatedAt:row.updated_at?.toISOString()||null};
}
export async function saveCredentials(db,config,passwordHash,totpSecret){
  const encrypted=seal(config,'credential:'+config.bootstrapEpoch,totpSecret);
  await db.query("INSERT INTO portfolio.admin_credentials(id,bootstrap_epoch,password_hash,totp_encrypted,updated_at) VALUES('owner',$1,$2,$3,now()) ON CONFLICT(id) DO UPDATE SET bootstrap_epoch=EXCLUDED.bootstrap_epoch,password_hash=EXCLUDED.password_hash,totp_encrypted=EXCLUDED.totp_encrypted,updated_at=now()",[config.bootstrapEpoch,passwordHash,encrypted]);
}
export async function credentialTransaction(db,operation){
  const client=await db.connect();
  try{await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(1732841908)');const result=await operation(client);await client.query('COMMIT');return result;}
  catch(e){await client.query('ROLLBACK').catch(()=>{});throw e;}finally{client.release();}
}
export async function acceptCounter(db,config,counter){
  const result=await db.query('INSERT INTO portfolio.admin_state(id,counter,updated_at) VALUES($1,$2,now()) ON CONFLICT(id) DO UPDATE SET counter=EXCLUDED.counter,updated_at=now() WHERE portfolio.admin_state.counter<EXCLUDED.counter RETURNING id',['totp:'+epoch(config),counter]);
  return Boolean(result.rowCount);
}
export function newPasswordValid(password){
  return typeof password==='string'&&password.length>=12&&password.length<=128&&password.trim().length>=12&&!/^(.)\1+$/.test(password)&&!/^(password|qwerty|123456|admin|letmein)[\d!@#$%^&*]*$/i.test(password);
}
export function prepareTotp(config,sessionId){
  const secret=encodeBase32(randomBytes(20));
  return {secret,ticket:seal(config,'enrollment:'+epoch(config),{secret,sessionId,expires:Date.now()+10*60000})};
}
export function checkTotpTicket(config,sessionId,ticket){
  try{const data=unseal(config,'enrollment:'+epoch(config),ticket);if(data.sessionId!==sessionId||data.expires<Date.now())throw Error('Expired');decodeBase32(data.secret);return data.secret;}
  catch{throw new HttpError(422,'Setup expired. Generate a new authenticator key.');}
}
