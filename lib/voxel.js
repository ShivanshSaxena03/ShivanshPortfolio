const random=(x,z,seed=0)=>{const n=Math.sin(x*127.1+z*311.7+seed*73.7)*43758.5453;return n-Math.floor(n);};
function shade(hex,factor){const v=parseInt(hex.slice(1),16);return `rgb(${Math.round((v>>16)*factor)},${Math.round((v>>8&255)*factor)},${Math.round((v&255)*factor)})`;}
function poly(c,points,fill,stroke){c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(p=>c.lineTo(...p));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.8;c.stroke();}}
function cube(c,x,z,y,s,ox,oy,color,detail=0){const a=ox+(x-z)*s,b=oy+(x+z)*s*.52-y*s;const p=[[a,b],[a+s,b+s*.52],[a,b+s*1.04],[a-s,b+s*.52]];const d=s+0.4;poly(c,[p[3],p[2],[p[2][0],p[2][1]+d],[p[3][0],p[3][1]+d]],shade(color,.72),'#101b172f');poly(c,[p[1],p[2],[p[2][0],p[2][1]+d],[p[1][0],p[1][1]+d]],shade(color,.48),'#101b172f');poly(c,p,shade(color,1.12),'#a7c7a11b');if(detail>.2){const n=detail*.7+.2;c.fillStyle=`rgba(255,255,255,${n*.13})`;const q=s*.18;poly(c,[[a-s*.46,b+s*.52],[a-s*.21,b+s*.39],[a-s*.04,b+s*.50],[a-s*.3,b+s*.63]],`rgba(255,255,255,${n*.15})`);poly(c,[[a+s*.1,b+s*.56],[a+s*.3,b+s*.45],[a+s*.55,b+s*.57],[a+s*.34,b+s*.69]],`rgba(0,0,0,${n*.14})`);}}
function renderTerrain(terrainCanvas,freel){const c=terrainCanvas.getContext('2d');c.clearRect(0,0,1000,720);const colors=freel?{grass:['#52949a','#558d9d','#6eacb2'],rock:['#27434b','#35545b','#45616a'],soil:'#43636a',water:'#4db8c5',wood:'#3d5166',leaf:['#4a8794','#6bacb6'],block:'#87d6e5',dark:'#29465a',glow:'#b2f5ff'}:{grass:['#719f53','#85ac5e','#5d914f'],rock:['#2f453a','#42523e','#4f5b45'],soil:'#625a3c',water:'#4d9d9e',wood:'#6b593d',leaf:['#487f4a','#6a9b54'],block:'#c0dc85',dark:'#496550',glow:'#d0ffa2'};const grid=[];const columns=new Map();const s=24,ox=500,oy=350;for(let z=-8;z<=8;z++)for(let x=-8;x<=8;x++){const d=Math.sqrt((x/8.1)**2+(z/7.5)**2),n=random(x,z,1);if(d>1.12||d>1&&n<.5)continue;const top=Math.max(0,Math.floor((1-d)*3+random(x,z,7)*1.7));const bottom=-Math.max(1,Math.round((1-d)*4+1+n*2));columns.set(`${x},${z}`,top);for(let y=bottom;y<=top;y++){let color=y===top?colors.grass[Math.floor(n*3)]:y===top-1?colors.soil:colors.rock[Math.floor(random(x,z,y+12)*3)];if(y===top&&x>=-6&&x<=-3&&z>=0&&z<=4)color=colors.water;grid.push({x,z,y,color,detail:random(x,z,y+33)});}}
  // Original structures: a block-built engineering workstation and a portal-like data sculpture.
  function add(x,z,y,color,detail=0){grid.push({x,z,y,color,detail});}function top(x,z){return columns.get(`${x},${z}`)||0;}
  for(const [x,z] of [[-5,-4],[5,-4],[5,4],[-4,5],[1,6],[-6,-1]]){if(!columns.has(`${x},${z}`))continue;const h=top(x,z);for(let y=1;y<=3;y++)add(x,z,h+y,colors.wood);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(Math.abs(a)+Math.abs(b)<=2)add(x+a,z+b,h+3,colors.leaf[(a+b+4)%2],.8);if(Math.abs(a)+Math.abs(b)<2)add(x+a,z+b,h+4,colors.leaf[(a+b+4)%2],.5);}add(x,z,h+5,colors.leaf[1]);}
  const base=4;for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){add(x,z,base,colors.dark,.7);if(x===-2||x===2||z===-2||z===2)add(x,z,base+1,colors.block,.5);}
  // A gateway in the engineer world; an illuminated workshop skyline in the client world.
  if(freel){for(const [x,z,height] of [[-2,-1,6],[0,-2,8],[2,0,5]]){for(let level=1;level<=height;level++){add(x,z,base+1+level,level%2===0?colors.block:colors.dark,.6);if(level%2===0)add(x,z+1,base+1+level,colors.glow,.2);}add(x,z,base+height+2,colors.glow);}for(let x=-1;x<=1;x++)add(x,1,base+2,colors.block,.5);add(0,1,base+3,colors.glow);}
  else{for(let y=base+2;y<=base+6;y++){add(-2,-1,y,colors.dark,.5);add(2,-1,y,colors.dark,.5);if(y%2===0){add(-1,-1,y,colors.block,.4);add(1,-1,y,colors.block,.4);}}for(let x=-2;x<=2;x++)add(x,-1,base+7,colors.block,.6);add(0,-1,base+3,colors.glow);add(0,-1,base+4,colors.glow);add(0,-1,base+5,colors.glow);add(0,-1,base+6,colors.block);}
  for(let z=3;z<=6;z++){const h=top(0,z);add(0,z,h+1,colors.dark,.5);if(z%2===0)add(-1,z,h+1,colors.glow);}
  for(const [x,z] of [[-3,-2],[3,-2],[-3,2],[3,2]]){const h=top(x,z);add(x,z,h+1,colors.dark);add(x,z,h+2,colors.glow);}
  grid.sort((a,b)=>(a.x+a.z)-(b.x+b.z)||a.y-b.y||a.x-b.x);grid.forEach(v=>cube(c,v.x,v.z,v.y,s,ox,oy,v.color,v.detail));
  // Small satellite islands and floating voxels, baked into the shared landscape.
  [[-8,4,-2],[8,-5,-1],[7,7,-4],[-6,-8,-3]].forEach(([x,z,y],i)=>{cube(c,x,z,y,s,ox,oy,colors.rock[i%3],.7);cube(c,x,z,y+1,s,ox,oy,colors.grass[i%3],.8);});
}

