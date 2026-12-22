'use client';

import { useEffect, useRef } from 'react';


// A scroll-driven, original motion graphic. It renders only on demand, caps
// pixel density and freezes in reduced-motion mode instead of running a loop.
export function FreelanceMotion() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    function draw() {
      frame = 0;
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height || document.hidden) return;
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      const w = Math.round(width * ratio), h = Math.round(height * ratio);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const page = Math.max(document.documentElement.scrollHeight - innerHeight, 1);
      const p = motion.matches ? 0 : Math.min(1, Math.max(0, scrollY / page));
      const compact = width < 700;
      const cx = width * (.79 - .48 * Math.sin(p * Math.PI));
      const cy = height * (.43 + .22 * Math.sin(p * Math.PI * 2));
      const scale = Math.min(width * .39, height * .62);
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 1.5);
      halo.addColorStop(0, 'rgba(123, 132, 255, .19)');
      halo.addColorStop(.55, 'rgba(73, 87, 188, .09)');
      halo.addColorStop(1, 'rgba(13, 15, 27, 0)');
      ctx.fillStyle = halo; ctx.fillRect(0, 0, width, height);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-.27 + p * 1.8);
      ctx.lineWidth = 1;
      const rings = compact ? 16 : 28;
      for (let i = 0; i < rings; i++) {
        const t = i / (rings - 1);
        const r = scale * (.32 + t * .94);
        const offset = Math.sin(t * 6 + p * 7) * scale * .13;
        ctx.beginPath();
        for (let j = 0; j <= 100; j++) {
          const a = j / 100 * Math.PI * 2;
          const wave = 1 + .15 * Math.cos(a * 3 + p * 5 + t * 3);
          const x = Math.cos(a) * r * wave + offset;
          const y = Math.sin(a) * r * .57 * wave + Math.cos(t * 5 + p * 4) * scale * .15;
          if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(157, 180, 255, ${.08 + .24 * (1 - t)})`;
        ctx.stroke();
      }
      ctx.restore();
      const spacing = compact ? 58 : 72;
      ctx.fillStyle = 'rgba(188, 200, 255, .16)';
      for (let x = 18; x < width; x += spacing) for (let y = 22; y < height; y += spacing) {
        ctx.fillRect(x, y + ((p * spacing * 3) % spacing), 1.1, 1.1);
      }
    }
    function schedule() { if (!frame && !document.hidden) frame = requestAnimationFrame(draw); }
    const resize = new ResizeObserver(schedule);
    resize.observe(canvas);
    window.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', schedule);
    schedule();
    return () => { cancelAnimationFrame(frame); resize.disconnect(); window.removeEventListener('scroll', schedule); document.removeEventListener('visibilitychange', schedule); motion.removeEventListener('change', schedule); };
  }, []);
  return <div className="freelance-motion" aria-hidden="true"><canvas ref={ref}/><div className="motion-vignette"/></div>;
}

function SectionHeading({title,intro,eyebrow}){
  return <div className="section-heading reveal"><div>{eyebrow&&<p className="eyebrow">{eyebrow}</p>}<h2>{title}</h2></div><p>{intro}</p></div>;
}
function ClientArt({client}){
  let domain='Website';try{domain=new URL(client.url).hostname;}catch{}
  return <div className="client-art" aria-hidden="true"><div className="client-orbit"/><div className="creative-board">
    <div className="creative-browser"><div className="browser-bar"><i/><i/><i/><span>{domain}</span></div><div className="browser-content"><div className="interior-mark"><span>{client.name.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()}</span><div>{client.name.toUpperCase()}</div></div><div className="interior-shapes"><i/><i/><i/></div><div className="interior-caption">{client.deliverables[0]?.title.toUpperCase()}</div></div></div>
    {client.deliverables[1]&&<div className="design-sample"><div className="design-forms"><i/><i/><i/></div><span>{client.deliverables[1].title.toUpperCase()}</span></div>}
    {client.deliverables[2]&&<div className="edit-sample"><div className="edit-screen"><span>▶</span></div><div className="edit-track"><i/><i/><i/><i/></div><span>{client.deliverables[2].title.toUpperCase()}</span></div>}
    </div><span className="art-disclaimer">Illustration of service scope</span></div>;
}
export function ClientWork({content}){
  const m=content.modes.freelance;
  return <section id="work" className="section section-pad freelance-work">
    <SectionHeading title={m.workTitle} intro={m.workIntro}/>
    <div className="client-cases">{content.clients.map((client,i)=><article className="client-case reveal" key={i}>
      {client.image?<div className="client-art client-photo"><img src={client.image} alt={client.name+' case study'} loading="lazy" referrerPolicy="no-referrer"/></div>:<ClientArt client={client}/>}
      <div className="client-copy"><p className="eyebrow">CLIENT · {client.industry.toUpperCase()}</p><h3>{client.name}</h3><p>{client.description}</p>
      <div className="case-deliverables">{client.deliverables.map((d,j)=><div key={j}><span className="deliverable-dot"/><div><strong>{d.title}</strong><p>{d.description}</p></div></div>)}</div>
      {client.url&&<a className="button primary" href={client.url} target="_blank" rel="noopener noreferrer">Visit client website <span aria-hidden="true">↗</span></a>}</div>
    </article>)}</div>{!content.clients.length&&<p className="empty-public">No client case studies published yet.</p>}
  </section>;
}
export function FreelanceServices({content}){
  return <section id="services" className="section section-pad freelance-services">
    <SectionHeading {...content.freelance.servicesHeading}/>
    <div className="freelance-service-grid">{content.services.map((s,i)=><article className="creative-service reveal" key={i} style={{'--delay':(i%3)*65+'ms'}}><div className={'creative-symbol creative-symbol-'+s.id} aria-hidden="true"><i/><i/><i/></div><h3>{s.title}</h3><p>{s.description}</p><ul>{s.examples.map((example,j)=><li key={j}>{example}</li>)}</ul><a href="#contact" className="text-link">Discuss this service ↗</a></article>)}</div>
  </section>;
}
export function FreelanceProcess({content}){
  const {process,processHeading}=content.freelance;
  return <section id="process" className="section section-pad freelance-process"><SectionHeading {...processHeading}/><div className="creative-process-grid">{process.map(({title,description},i)=><article key={i} className="creative-step reveal"><span className="step-index">{String(i+1).padStart(2,'0')}</span><h3>{title}</h3><p>{description}</p></article>)}</div></section>;
}
export function FreelanceAbout({content}){
  const {aboutHeading,bio,aboutCta}=content.freelance;
  return <section id="about" className="section section-pad freelance-about"><div className="freelance-about-inner reveal"><div><p className="eyebrow">{aboutHeading.eyebrow}</p><h2>{aboutHeading.title}</h2>{aboutHeading.intro&&<p>{aboutHeading.intro}</p>}</div><div>{bio.map((p,i)=><p key={i}>{p}</p>)}<a href="#contact" className="text-link">{aboutCta} ↗</a></div></div></section>;
}
