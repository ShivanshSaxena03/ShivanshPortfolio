export function validateInquiry(body,content){
  if(!body||typeof body!=='object'||Array.isArray(body))return null;
  const {mode}=body;if(!['job','freelance'].includes(mode))return null;
  const clean=(v,min,max)=>typeof v==='string'&&v.trim().length>=min&&v.trim().length<=max&&!/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(v)?v.trim():null;
  const name=clean(body.name,2,100),email=clean(body.email,3,200),message=clean(body.message,5,1800);
  if(!name||!email||!message||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!content.modes[mode].kinds.includes(body.kind))return null;
  return {name,email:email.toLowerCase(),message,kind:body.kind,mode};
}
