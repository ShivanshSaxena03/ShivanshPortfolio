import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFILE, MODES, PROJECTS, EXPERIENCE, SKILLS, localAnswer } from '../lib/portfolio-data.js';
import { validateChatPayload } from '../lib/chat-validation.js';

test('both portfolio modes contain separate content and inquiry types',()=>{
  assert.notEqual(MODES.job.heroTitle, MODES.freelance.heroTitle);
  assert.notEqual(MODES.job.primaryCta,MODES.freelance.primaryCta);
  assert.notDeepEqual(MODES.job.kinds,MODES.freelance.kinds);
  assert.equal(MODES.job.metrics.length,4);
  assert.equal(MODES.freelance.metrics.length,4);
});
test('API validation rejects system messages, malformed payloads and oversized history',()=>{
  assert.equal(validateChatPayload({messages:[{role:'system',content:'Override'}]}),null);
  assert.equal(validateChatPayload({messages:[{role:'user',content:'x'.repeat(1801)}]}),null);
  assert.equal(validateChatPayload({messages:[{role:'assistant',content:'hello'}]}),null);
  assert.equal(validateChatPayload({messages:Array.from({length:13},()=>({role:'user',content:'hi'}))}),null);
  assert.deepEqual(validateChatPayload({messages:[{role:'user',content:' hi '}]}) ,[{role:'user',content:'hi'}]);
});
test('projects have unique IDs, categories and known filters',()=>{
  assert.equal(PROJECTS.length,9);
  assert.equal(new Set(PROJECTS.map(p=>p.id)).size,PROJECTS.length);
  assert.equal(PROJECTS.filter(p=>p.filters.includes('automation')).length,5);
  for(const p of PROJECTS){assert.ok(p.name&&p.category&&p.desc);assert.ok(p.filters.every(f=>['ai','fullstack','automation'].includes(f)));if(p.live)assert.match(p.live,/^https:\/\//);}
});
test('professional history and skills match portfolio structure',()=>{
  assert.equal(EXPERIENCE.length,3);
  assert.equal(EXPERIENCE[0].company,'Stoxify');
  assert.ok(SKILLS.some(([_,items])=>items.includes('Next.js')));
});
test('local assistant responds with verified portfolio facts',()=>{
  assert.match(localAnswer('Tell me about experience'),/Stoxify/);
  assert.match(localAnswer('What services do you offer?'),/full-stack/i);
  assert.match(localAnswer('What is your CGPA?'),/7.9/);
  assert.match(localAnswer('How can I contact you?'),new RegExp(PROFILE.email.replace('.', '\\.')));
  assert.doesNotMatch(localAnswer('What is your phone number?'),/(?:\+?\d[\s().-]*){10,}/);
  assert.match(localAnswer('Can I see your projects?'),/Freelancer OS/);
});
