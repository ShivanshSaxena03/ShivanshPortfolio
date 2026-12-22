import { securityContext, adminContext, login, logout, json, errorResponse } from '../../../../lib/admin-auth';
import { readJson } from '../../../../lib/security';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(request){try{await adminContext(request);return json({authenticated:true});}catch(e){return errorResponse(e);}}
export async function POST(request){try{const ctx=await securityContext(request,{mutation:true});return await login(request,await readJson(request,2048),ctx);}catch(e){return errorResponse(e);}}
export async function DELETE(request){try{const ctx=await adminContext(request,{mutation:true});return await logout(request,ctx);}catch(e){return errorResponse(e);}}
