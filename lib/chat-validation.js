export function validateChatPayload(body){
  if(!body||!Array.isArray(body.messages)||body.messages.length<1||body.messages.length>12)return null;
  const messages=[];
  for(const m of body.messages){if(!m||!['user','assistant'].includes(m.role)||typeof m.content!=='string'||!m.content.trim()||m.content.length>1800)return null;messages.push({role:m.role,content:m.content.trim()});}
  if(messages.at(-1).role!=='user')return null;
  return messages;
}
