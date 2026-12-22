import { adminContext, clearSession, errorResponse, json, takeRate, SESSION_IDLE } from '../../../../lib/admin-auth';
import { audit } from '../../../../lib/db';
import { HttpError, readJson, verifyPassword, matchTotp, passwordHash } from '../../../../lib/security';
import { epoch, effectiveConfig, credentialTransaction, acceptCounter, saveCredentials, newPasswordValid, prepareTotp, checkTotpTicket } from '../../../../lib/admin-credentials';

export const runtime='nodejs';
export const dynamic='force-dynamic';

export async function GET(request){
  try{
    const {db,config}=await adminContext(request);
    const {rows:[row]}=await db.query('SELECT count(*)::int AS count FROM portfolio.admin_sessions WHERE epoch=$1 AND expires_at>now() AND last_seen>$2',[epoch(config),new Date(Date.now()-SESSION_IDLE)]);
    return json({twoFactorEnabled:true,activeSessions:row.count,credentialsUpdatedAt:config.updatedAt});
  }catch(e){return errorResponse(e);}
}

export async function POST(request){
  let ctx;
  try{
    ctx=await adminContext(request,{mutation:true});
    const {db,config,identity,sessionId,bootstrap}=ctx;
    const body=await readJson(request,4096);
    const action=body?.action;
    if(action==='prepare_totp'){
      await takeRate(db,'totp-setup:'+identity,5,15*60000);
      return json(prepareTotp(config,sessionId));
    }
    if(!['password','totp','revoke'].includes(action))throw new HttpError(400,'Unknown security action');
    await takeRate(db,'security-global',15,15*60000);
    await takeRate(db,'security-ip:'+identity,5,15*60000);
    if(action==='password'&&!newPasswordValid(body.newPassword))throw new HttpError(422,'Choose a memorable password of 12–128 characters. Avoid common or repetitive passwords.');
    await credentialTransaction(db,async client=>{
      // Re-read credentials and check this session inside the same lock used by login.
      const current=await effectiveConfig(client,bootstrap);
      const {rowCount}=await client.query('SELECT id FROM portfolio.admin_sessions WHERE id=$1 AND epoch=$2 AND expires_at>now() AND last_seen>$3',[sessionId,epoch(current),new Date(Date.now()-SESSION_IDLE)]);
      if(!rowCount)throw new HttpError(401,'Session expired. Sign in again.');
      const valid=await verifyPassword(body.currentPassword,current.passwordHash);
      const counter=matchTotp(current.totpSecret,body.code);
      if(!valid||counter===null)throw new HttpError(403,'Incorrect password or authenticator code. Use a fresh code.');
      let nextPassword=current.passwordHash,nextSecret=current.totpSecret,nextCounter=counter;
      if(action==='password'){
        if(body.currentPassword===body.newPassword)throw new HttpError(422,'Choose a different password.');
        nextPassword=await passwordHash(body.newPassword);
      }
      if(action==='totp'){
        nextSecret=checkTotpTicket(current,sessionId,body.ticket);
        nextCounter=matchTotp(nextSecret,body.newCode);
        if(nextCounter===null)throw new HttpError(422,'Enter a valid code from your new authenticator account.');
      }
      if(!await acceptCounter(client,current,counter))throw new HttpError(403,'That code has already been used. Wait for a new code.');
      if(action!=='revoke'){
        await saveCredentials(client,current,nextPassword,nextSecret);
        // Prevent reusing the verification code after the credential epoch changes.
        if(!await acceptCounter(client,{...current,passwordHash:nextPassword,totpSecret:nextSecret},nextCounter))throw new HttpError(409,'Credential generation conflict. Try again.');
      }
      await client.query('DELETE FROM portfolio.admin_sessions');
    });
    await audit(db,action==='password'?'password_changed':action==='totp'?'totp_rotated':'sessions_revoked');
    return clearSession(config);
  }catch(e){if(ctx&&e instanceof HttpError&&e.status===403)await audit(ctx.db,'security_reauthentication_failed');return errorResponse(e);}
}