export function drawProjectArt(canvas,type,index){const c=canvas.getContext('2d');if(!c)return;canvas.width=640;canvas.height=300;const palettes=[['#1e362d','#9edb83','#436a53'],['#1e3349','#8bd9ec','#43768a'],['#392e2c','#f3c58a','#8c664d']];const [back,bright,mid]=palettes[index%3];c.fillStyle=back;c.fillRect(0,0,640,300);const grad=c.createRadialGradient(335,155,5,335,155,300);grad.addColorStop(0,mid);grad.addColorStop(1,back);c.fillStyle=grad;c.fillRect(0,0,640,300);c.strokeStyle='#ffffff0d';for(let i=0;i<640;i+=30){c.beginPath();c.moveTo(i,0);c.lineTo(i,300);c.stroke();}for(let i=0;i<300;i+=30){c.beginPath();c.moveTo(0,i);c.lineTo(640,i);c.stroke();}const rect=(x,y,w,h,color,stroke='#ffffff20')=>{c.fillStyle=color;c.fillRect(x,y,w,h);c.strokeStyle=stroke;c.strokeRect(x,y,w,h);};const line=(x,y,w,color)=>rect(x,y,w,5,color,'transparent');const frame=(x,y,w,h)=>{rect(x+10,y+12,w,h,'#07160d45','transparent');rect(x,y,w,h,'#15251f','#8fa99c77');rect(x,y,w,18,mid,'transparent');for(let k=0;k<3;k++)rect(x+8+k*8,y+6,4,4,bright,'transparent');};
  if(type==='dashboard'){frame(158,58,324,186);rect(168,84,70,148,'#22382d');for(let i=0;i<5;i++)line(178,101+i*22,40,mid);for(let i=0;i<3;i++){rect(250+i*72,84,64,40,mid);line(258+i*72,99,30,bright);}rect(250,137,219,83,'#22382d');for(let i=0;i<8;i++)rect(262+i*24,204-(i%3*15+i*3),13,16+i%3*15+i*3,bright,'transparent');}
  if(type==='books'){for(let i=0;i<3;i++){const x=220+i*28,y=49+i*21;rect(x+10,y+10,190,170,'#12241e66','transparent');rect(x,y,190,170,i===2?'#e3f0de':mid,bright);rect(x,y,15,170,bright,'transparent');if(i===2){for(let k=0;k<6;k++)line(x+30,y+34+k*16,100+(k%2)*26,mid);rect(x+30,y+12,65,10,mid,'transparent');}}}
  if(type==='chat'){frame(224,36,192,228);for(let i=0;i<5;i++){const left=i%2===0;rect(left?240:284,67+i*34,left?100:116,25,left?mid:bright,'transparent');line(left?249:293,76+i*34,left?56:75,left?bright:back);}rect(237,239,165,10,mid,'transparent');}
  if(type==='diagram'){const boxes=[[262,42],[140,129],[384,129],[262,215]];c.strokeStyle=bright;c.lineWidth=3;for(let i=1;i<boxes.length;i++){c.beginPath();c.moveTo(320,82);c.lineTo(boxes[i][0]+58,boxes[i][1]);c.stroke();}boxes.forEach(([x,y],i)=>{rect(x,y,116,43,mid,bright);line(x+12,y+12,65,bright);line(x+12,y+24,43,back);});}
  if(type==='game'){frame(210,43,220,220);for(let x=0;x<4;x++)for(let y=0;y<4;y++){rect(233+x*44,74+y*42,36,34,(x+y)%3===0?bright:mid,'#ffffff33');} }
  if(type==='fabric'){for(let i=0;i<5;i++){const x=180+i*62;rect(x,98+(i%2)*12,55,118,mid,bright);for(let k=0;k<4;k++)rect(x+8,108+(i%2)*12+k*24,39,16,shade(bright,.55+k*.12),'transparent');} }
  if(type==='vision'){frame(167,55,306,185);c.lineWidth=2;c.strokeStyle=bright;c.strokeRect(215,95,210,116);const pts=[[320,112],[320,147],[275,162],[365,162],[302,190],[338,190]];c.beginPath();[[0,1],[1,2],[1,3],[1,4],[1,5]].forEach(([a,b])=>{c.moveTo(...pts[a]);c.lineTo(...pts[b]);});c.stroke();pts.forEach(([x,y])=>rect(x-4,y-4,8,8,bright,'transparent'));}
  if(type==='data'){frame(157,50,326,200);for(let i=0;i<5;i++){rect(169,81+i*30,302,24,i%2?mid:'#243626','transparent');line(182,90+i*30,110,bright);line(327,90+i*30,37,bright);rect(432,87+i*30,20,9,bright,'transparent');}}
  for(let i=0;i<6;i++){const x=40+random(i,index)*560,y=20+random(i,index+13)*260;if(x<145||x>497)cube(c,0,0,0,6+random(i,7)*11,x,y,bright,.2);}}


