import { adminContext, json, errorResponse } from '../../../../lib/admin-auth';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(request){
  try{const {db}=await adminContext(request);const rows=await db.collection('audit_events').find({expiresAt:{$gt:new Date()}},{projection:{action:1,detail:1,createdAt:1}}).sort({createdAt:-1}).limit(100).toArray();return json({events:rows.map(r=>({id:r._id.toHexString(),action:r.action,detail:r.detail,createdAt:r.createdAt.toISOString()}))});}catch(e){return errorResponse(e);}
}
