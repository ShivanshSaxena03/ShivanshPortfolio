import { securityContext, json, errorResponse, takeRate } from '../../../lib/admin-auth';
import { readJson, privateKey, HttpError } from '../../../lib/security';
import { readContent } from '../../../lib/db';
import { validateInquiry } from '../../../lib/inquiry-validation';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function POST(request){
  try{
    const {db,config,identity}=await securityContext(request,{mutation:true});
    await takeRate(db,'inquiry-global',150,3600000);
    await takeRate(db,'inquiry-ip:'+identity,5,15*60000);
    const body=await readJson(request,8192);
    if(body?.website)return json({error:'Unable to submit this form'},422);
    const {content}=await readContent(db);const data=validateInquiry(body,content);
    if(!data)throw new HttpError(422,'Check your name, email, message and inquiry type.');
    await takeRate(db,'inquiry-email:'+privateKey(data.email,config.key),3,3600000);
    await db.query("INSERT INTO portfolio.inquiries(name,email,mode,kind,message,created_at,expires_at) VALUES($1,$2,$3,$4,$5,now(),now()+interval '180 days')",[data.name,data.email,data.mode,data.kind,data.message]);
    return json({ok:true},201);
  }catch(e){return errorResponse(e);}
}
