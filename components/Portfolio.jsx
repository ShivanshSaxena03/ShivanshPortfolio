'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_CONTENT, answerFromContent } from '../lib/cms-schema';
import { VoxelWorld, ProjectArt } from './VoxelWorld';
import { FreelanceMotion, ClientWork, FreelanceServices, FreelanceProcess, FreelanceAbout } from './Freelance';

const ContentContext=createContext(DEFAULT_CONTENT);
const useContent=()=>useContext(ContentContext);
const AI_ENABLED = process.env.NEXT_PUBLIC_PORTFOLIO_AI_ENABLED === 'true';
const filters = [['all','All builds'],['fullstack','Full stack'],['ai','AI & ML'],['automation','Automation']];
const textLink = {target:'_blank',rel:'noopener noreferrer'};

function Brand({href='#home'}) {
  const {profile}=useContent();
  return <a className="brand" href={href} aria-label={profile.name+' home'}><span className="brand-cube" aria-hidden="true"/><span>{profile.brand}<span className="brand-dot">.</span>{profile.brandSuffix}</span></a>;
}
function Eyebrow({ children, signal=false }) {return <p className="eyebrow">{signal&&<span className="signal"/>}{children}</p>}
function Heading({ eyebrow, title, intro }) {return <div className="section-heading reveal"><div><Eyebrow>{eyebrow}</Eyebrow><h2>{title}</h2></div><p>{intro}</p></div>}
function ExternalLink({ href, children, className='' }) {return <a className={className} href={href} {...textLink}>{children} ↗</a>}
function Tags({ items }) {return <div className="tags">{items.map(tag=><span key={tag}>{tag}</span>)}</div>}

function Entry({onSelect,onPreview}) {
  const {entry:e,profile}=useContent();
  return <section id="entry" className="entry" aria-labelledby="entry-title">
    <div className="entry-top"><Brand href="/"/><span className="entry-context">{e.context}</span></div>
    <div className="entry-content"><Eyebrow signal>{e.eyebrow}</Eyebrow><h1 id="entry-title">{e.headline}<br/><span>{e.accent}</span></h1><p className="entry-subtitle">{e.subtitle}</p>
      <div className="world-choices">{['job','freelance'].map(kind=><button key={kind} className={'choice choice-'+kind} type="button" onClick={()=>onSelect(kind)} onPointerEnter={()=>onPreview(kind)} onPointerLeave={()=>onPreview('job')} onFocus={()=>onPreview(kind)} onBlur={()=>onPreview('job')}><span className={'choice-icon '+(kind==='job'?'job-icon':'freelance-icon')} aria-hidden="true"><i/><i/><i/></span><span className="choice-copy"><strong>{kind==='job'?e.jobLabel:e.freelanceLabel}</strong><span>{kind==='job'?e.jobDescription:e.freelanceDescription}</span></span><span className="choice-arrow" aria-hidden="true">↗</span></button>)}</div>{e.hint&&<p className="entry-hint">{e.hint}</p>}
    </div><div className="entry-bottom"><span>{profile.name.toUpperCase()}</span></div>
  </section>;
}
function Navigation({ mode, onSwitch, onEntry }) {
  const [menu,setMenu]=useState(false);
  useEffect(()=>{setMenu(false);},[mode]);
  const links=[['#work','Work'],mode==='job'?['#experience','Experience']:['#services','Services'],mode==='job'?['#stack','Stack']:['#process','Process'],['#about','About'],['#contact','Contact']];
  return <header className="site-header" id="top"><div className="nav-wrap"><Brand/><nav className="navigation" aria-label="Main navigation">{links.map(([href,label])=><a href={href} key={href}>{label}</a>)}</nav><div className="header-actions"><div className="mode-switch" aria-label="Portfolio mode"><button type="button" aria-pressed={mode==='job'} onClick={()=>onSwitch('job')}>Hire me</button><button type="button" aria-pressed={mode==='freelance'} onClick={()=>onSwitch('freelance')}>Freelance</button></div><button className="menu-toggle" type="button" aria-expanded={menu} aria-controls="mobile-nav" aria-label={menu?'Close navigation':'Open navigation'} onClick={()=>setMenu(v=>!v)}><span/><span/></button></div></div>
    <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation" hidden={!menu}>{links.map(([href,label])=><a key={href} href={href} onClick={()=>setMenu(false)}>{label}</a>)}<button type="button" onClick={()=>{setMenu(false);onEntry();}}>Choose world ↗</button></nav>
  </header>;
}

