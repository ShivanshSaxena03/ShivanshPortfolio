import { adminContext, json, errorResponse, takeRate } from '../../../../lib/admin-auth';
import { readJson, HttpError } from '../../../../lib/security';
import { validateContent } from '../../../../lib/cms-schema';
import { readContent, publishContent, audit } from '../../../../lib/db';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(request){try{const {db}=await adminContext(request);return json(await readContent(db));}catch(e){return errorResponse(e);}}
export async function PUT(request){
  try{
    const {db,identity}=await adminContext(request,{mutation:true});
    await takeRate(db,'publish:'+identity,15,60000);
    const body=await readJson(request,262144);
    if(!Number.isSafeInteger(body?.revision)||body.revision<0)throw new HttpError(400,'Missing content revision');
    const result=validateContent(body?.content);
    if(!result.ok)return json({error:'Please correct the highlighted content',issues:result.issues},422);
    const saved=await publishContent(db,result.data,body.revision);
    if(!saved)return json({error:'Someone published a newer version. Reload the published content before trying again.'},409);
    await audit(db,'content_published','Revision '+saved.revision);
    return json({...saved,content:result.data});
  }catch(e){return errorResponse(e);}
}
