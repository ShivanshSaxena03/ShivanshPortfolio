import { adminContext, json, errorResponse, takeRate, parseId } from '../../../../lib/admin-auth';
import { readJson, HttpError } from '../../../../lib/security';
import { audit } from '../../../../lib/db';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(request){
  try{
    const {db}=await adminContext(request);const {searchParams}=new URL(request.url);
    const status=searchParams.get('status'),cursor=searchParams.get('before');
    const selected=['new','read','archived'].includes(status)?status:null;
    const {rows}=await db.query('SELECT id::text,name,email,mode,kind,message,status,created_at FROM portfolio.inquiries WHERE expires_at>now() AND ($1::text IS NULL OR status=$1) AND ($2::bigint IS NULL OR id<$2) ORDER BY portfolio.inquiries.id DESC LIMIT 51',[selected,cursor?parseId(cursor):null]);
    const more=rows.length>50,data=rows.slice(0,50).map(({created_at,...rest})=>({...rest,createdAt:created_at.toISOString()}));
    const {rows:[count]}=await db.query("SELECT count(*)::integer AS total FROM portfolio.inquiries WHERE status='new' AND expires_at>now()");
    return json({inquiries:data,next:more?data[data.length-1].id:null,newCount:count.total});
  }catch(e){return errorResponse(e);}
}
export async function PATCH(request){
  try{const {db,identity}=await adminContext(request,{mutation:true});await takeRate(db,'inbox-write:'+identity,30,60000);
    const body=await readJson(request,2048);if(!['new','read','archived'].includes(body?.status))throw new HttpError(422,'Invalid status');
    const result=await db.query('UPDATE portfolio.inquiries SET status=$1 WHERE id=$2 AND expires_at>now()',[body.status,parseId(body.id)]);
    if(!result.rowCount)throw new HttpError(404,'Inquiry not found');await audit(db,'inquiry_'+body.status);return json({ok:true});
  }catch(e){return errorResponse(e);}
}
export async function DELETE(request){
  try{const {db,identity}=await adminContext(request,{mutation:true});await takeRate(db,'inbox-write:'+identity,30,60000);const body=await readJson(request,2048);
    const result=await db.query('DELETE FROM portfolio.inquiries WHERE id=$1',[parseId(body?.id)]);
    if(!result.rowCount)throw new HttpError(404,'Inquiry not found');await audit(db,'inquiry_deleted');return json({ok:true});
  }catch(e){return errorResponse(e);}
}