function Hero({mode,onChat}) {
  const {modes,profile}=useContent();const m=modes[mode];
  return <section id="home" className="hero section-pad" aria-labelledby="hero-title"><div className="hero-content" key={mode}><Eyebrow signal>{m.heroEyebrow}</Eyebrow><p className="hero-name">Hello, I'm {profile.name}.</p>
    <h1 id="hero-title" tabIndex={-1}>{m.heroLines.map((line,i)=><span key={i}>{line}<br/></span>)}<em>{m.heroAccent}</em></h1><p className="hero-subtitle">{m.heroSubtitle}</p>
    <div className="hero-actions"><a id="primary-cta" className="button primary" href={mode==='job'?'#work':'#contact'}><span>{m.primaryCta}</span><span aria-hidden="true">↗</span></a><a id="secondary-cta" className="button secondary" href={mode==='job'?profile.cv:'#work'} {...(mode==='job'?textLink:{})}><span>{m.secondaryCta}</span><span aria-hidden="true">{mode==='job'?'↓':'↗'}</span></a></div><div className="hero-links"><ExternalLink href={profile.github}>GitHub</ExternalLink><ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink><button type="button" onClick={onChat}>Ask my {AI_ENABLED?'AI':'assistant'} ↗</button></div>
    </div><div className="scene-caption" aria-hidden="true"><span className="mini-cube"/><span>{m.sceneCaption}</span></div><a className="scroll-cue" href="#work" aria-label="Scroll to selected work"><span/> SCROLL TO EXPLORE</a></section>;
}
function Metrics({mode}){const {modes}=useContent();if(!modes[mode].metrics.length)return null;return <section className="metric-strip section-pad" aria-label="Highlights" id="metrics">{modes[mode].metrics.map(({value,label,detail},i)=><div className="metric" key={i}><strong>{value}</strong><span>{label}</span><small>{detail}</small></div>)}</section>}
function Work({mode,filter,setFilter}){
  const {projects:all,modes,profile}=useContent();
  const projects=useMemo(()=>all.filter(p=>filter==='all'||p.filters.includes(filter)),[filter,all]);const m=modes[mode];
  return <section id="work" className="section section-pad"><Heading eyebrow="SELECTED WORK" title={m.workTitle} intro={m.workIntro}/><div className="filter-row" aria-label="Filter projects">{filters.map(([id,label])=><button type="button" onClick={()=>setFilter(id)} aria-pressed={filter===id} data-filter={id} key={id}>{label}</button>)}</div>
    <div id="projects" className="project-grid" aria-live="polite">{projects.map((p,i)=><article key={p.name+'-'+i} className="project-card reveal" style={{'--delay':(i%3)*80+'ms'}}>{p.image?<div className="project-art"><img src={p.image} alt={p.name} loading="lazy" referrerPolicy="no-referrer"/><span className="project-label">{p.category}</span></div>:<ProjectArt type={p.type} index={i} category={p.category}/>}<div className="project-body"><h3>{p.name}</h3><p>{p.desc}</p>{p.result&&<div className="project-result">{p.result}</div>}<Tags items={p.tags}/><div className="project-links">{p.live&&<ExternalLink href={p.live}>Live demo</ExternalLink>}{p.repo&&<ExternalLink href={profile.github.replace(/\/$/,'')+'/'+encodeURIComponent(p.repo)}>Source code</ExternalLink>}{!p.live&&!p.repo&&<ExternalLink href={profile.github}>GitHub profile</ExternalLink>}</div></div></article>)}</div>{!projects.length&&<p className="empty-public">No projects in this category yet.</p>}<div className="section-end"><ExternalLink className="text-link" href={profile.github+'?tab=repositories'}>See more on GitHub</ExternalLink></div>
  </section>;
}
function Experience(){const {experience,personal}=useContent();return <section id="experience" className="section section-pad"><Heading {...personal.experienceHeading}/><div className="timeline">{experience.map((row,i)=><article className="timeline-item reveal" key={i} style={{'--delay':i*80+'ms'}}><div className="timeline-meta"><strong>{row.date}</strong><span>{row.place}</span></div><div className="timeline-content"><h3>{row.role}</h3><p className="company">{row.company}</p><ul>{row.points.map((point,j)=><li key={j}>{point}</li>)}</ul></div></article>)}</div></section>}
function Stack(){const {skills,personal}=useContent();return <section id="stack" className="section section-pad"><Heading {...personal.skillsHeading}/><div className="skill-grid">{skills.map(({title,items},i)=><article className="skill-card reveal" key={i} style={{'--delay':i%3*65+'ms'}}><h3><span className="skill-square" aria-hidden="true"/>{title}</h3><Tags items={items}/></article>)}</div></section>}
function About(){const {profile,personal:p}=useContent();return <section id="about" className="section section-pad"><Heading {...p.aboutHeading}/><div className="about-layout"><article className="about-main reveal"><span className="profile-mark" aria-hidden="true"><b>{profile.initials[0]}</b><b>{profile.initials.slice(1)}</b></span><div><h3>{profile.name}</h3><p className="profile-location">{profile.location}</p>{p.bio.map((paragraph,i)=><p key={i}>{paragraph}</p>)}<div className="about-tags">{p.tags.map((tag,i)=><span key={i}>{tag}</span>)}</div></div></article><article className="education-card reveal"><Eyebrow>EDUCATION</Eyebrow>{p.education.map((e,i)=><div key={i}>{i>0&&<hr/>}<h3>{e.name}</h3><p>{e.description}</p>{e.metrics.length>0&&<div className="edu-stat">{e.metrics.map((m,j)=><div className="edu-pair" key={j}><strong>{m.value}</strong><span>{m.label}</span></div>)}</div>}</div>)}</article></div>{p.certifications.length>0&&<div className="certifications reveal"><h3>Certifications & achievements</h3><div className="cert-grid">{p.certifications.map((c,i)=><div key={i}><span className="cert-icon">{c.icon}</span><strong>{c.url?<ExternalLink href={c.url}>{c.title}</ExternalLink>:c.title}</strong><small>{c.source}</small></div>)}</div></div>}</section>}
function Contact({mode,inquiriesEnabled}){
  const {modes,profile}=useContent();const m=modes[mode];
  const [status,setStatus]=useState(inquiriesEnabled?'Your details will be sent to my private inquiry inbox.':'Online inquiry service is not configured. Use the email link to contact me.');
  const [busy,setBusy]=useState(false);
  async function submit(e){
    e.preventDefault();if(busy||!inquiriesEnabled)return;
    const form=e.currentTarget,f=new FormData(form);setBusy(true);setStatus('Sending inquiry…');
    try{
      const response=await fetch('/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(f),mode})});
      const data=await response.json();
      if(!response.ok)throw Error(data.error||'Unable to send. Please email me directly.');
      setStatus('Inquiry received. Thank you!');form.reset();
    }catch(e){setStatus(e.message||'Unable to send. Please email me directly.');}finally{setBusy(false);}
  }
  return <section id="contact" className="contact section-pad"><div className="contact-inner reveal"><div><Eyebrow signal>LET'S CONNECT</Eyebrow><h2>{m.contactLines.map((line,i)=><span key={i}>{line}{i===m.contactLines.length-1?' ':<br/>}</span>)}<em>{m.contactAccent}</em></h2><p>{m.contactIntro}</p><div className="contact-links"><a href={'mailto:'+profile.email}>Email ↗</a><ExternalLink href={profile.linkedin}>LinkedIn</ExternalLink><ExternalLink href={profile.github}>GitHub</ExternalLink></div></div>
    <form key={mode} className="inquiry" aria-label={'Contact '+profile.name} onSubmit={submit}><h3>{m.formTitle}</h3><label htmlFor="inquiry-name">Your name</label><input id="inquiry-name" name="name" placeholder="Name" required minLength={2} maxLength={100} autoComplete="name"/><label htmlFor="inquiry-email">Your email</label><input id="inquiry-email" name="email" type="email" placeholder="you@example.com" required maxLength={200} autoComplete="email"/><label htmlFor="inquiry-kind">{m.formTypeLabel}</label><select id="inquiry-kind" name="kind" required>{m.kinds.map((kind,i)=><option key={i}>{kind}</option>)}</select><label htmlFor="inquiry-message">{m.formMessageLabel}</label><textarea id="inquiry-message" name="message" rows={4} placeholder="A few details." required minLength={5} maxLength={1800}/><div className="inquiry-trap" aria-hidden="true"><label htmlFor="inquiry-website">Leave blank</label><input id="inquiry-website" name="website" tabIndex={-1} autoComplete="off"/></div><button className="button primary" type="submit" disabled={busy||!inquiriesEnabled}><span>{busy?'Sending…':m.formButton}</span><span>↗</span></button><p className="form-note" id="form-status" aria-live="polite">{status}</p></form></div></section>;
}
function Chat({open, onClose, mode}) {
  const content=useContent();
  const dialog=useRef(null),input=useRef(null),list=useRef(null),busyRef=useRef(false),history=useRef([]),controller=useRef(null);
  const [messages,setMessages]=useState([{role:'bot',content:`Hey! I'm ${AI_ENABLED?'an AI':'a'} portfolio assistant. Ask me about Shivansh’s projects, experience, skills or freelance services.`}]);
  const [busy,setBusy]=useState(false),[question,setQuestion]=useState('');
  useEffect(()=>{const d=dialog.current;if(open&&!d.open){d.showModal();input.current?.focus();}else if(!open&&d.open)d.close();},[open]);
  useEffect(()=>{if(list.current)list.current.scrollTop=list.current.scrollHeight;},[messages]);
  useEffect(()=>()=>controller.current?.abort(),[]);
  async function send(text){const q=text.trim().slice(0,500);if(!q||busyRef.current)return;busyRef.current=true;setBusy(true);setQuestion('');setMessages(v=>[...v,{role:'user',content:q}]);history.current.push({role:'user',content:q});let reply=answerFromContent(q,mode,content);let timeout;
    try{if(AI_ENABLED){controller.current=new AbortController();timeout=setTimeout(()=>controller.current?.abort(),9000);const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history.current.slice(-12),mode}),signal:controller.current.signal});if(res.ok){const data=await res.json();if(typeof data.reply==='string'&&data.reply.trim()&&!/(?:\+?\d[\s().-]*){10,}/.test(data.reply))reply=data.reply.slice(0,1800);}}}catch{/* Offline/local knowledge is intentionally retained. */}finally{clearTimeout(timeout);history.current.push({role:'assistant',content:reply});history.current=history.current.slice(-14);setMessages(v=>[...v,{role:'bot',content:reply}]);setBusy(false);busyRef.current=false;}
  }
  return <dialog ref={dialog} id="chat-dialog" className="chat-dialog" aria-labelledby="chat-title" onClose={onClose} onClick={e=>{if(e.target===dialog.current){const r=dialog.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose();}}}><div className="chat-head"><span className="chat-chip" aria-hidden="true">✳</span><div><h2 id="chat-title">{content.profile.name}'s portfolio assistant</h2><p id="chat-status" aria-live="polite">{busy?'Thinking…':AI_ENABLED?'Ask about my work, skills or experience':'Portfolio knowledge mode'}</p></div><button type="button" aria-label="Close chat" id="chat-close" onClick={onClose}>×</button></div><div ref={list} className="chat-messages" id="chat-messages" role="log" aria-live="polite">{messages.map((m,i)=><p className={`chat-bubble ${m.role}`} key={i}>{m.content}</p>)}</div><div className="quick-questions">{[['Projects',"Tell me about your projects"],['Experience',"What is your experience?"],['Services',"What freelance services do you offer?"]].map(([label,q])=><button type="button" key={label} disabled={busy} onClick={()=>send(q)}>{label}</button>)}</div><form id="chat-form" onSubmit={e=>{e.preventDefault();send(question);}}><label className="sr-only" htmlFor="chat-input">Ask a question</label><input ref={input} id="chat-input" maxLength={500} value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask about Shivansh…" autoComplete="off" required/><button type="submit" disabled={busy} aria-label="Send message">↗</button></form></dialog>;
}

