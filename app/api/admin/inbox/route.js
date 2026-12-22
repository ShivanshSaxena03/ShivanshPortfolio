import { adminContext, json, errorResponse, takeRate, parseId } from '../../../../lib/admin-auth';
import { readJson, HttpError } from '../../../../lib/security';
import { audit } from '../../../../lib/db';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(request){
  try{
    const {db}=await adminContext(request);const {searchParams}=new URL(request.url);
    const status=searchParams.get('status');const cursor=searchParams.get('before');
    const filter={expiresAt:{$gt:new Date()}};
    if(['new','read','archived'].includes(status))filter.status=status;
    if(cursor)filter._id={$lt:parseId(cursor)};
    const coll=db.collection('inquiries');
    const rows=await coll.find(filter,{projection:{name:1,email:1,mode:1,kind:1,message:1,status:1,createdAt:1}}).sort({_id:-1}).limit(51).toArray();
    const more=rows.length>50;const data=rows.slice(0,50).map(({_id,createdAt,...rest})=>({...rest,id:_id.toHexString(),createdAt:createdAt.toISOString()}));
    const newCount=await coll.countDocuments({status:'new',expiresAt:{$gt:new Date()}});
    return json({inquiries:data,next:more?data[data.length-1].id:null,newCount});
  }catch(e){return errorResponse(e);}
}
export async function PATCH(request){
  try{const {db,identity}=await adminContext(request,{mutation:true});await takeRate(db,'inbox-write:'+identity,30,60000);
    const body=await readJson(request,2048);if(!['new','read','archived'].includes(body?.status))throw new HttpError(422,'Invalid status');
    const result=await db.collection('inquiries').updateOne({_id:parseId(body.id),expiresAt:{$gt:new Date()}},{$set:{status:body.status}});
    if(!result.matchedCount)throw new HttpError(404,'Inquiry not found');await audit(db,'inquiry_'+body.status);return json({ok:true});
  }catch(e){return errorResponse(e);}
}
export async function DELETE(request){
  try{const {db,identity}=await adminContext(request,{mutation:true});await takeRate(db,'inbox-write:'+identity,30,60000);const body=await readJson(request,2048);
    const result=await db.collection('inquiries').deleteOne({_id:parseId(body?.id)});
    if(!result.deletedCount)throw new HttpError(404,'Inquiry not found');await audit(db,'inquiry_deleted');return json({ok:true});
  }catch(e){return errorResponse(e);}
}
