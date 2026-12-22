import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONTENT,validateContent,answerFromContent,CONTENT_SCHEMA,blankField } from '../lib/cms-schema.js';
import { passwordHash,verifyPassword,encodeBase32,decodeBase32,totpAt,matchTotp,originMatches,readJson,privateKey,getSecurityConfig,randomToken } from '../lib/security.js';
import { validateInquiry } from '../lib/inquiry-validation.js';
import { connectionOptions } from '../lib/db.js';
import { seal,unseal,prepareTotp,checkTotpTicket,newPasswordValid } from '../lib/admin-credentials.js';

test('default CMS content is valid and all editable fields have a descriptor',()=>{
  assert.equal(validateContent(DEFAULT_CONTENT).ok,true);
  assert.equal(blankField(CONTENT_SCHEMA.fields.projects).length,0);
  const copy=structuredClone(DEFAULT_CONTENT);
  copy.clients.push({...copy.clients[0],name:'New client'});
  copy.projects=[];assert.equal(validateContent(copy).ok,true);
  assert.match(answerFromContent('client projects','freelance',copy),/New client/);
});
test('content validation rejects unsafe links, arbitrary keys, oversized lists and unexpected operators',()=>{
  for(const link of ['javascript:alert(1)','data:text/html,Hello','https://user:pass@example.com','http://example.com']){
    const data=structuredClone(DEFAULT_CONTENT);data.profile.cv=link;
    assert.equal(validateContent(data).ok,false);
  }
  const data=structuredClone(DEFAULT_CONTENT);data.profile.$set={email:'a@b.com'};assert.equal(validateContent(data).ok,false);
  const payload=JSON.parse(JSON.stringify(DEFAULT_CONTENT).replace('"brand":"SHIVANSH"','"brand":"SHIVANSH","__proto__":{"polluted":true}'));assert.equal(validateContent(payload).ok,false);
  const list=structuredClone(DEFAULT_CONTENT);list.projects=Array.from({length:61},()=>DEFAULT_CONTENT.projects[0]);assert.equal(validateContent(list).ok,false);
  assert.equal({}.polluted,undefined);
});
test('scrypt hashes are salted and verified without plaintext storage',async()=>{
  const a=await passwordHash('a strong test password'),b=await passwordHash('a strong test password');
  assert.notEqual(a,b);assert.equal(await verifyPassword('a strong test password',a),true);
  assert.equal(await verifyPassword('wrong password',a),false);
  assert.equal(await verifyPassword('a strong test password','invalid'),false);
});
test('TOTP matches RFC 6238 SHA-1 vector, accepts adjacent time step but not unrelated codes',()=>{
  const secret=encodeBase32(Buffer.from('12345678901234567890'));
  assert.deepEqual(decodeBase32(secret),Buffer.from('12345678901234567890'));
  assert.equal(totpAt(secret,1),'287082');
  assert.equal(matchTotp(secret,'287082',59000),1);
  assert.equal(matchTotp(secret,'abcdef',59000),null);
  assert.equal(matchTotp(secret,'287082',300000),null);
});
test('credential encryption authenticates purpose and key; enrollment is session bound',()=>{
  const config={key:randomToken(),passwordHash:'test hash',totpSecret:encodeBase32(Buffer.alloc(20,7))};
  const secret=seal(config,'test',config.totpSecret);
  assert.notEqual(secret,config.totpSecret);assert.equal(unseal(config,'test',secret),config.totpSecret);
  assert.throws(()=>unseal(config,'other',secret));assert.throws(()=>unseal({...config,key:randomToken()},'test',secret));
  const {secret:pending,ticket}=prepareTotp(config,'one-session');
  assert.equal(checkTotpTicket(config,'one-session',ticket),pending);
  assert.throws(()=>checkTotpTicket(config,'other-session',ticket),{status:422});
  assert.throws(()=>checkTotpTicket({...config,passwordHash:'new hash'},'one-session',ticket),{status:422});
  assert.equal(newPasswordValid('a memorable passphrase'),true);assert.equal(newPasswordValid('password12345'),false);assert.equal(newPasswordValid('short'),false);
});
test('mutation origin matching rejects cross-site or missing origins and request body is bounded',async()=>{
  const good=new Request('https://portfolio.example/admin',{method:'POST',headers:{origin:'https://portfolio.example','content-type':'application/json'},body:'{"a":1}'});
  assert.equal(originMatches(good,'https://portfolio.example'),true);
  assert.deepEqual(await readJson(good,32),{a:1});
  assert.equal(originMatches(new Request('https://portfolio.example'), 'https://portfolio.example'),false);
  assert.equal(originMatches(new Request('https://portfolio.example',{headers:{origin:'https://evil.example'}}),'https://portfolio.example'),false);
  await assert.rejects(readJson(new Request('https://portfolio.example',{method:'POST',headers:{'content-type':'application/json'},body:'x'.repeat(40)}),10),{status:413});
  await assert.rejects(readJson(new Request('https://portfolio.example',{method:'POST',headers:{'content-type':'text/plain'},body:'{}'})),{status:415});
  assert.notEqual(privateKey('same-ip',randomToken()),privateKey('same-ip',randomToken()));
});
test('inquiries require valid email, published type, bounded message and plain values',()=>{
  const good={mode:'freelance',name:'Test Client',email:'TEST@example.com',kind:DEFAULT_CONTENT.modes.freelance.kinds[0],message:'A test project request.'};
  assert.equal(validateInquiry(good,DEFAULT_CONTENT).email,'test@example.com');
  assert.equal(validateInquiry({...good,email:'invalid'},DEFAULT_CONTENT),null);
  assert.equal(validateInquiry({...good,name:{$ne:null}},DEFAULT_CONTENT),null);
  assert.equal(validateInquiry({...good,kind:'unknown'},DEFAULT_CONTENT),null);
  assert.equal(validateInquiry({...good,message:'x'.repeat(1801)},DEFAULT_CONTENT),null);
});

test('Neon connections enforce certificate-verified TLS while local tests can use loopback',()=>{
  const options=connectionOptions('postgresql://test:example@example-pooler.neon.tech/neondb?sslmode=disable');
  assert.equal(new URL(options.connectionString).searchParams.get('sslmode'),'verify-full');
  assert.equal(options.ssl.rejectUnauthorized,true);
  assert.equal(options.enableChannelBinding,true);
  assert.equal(connectionOptions('postgresql://postgres@127.0.0.1/postgres').ssl,false);
  assert.throws(()=>connectionOptions('https://example.com'));
});
