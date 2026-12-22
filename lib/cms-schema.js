import { PROFILE, MODES, PROJECTS, EXPERIENCE, SKILLS, CLIENT_WORK, FREELANCE_SERVICES } from './portfolio-data.js';

// Shared by editor and server validator. Only explicitly permitted public content.
const text=(label,max=240,optional=false)=>({type:'text',label,max,optional});
const long=(label,max=2500,optional=false)=>({type:'textarea',label,max,optional});
const url=(label,optional=false)=>({type:'url',label,max:500,optional});
const list=(label,item,max=30,min=0)=>({type:'list',label,item,max,min});
const obj=(label,fields)=>({type:'object',label,fields});
const choice=(label,options)=>({type:'choice',label,options});
const metric=obj('Highlight',{value:text('Value',40),label:text('Label',80),detail:text('Detail',120)});
const heading=obj('Section heading',{eyebrow:text('Eyebrow',80,true),title:text('Heading'),intro:long('Introduction',500,true)});
const mode=obj('Portfolio mode',{
  heroEyebrow:text('Hero label'),heroLines:list('Hero heading lines',text('Line',100),3,1),heroAccent:text('Highlighted heading line',100),heroSubtitle:long('Hero description',600),primaryCta:text('Primary button label',80),secondaryCta:text('Secondary button label',80),sceneCaption:text('Scene caption',100,true),workTitle:text('Work heading'),workIntro:long('Work introduction',600),contactLines:list('Contact heading lines',text('Line',100),3,1),contactAccent:text('Contact highlighted line',100),contactIntro:long('Contact introduction',600),formTitle:text('Form heading'),formTypeLabel:text('Inquiry type label'),formMessageLabel:text('Message label'),formButton:text('Submit button',60),kinds:list('Inquiry options',text('Option',100),15,1),metrics:list('Highlights',metric,8,0)
});
const deliverable=obj('Deliverable',{title:text('Title',120),description:long('Description',500)});
const project=obj('Project',{
  name:text('Name',120),category:text('Category',100),type:choice('Illustration',['dashboard','books','chat','diagram','game','fabric','vision','data']),filters:list('Filters',choice('Filter',['fullstack','ai','automation']),3,1),desc:long('Description',1500),result:text('Result or impact',240,true),tags:list('Tags',text('Tag',70),12),live:url('Live website',true),repo:text('GitHub repository name',100,true),image:url('Cover image URL (optional)',true)
});
const client=obj('Client',{name:text('Client name',120),industry:text('Industry',100),url:url('Website',true),description:long('Case study',1500),deliverables:list('Deliverables',deliverable,10,1),image:url('Client cover image URL (optional)',true)});
const service=obj('Service',{id:choice('Icon style',['web','design','video','ai','auto']),title:text('Title',120),description:long('Description',600),examples:list('Examples',text('Example',150),10,1)});
const education=obj('Education',{name:text('Institution',180),description:long('Degree or qualification',400),metrics:list('Academic highlights',obj('Highlight',{value:text('Value',40),label:text('Label',80)}),5)});
const cert=obj('Certification',{icon:text('Short mark',5),title:text('Title',140),source:text('Issuer',100),url:url('Credential URL (optional)',true)});
export const CONTENT_SCHEMA=obj('Portfolio',{
  profile:obj('Identity & links',{name:text('Full name',100),brand:text('Brand name',40),brandSuffix:text('Brand suffix',30),initials:text('Initials',4),location:text('Location',100),title:text('Page title',150),description:long('SEO description',500),email:{type:'email',label:'Public email',max:200},cv:url('Résumé link'),github:url('GitHub profile'),linkedin:url('LinkedIn profile'),footer:text('Footer text',200)}),
  entry:obj('World chooser',{eyebrow:text('Eyebrow'),headline:text('Heading'),accent:text('Second heading'),subtitle:long('Introduction',500),context:text('Top label'),jobLabel:text('Recruiter button'),jobDescription:text('Recruiter description'),freelanceLabel:text('Freelance button'),freelanceDescription:text('Freelance description'),hint:text('Hint',150,true)}),
  modes:obj('Hero & contact copy',{job:mode,freelance:mode}),
  projects:list('Personal projects',project,60),
  experience:list('Work experience',obj('Experience',{date:text('Dates',80),place:text('Location / work type',100),role:text('Role',120),company:text('Company',120),points:list('Achievements',long('Achievement',800),12,1)}),30),
  skills:list('Skill categories',obj('Category',{title:text('Category name',100),items:list('Skills',text('Skill',70),30,1)}),24),
  personal:obj('Recruiter about & education',{experienceHeading:heading,skillsHeading:heading,aboutHeading:heading,bio:list('Biography paragraphs',long('Paragraph',1300),6,1),tags:list('About tags',text('Tag',100),10),education:list('Education',education,12),certifications:list('Certifications',cert,35)}),
  clients:list('Client case studies',client,40),services:list('Freelance services',service,24),
  freelance:obj('Freelance page copy',{servicesHeading:heading,processHeading:heading,process:list('Process steps',obj('Step',{title:text('Title',80),description:long('Description',500)}),8,1),aboutHeading:heading,bio:list('Biography paragraphs',long('Paragraph',1300),6,1),aboutCta:text('About CTA',100)})
});
const makeMode=(m,heroLines,heroAccent,contactLines,contactAccent)=>{
  const {heroTitle,contactTitle,...others}=m;
  return {...others,heroLines,heroAccent,contactLines,contactAccent,formButton:'Send inquiry',metrics:m.metrics.map(([value,label,detail])=>({value,label,detail}))};
};
export const DEFAULT_CONTENT={
  profile:{name:'Shivansh Saxena',brand:'SHIVANSH',brandSuffix:'DEV',initials:'SS',location:'India',title:'Full Stack Developer & AI Engineer',description:'Shivansh Saxena — full-stack developer, AI engineer and creative freelancer. Explore professional experience, projects and client services.',email:PROFILE.email,cv:PROFILE.cv,github:PROFILE.github,linkedin:'https://linkedin.com/in/shivanshsaxena03',footer:'Designed & built by Shivansh Saxena © 2026'},
  entry:{eyebrow:'WELCOME TO MY WORLD',headline:'One builder.',accent:'Two worlds.',subtitle:"I'm Shivansh Saxena. Explore my work through the lens that matters to you.",context:'INDEPENDENT DEVELOPER · INDIA',jobLabel:'Hire me',jobDescription:'Experience, engineering skills & projects',freelanceLabel:'Build with me',freelanceDescription:'Services, case studies & project inquiries',hint:'You can switch worlds anytime.'},
  modes:{job:makeMode(MODES.job,['Building','software that'],'ships.',["Let's build",'something'],'great.'),freelance:makeMode(MODES.freelance,['Design. Develop.'],'Bring it to life.',['Have an idea?',"Let's"],'build it.')},
  projects:PROJECTS.map(({id,...p})=>({...p,result:p.result||'',live:p.live||'',repo:p.repo||'',image:''})),experience:EXPERIENCE,skills:SKILLS.map(([title,items])=>({title,items})),
  personal:{experienceHeading:{eyebrow:'CAREER JOURNEY',title:'Experience, in production.',intro:'Three internships across fintech, travel technology and applied machine learning.'},skillsHeading:{eyebrow:'TOOLKIT',title:'My building blocks.',intro:'A practical stack across product engineering, AI, data and deployment workflows.'},aboutHeading:{eyebrow:'ABOUT ME',title:'Always building. Always learning.',intro:'Engineer, student, and technical community leader based in India.'},bio:["I'm a full-stack developer and AI engineer with a strong interest in making useful, real-world software. I enjoy shipping products end to end: designing workflows, developing frontend experiences, building APIs, and integrating intelligent automation.",'At JIIT, I study Computer Science and Engineering while leading technical initiatives as Head Coordinator of the AI/ML Hub (2026-27).'],tags:['India','Integrated B.Tech + M.Tech','Class of 2029'],education:[{name:'Jaypee Institute of Information Technology',description:'Integrated B.Tech + M.Tech · Computer Science & Engineering',metrics:[{value:'7.9',label:'CGPA'},{value:'2029',label:'EXPECTED GRADUATION'}]},{name:'DAV Public School, Brij Vihar',description:'10+2 · PCM · 90% aggregate',metrics:[]}],certifications:[['PY','The Complete Python Developer','Udemy'],['ML','Machine Learning','Simplilearn'],['AI','Generative AI for Beginners','Simplilearn'],['HR','Python Silver Badge','HackerRank']].map(([icon,title,source])=>({icon,title,source,url:''}))},
  clients:[{...CLIENT_WORK,industry:'Interior design',image:''}],services:FREELANCE_SERVICES,
  freelance:{servicesHeading:{eyebrow:'',title:'Make your business stand out.',intro:'From a polished online presence to useful software and content, choose the support you need.'},processHeading:{eyebrow:'',title:'A clear path from brief to delivery.',intro:'Direct communication and defined deliverables, without unnecessary complexity.'},process:[['Discover','Understand your audience, goals, references and scope.'],['Create','Develop the website, design direction or edit; share work in progress.'],['Refine','Review feedback and make agreed revisions before delivery.'],['Deliver','Hand over final assets, website or source files and agreed support.']].map(([title,description])=>({title,description})),aboutHeading:{eyebrow:'YOUR CREATIVE & TECHNICAL PARTNER',title:'One point of contact. Multiple capabilities.',intro:''},bio:["I'm Shivansh Saxena, an independent developer and creative freelancer based in India. I bring together website development, graphic design, video editing and technical problem-solving to help businesses establish and improve their digital presence.",'My background in computer science and full-stack development means I can support both visual presentation and the engineering behind it.'],aboutCta:"Let's discuss what you need"}
};
export function blankField(schema){
  if(schema.type==='object')return Object.fromEntries(Object.entries(schema.fields).map(([key,field])=>[key,blankField(field)]));
  if(schema.type==='list')return Array.from({length:schema.min||0},()=>blankField(schema.item));
  if(schema.type==='choice')return schema.options[0];return '';
}
export function validateContent(input){
  const issues=[];
  function parse(value,s,path){
    if(s.type==='object'){
      if(!value||typeof value!=='object'||Array.isArray(value)){issues.push(path+': expected an object');return blankField(s);}
      for(const key of Object.keys(value))if(!Object.hasOwn(s.fields,key))issues.push(path+'.'+key+': unknown field');
      return Object.fromEntries(Object.entries(s.fields).map(([key,field])=>[key,parse(value[key],field,path+'.'+key)]));
    }
    if(s.type==='list'){
      if(!Array.isArray(value)||value.length<s.min||value.length>s.max){issues.push(path+': use '+s.min+'–'+s.max+' items');return [];}
      return value.map((v,i)=>parse(v,s.item,path+'['+(i+1)+']'));
    }
    if(s.type==='choice'){if(!s.options.includes(value)){issues.push(path+': invalid choice');return s.options[0];}return value;}
    if(typeof value!=='string'){issues.push(path+': expected text');return '';}
    const v=value.trim();if(!v&&s.optional)return '';
    if(!v||v.length>s.max||/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(v)){issues.push(path+': required, maximum '+s.max+' characters');return v;}
    if(s.type==='url'){try{const u=new URL(v);if(u.protocol!=='https:'||u.username||u.password)throw Error();}catch{issues.push(path+': use a valid HTTPS URL');}}
    if(s.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))issues.push(path+': invalid email');
    if(path.endsWith('.repo')&&v&&!/^[A-Za-z0-9_.-]+$/.test(v))issues.push(path+': use a repository name only');
    return v;
  }
  const data=parse(input,CONTENT_SCHEMA,'content');
  return issues.length?{ok:false,issues:issues.slice(0,25)}:{ok:true,data};
}
export function answerFromContent(q,mode,data){
  const query=q.toLowerCase(),name=data.profile.name;
  if(/contact|email|linkedin|hire|reach/.test(query))return 'Reach '+name+' at '+data.profile.email+', '+data.profile.linkedin+', or through the portfolio inquiry form.';
  if(/freelanc|service|budget|price|quote/.test(query))return name+' offers '+data.services.map(s=>s.title).join(', ')+'. Quotes depend on scope; send an inquiry.';
  if(/client|case stud|past work|project|portfolio|build/.test(query)&&mode==='freelance')return data.clients.length?data.clients.map(c=>c.name+': '+c.description+(c.url?' '+c.url:'')).join('\n'):'No client case studies are published yet.';
  if(/intern|experience|work history/.test(query))return data.experience.map(x=>x.company+': '+x.role+' ('+x.date+').').join('\n')||'No experience listed.';
  if(/education|college|cgpa|degree|jiit|graduat/.test(query))return data.personal.education.map(e=>e.name+': '+e.description+' '+e.metrics.map(m=>m.label+' '+m.value).join(', ')).join('\n');
  if(/skill|stack|python|javascript|framework|technical/.test(query))return data.skills.map(x=>x.title+': '+x.items.join(', ')).join('\n');
  if(/project|portfolio|build/.test(query))return data.projects.map(p=>p.name+': '+p.desc).join('\n').slice(0,1800)||'No personal projects published.';
  return 'Ask me about '+name+"'s projects, client work, skills, experience, or services.";
}
