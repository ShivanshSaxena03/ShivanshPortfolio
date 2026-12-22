import { adminContext, json, errorResponse } from '../../../../lib/admin-auth';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(request){
  try{const {db}=await adminContext(request);const {rows}=await db.query('SELECT id::text,action,detail,created_at FROM portfolio.audit_events WHERE expires_at>now() ORDER BY portfolio.audit_events.id DESC LIMIT 100');return json({events:rows.map(({created_at,...rest})=>({...rest,createdAt:created_at.toISOString()}))});}catch(e){return errorResponse(e);}
}