export default function Portfolio({content=DEFAULT_CONTENT,inquiriesEnabled=false}){
  const [mode,setMode]=useState('job'),[entry,setEntry]=useState(true),[preview,setPreview]=useState('job'),[filter,setFilter]=useState('all'),[transition,setTransition]=useState(false),[chat,setChat]=useState(false),[progress,setProgress]=useState(0);
  const lock=useRef(false),timers=useRef([]),root=useRef(null);
  useEffect(()=>{const initial=new URLSearchParams(window.location.search).get('mode');let saved=null;try{saved=sessionStorage.getItem('portfolio-mode')}catch{}const chosen=['job','freelance'].includes(initial)?initial:saved;if(['job','freelance'].includes(chosen)){setMode(chosen);setEntry(false);}document.documentElement.classList.add('enhanced');return()=>{timers.current.forEach(clearTimeout);document.documentElement.classList.remove('enhanced');};},[]);
  useEffect(()=>{document.documentElement.dataset.mode=entry?'job':mode;document.title=content.profile.name+' — '+(entry?'Choose your world':mode==='freelance'?'Freelance services':content.profile.title);},[mode,entry]);
  useEffect(()=>{const els=root.current?.querySelectorAll('.reveal')||[];if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){els.forEach(e=>e.classList.add('visible'));return;}const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}}),{threshold:.08,rootMargin:'0px 0px 30px'});els.forEach(e=>observer.observe(e));return()=>observer.disconnect();},[mode,entry,filter]);
  useEffect(()=>{const read=()=>{const max=document.documentElement.scrollHeight-innerHeight;setProgress(max>0?scrollY/max*100:0);};addEventListener('scroll',read,{passive:true});return()=>removeEventListener('scroll',read);},[]);
  function animate(callback){if(lock.current)return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){callback();return;}lock.current=true;setTransition(true);timers.current.push(setTimeout(callback,320),setTimeout(()=>{setTransition(false);lock.current=false;},950));}
  function choose(next){if(!entry&&next===mode)return;animate(()=>{setMode(next);setEntry(false);setFilter('all');setPreview('job');try{const url=new URL(location.href);url.searchParams.set('mode',next);url.hash='';history.replaceState(null,'',url);sessionStorage.setItem('portfolio-mode',next);}catch{}requestAnimationFrame(()=>{window.scrollTo({top:0,behavior:'instant'});document.getElementById('hero-title')?.focus({preventScroll:true});});});}
  function chooseEntry(){animate(()=>{setChat(false);setEntry(true);setPreview('job');try{const url=new URL(location.href);url.searchParams.delete('mode');url.hash='';history.replaceState(null,'',url);sessionStorage.removeItem('portfolio-mode');}catch{}requestAnimationFrame(()=>{window.scrollTo({top:0,behavior:'instant'});document.querySelector('.choice')?.focus({preventScroll:true});});});}
  return <ContentContext.Provider value={content}><div ref={root}><a className="skip-link" href={entry?'#entry':'#main'}>Skip to content</a>{!entry&&mode==='freelance'?<FreelanceMotion/>:<VoxelWorld mode={mode} entry={entry} preview={preview}/>}<div className="scroll-meter" aria-hidden="true"><span style={{width:`${progress}%`}}/></div>
    {entry?<Entry onSelect={choose} onPreview={setPreview}/>:<div id="portfolio"><Navigation mode={mode} onSwitch={choose} onEntry={chooseEntry}/><main id="main"><Hero mode={mode} onChat={()=>setChat(true)}/><div className="content-world"><Metrics mode={mode}/>{mode==='job'?<><Work mode={mode} filter={filter} setFilter={setFilter}/><Experience/><Stack/><About/></>:<><ClientWork content={content}/><FreelanceServices content={content}/><FreelanceProcess content={content}/><FreelanceAbout content={content}/></>}<Contact key={mode} mode={mode} inquiriesEnabled={inquiriesEnabled}/></div></main><footer className="footer section-pad"><Brand/><p>{content.profile.footer} &middot; {content.profile.location}</p><button type="button" onClick={chooseEntry}>Change world ↗</button></footer><button className="chat-launch" type="button" aria-haspopup="dialog" aria-label="Open portfolio assistant" onClick={()=>setChat(true)}><span className="chat-chip" aria-hidden="true">✳</span><span>Ask my {AI_ENABLED?'AI':'assistant'}</span></button></div>}
    <Chat key={mode} open={chat} onClose={()=>setChat(false)} mode={mode}/><div className={`transition-grid${transition?' active':''}`} aria-hidden="true">{transition&&Array.from({length:96},(_,i)=><i key={i} style={{'--delay':`${((i%12)+Math.floor(i/12))*13}ms`}}/>)}</div>
  </div></ContentContext.Provider>;
}
