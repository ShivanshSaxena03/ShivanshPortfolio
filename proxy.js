import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
export function proxy(request){
  const nonce=randomBytes(18).toString('base64');
  const dev=process.env.NODE_ENV==='development';
  const csp=[
    "default-src 'self'",
    "script-src 'self' 'nonce-"+nonce+"' 'strict-dynamic'"+(dev?" 'unsafe-eval'":""),
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' https: data: blob:",
    "connect-src 'self'"+(dev?" ws:":""),
    "object-src 'none'","base-uri 'self'","form-action 'self'","frame-ancestors 'none'"
  ].join('; ');
  const headers=new Headers(request.headers);headers.set('Content-Security-Policy',csp);headers.set('x-nonce',nonce);
  const response=NextResponse.next({request:{headers}});
  response.headers.set('Content-Security-Policy',csp);
  response.headers.set('Cache-Control','private, no-store');
  return response;
}
export const config={matcher:['/','/admin/:path*']};