/** Canvas lifecycle is owned by the React component. Geometry is cached when the world changes. */
export function createWorldRenderer(canvas, getState) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return {refresh(){}, destroy(){}};
  const terrain = document.createElement('canvas');
  terrain.width = 1000; terrain.height = 720;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stars = Array.from({length:75},(_,i)=>({x:random(i,7),y:random(i,11),size:1+Math.floor(random(i,5)*3),speed:random(i,2)*.8+.3}));
  let w=1,h=1,dpr=1,frame=0,last=0,dirty=true,lastFree=null,destroyed=false;
  const pointer={x:0,y:0}, parallax={x:0,y:0};
  const pointerMove=e=>{pointer.x=(e.clientX/innerWidth-.5)*2;pointer.y=(e.clientY/innerHeight-.5)*2;};
  function render(time=performance.now()) {
    frame=0;
    if(destroyed) return;
    const {mode,entry,preview}=getState();
    const free=(entry?preview:mode)==='freelance';
    if(free!==lastFree){dirty=true;lastFree=free;}
    if(!dirty&&(document.hidden||(!entry&&scrollY>h+100)||(!reduced.matches&&time-last<28))){schedule();return;}
    last=time;
    if(dirty){renderTerrain(terrain,free);dirty=false;}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const t=reduced.matches?0:time/1000,accent=free?'139,231,252':'193,248,121';
    parallax.x+=(pointer.x-parallax.x)*.045;parallax.y+=(pointer.y-parallax.y)*.045;
    const mobile=w<850,centerX=entry?w*.5:mobile?w*.64:w*.78,centerY=entry?h*.47:mobile?h*.24:h*.45;
    const size=entry?Math.min(w*.92,h*1.18):mobile?Math.min(w*1.22,h*.78):Math.min(w*.75,h*1.3);
    const drift=reduced.matches?0:Math.sin(t*.6)*8,px=reduced.matches?0:parallax.x*18,py=reduced.matches?0:parallax.y*12;
    const rad=ctx.createRadialGradient(centerX,centerY,20,centerX,centerY,Math.max(21,size*.62));rad.addColorStop(0,`rgba(${accent},.15)`);rad.addColorStop(1,`rgba(${accent},0)`);ctx.fillStyle=rad;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.globalAlpha=.15;ctx.strokeStyle=`rgb(${accent})`;ctx.lineWidth=1;
    for(let j=-12;j<13;j++){ctx.beginPath();ctx.moveTo(centerX+j*72,h*.7);ctx.lineTo(centerX+j*160,h);ctx.stroke();}
    for(let i=0;i<8;i++){const yy=h*.7+(h*.3)*(i/7)**2;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(w,yy);ctx.stroke();}ctx.restore();
    stars.forEach((s,i)=>{const yy=(s.y*h*.83+(t*s.speed*6))%h;ctx.fillStyle=`rgba(${accent},${.17+.34*(.5+.5*Math.sin(t*s.speed+i))})`;ctx.fillRect(s.x*w,yy,s.size,s.size);});
    const height=size*terrain.height/terrain.width;ctx.save();ctx.globalAlpha=.98;ctx.drawImage(terrain,centerX-size*.5+px,centerY-height*.45+drift+py,size,height);ctx.restore();
    for(let i=0;i<8;i++){const angle=i*Math.PI/4+t*.04;cube(ctx,0,0,0,5+random(i,3)*7,centerX+Math.cos(angle)*size*.43+px*.3,centerY+Math.sin(angle)*height*.43+Math.sin(t*.85+i)*10,free?'#7bd1dc':'#a9c97b',.1);}
    schedule();
  }
  function schedule(){if(!destroyed&&!frame&&!reduced.matches)frame=requestAnimationFrame(render);}
  function refresh(){dirty=true;if(frame){cancelAnimationFrame(frame);frame=0;}render();}
  function resize(){const rect=canvas.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);refresh();}
  addEventListener('resize',resize,{passive:true});addEventListener('pointermove',pointerMove,{passive:true});reduced.addEventListener?.('change',refresh);resize();
  return {refresh,destroy(){destroyed=true;if(frame)cancelAnimationFrame(frame);removeEventListener('resize',resize);removeEventListener('pointermove',pointerMove);reduced.removeEventListener?.('change',refresh);}};
}
