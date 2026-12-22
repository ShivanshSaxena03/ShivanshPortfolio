export const PROFILE = {
  email: 'shivanshsaxena03102006@gmail.com',
  cv: 'https://drive.google.com/file/d/1ZRa3Y-aiW02EsTYI7bvDnniCKq35CcYG/view?usp=sharing',
  github: 'https://github.com/ShivanshSaxena03',
  chat: '/api/chat'
};
export const MODES = {
  job: {
    heroEyebrow: 'FULL STACK DEVELOPER / AI ENGINEER', heroTitle: 'Building<br>software that<br><em>ships.</em>',
    heroSubtitle: 'I engineer production web platforms, intelligent agents and automation that solve real problems. Currently pursuing Integrated B.Tech + M.Tech, CSE at JIIT.',
    primaryCta: 'Explore my work', secondaryCta: 'View résumé', sceneCaption: 'THE ENGINEER’S WORLD',
    workTitle: 'Built from the ground up.', workIntro: 'Real products across SaaS, AI, developer tools, real-time applications and automation.',
    contactTitle: 'Let’s build<br>something <em>great.</em>', contactIntro: 'Have an internship, engineering role, or interesting technical opportunity? Tell me about it.',
    formTitle: 'Send an opportunity', formTypeLabel: 'Opportunity type', formMessageLabel: 'Tell me about the opportunity', formButton: 'Draft email',
    kinds: ['Software engineering internship', 'Full-stack / web development role', 'AI / ML engineering role', 'Other opportunity'],
    metrics: [['3','Internships','Production experience'],['7.9','CGPA','Computer science'],['2029','Graduation','Integrated dual degree'],['10+','Features shipped','At Stoxify alone']]
  },
  freelance: {
    heroEyebrow: 'INDEPENDENT DEVELOPER & CREATIVE FREELANCER', heroTitle: 'Design. Develop.<br><em>Bring it to life.</em>',
    heroSubtitle: 'I help businesses build a stronger digital presence through websites, graphic design, video editing and practical software solutions.',
    primaryCta: 'Start a project', secondaryCta: 'Explore client work', sceneCaption: 'WEB · DESIGN · MOTION',
    workTitle: 'Selected client work.', workIntro: 'Digital experiences and visual content built around a real business.',
    contactTitle: 'Have an idea?<br>Let\'s <em>build it.</em>', contactIntro: 'Tell me about your website, design, video or software needs. We can discuss scope, timeline and a tailored quote.',
    formTitle: 'Describe your project', formTypeLabel: 'What do you need?', formMessageLabel: 'Project goals, scope and timeline', formButton: 'Draft project inquiry',
    kinds: ['Website / web application', 'Graphic design', 'Video editing', 'AI integration / chatbot', 'Automation / API integration', 'Multiple services / other'],
    metrics: [['1','Featured client','Mahalaxmi Interiors'],['Web','Development','Business sites & apps'],['Design','Graphic design','Visual content'],['Video','Editing','Motion & storytelling']]
  }
};
export const CLIENT_WORK = {
  name: 'Mahalaxmi Interiors',
  url: 'https://mahalaxminterior.in',
  description: 'Provided website development, graphic design and video editing for Mahalaxmi Interiors, supporting the business across web and visual media.',
  deliverables: [
    { title: 'Website development', description: 'Created mahalaxminterior.in for the business.' },
    { title: 'Graphic design', description: 'Provided graphic design services for the client.' },
    { title: 'Video editing', description: 'Provided video editing services for the client.' }
  ]
};

export const FREELANCE_SERVICES = [
  { id: 'web', title: 'Website & web development', description: 'Responsive business websites, landing pages and custom web applications.', examples: ['Service business websites', 'Product and campaign landing pages', 'Dashboards and web applications'] },
  { id: 'design', title: 'Graphic design', description: 'Visual assets tailored to your business, audience and goals.', examples: ['Social media graphics', 'Promotional posters and banners', 'Digital advertising creatives'] },
  { id: 'video', title: 'Video editing', description: 'Polished edits for content, campaigns and business storytelling.', examples: ['Short-form reels and social videos', 'Promotional videos', 'Captions and motion graphics'] },
  { id: 'ai', title: 'AI integration', description: 'Useful intelligent features that fit into existing products or workflows.', examples: ['Website chat assistants', 'Document workflows', 'AI-powered product features'] },
  { id: 'auto', title: 'Automation & integrations', description: 'Connected tools that streamline repetitive business tasks.', examples: ['Custom API integrations', 'Data processing workflows', 'Internal business tools'] }
];

export const PROJECTS = [
  {id:'freelancer-os',name:'Freelancer OS',category:'SaaS / PRODUCTIVITY',type:'dashboard',filters:['fullstack','automation'],desc:'A multi-tenant workspace for managing freelance documents, quotations, invoices, agreements, handovers and proposals with OTP-verified sessions.',result:'6 document types · ~1 hour to under 5 minutes',tags:['Multi-tenant SaaS','PDF generation','OTP'],live:'https://freelanceros.shivanshsaxena.dev',repo:'FreelancerDashboard'},
  {id:'studyforge',name:'StudyForge AI',category:'AGENTIC AI / EDUCATION',type:'books',filters:['fullstack','ai','automation'],desc:'Turns notes, PDFs and topics into structured study booklets, summaries and revision guides through multi-step AI workflows.',result:'100-page document → revision guide in under 2 min',tags:['React','FastAPI','LLM agents'],live:'https://studyforge.shivanshsaxena.dev',repo:'StudyForge'},
  {id:'nox',name:'Nox',category:'CONVERSATIONAL AI',type:'chat',filters:['fullstack','ai','automation'],desc:'A personal WhatsApp assistant connecting message webhooks to an LLM-driven agent, with a dashboard for reviewing conversations and settings.',result:'50+ daily messages · replies in under 3 seconds',tags:['WhatsApp','Webhooks','Conversational AI'],live:'https://nox.shivanshsaxena.dev',repo:'NoxWhatbot'},
  {id:'uml',name:'UML to Code',category:'DEVELOPER TOOLS',type:'diagram',filters:['fullstack','ai','automation'],desc:'Converts uploaded UML diagrams into object-oriented code for Python, C++, C and Java using the Gemini API.',tags:['React','FastAPI','Gemini API'],live:'https://uml-2-code.vercel.app/',repo:'UML2Code'},
  {id:'think',name:'Think-N-Blink',category:'REAL-TIME APPLICATION',type:'game',filters:['fullstack'],desc:'A pattern replication game with real-time multiplayer leaderboard synchronization and player statistics.',tags:['JavaScript','WebSockets','Real-time'],live:'https://think-n-blink.vercel.app/',repo:'ThinkNBlink'},
  {id:'fabric',name:'AI Outfit Generator',category:'APPLIED AI',type:'fabric',filters:['fullstack','ai'],desc:'An AI-assisted outfit generation and styling experience using prompt-driven recommendations and a full-stack interface.',tags:['React','FastAPI','LLMs'],repo:'fabricAI_Hackathon'},
  {id:'derma',name:'AI Derma',category:'COMPUTER VISION / HEALTH TECH',type:'vision',filters:['fullstack','ai'],desc:'An experimental AI skincare recommendation platform that analyzes submitted images and provides personalized recommendations.',result:'500+ image samples used in project',tags:['Python','FastAPI','AI','React']},
  {id:'scraper',name:'ScrapySniffer',category:'DATA AUTOMATION',type:'data',filters:['automation'],desc:'A web scraper that extracts and filters Hacker News articles by engagement, helping prioritize relevant stories.',result:'100+ articles per run',tags:['Python','BeautifulSoup','Requests'],repo:'ScrapySniffer'},
  {id:'painquest',name:'PainQuest Sensor',category:'COMPUTER VISION / REHAB',type:'vision',filters:['ai'],desc:'A pose-based rehabilitation project using exercise detection and motion scoring to support an interactive Unity experience.',tags:['Unity','BlazePose','Python'],repo:'PainQuestSensor'}
];
export const EXPERIENCE = [
  {date:'JUL – AUG 2026',place:'Remote · Paid',role:'Full Stack Web Developer Intern',company:'Stoxify',points:['Shipped 10+ production features in two months, improving task-completion speed by 25% with responsive interfaces and Node.js services.','Exposed 8 REST endpoints serving 1,000+ daily requests under 300 ms through modular controllers and cached queries.','Eliminated 15+ defects and reduced bug reports by 40% via debugging and peer code reviews.']},
  {date:'JUN 2026',place:'Remote · Paid',role:'Web Development Intern',company:'YesCity',points:['Launched 8+ vendor-dashboard features, reducing onboarding time by 35% through guided Next.js and MongoDB profile workflows.','Integrated 5+ services for vendor, booking and dashboard operations.','Resolved 20+ frontend and backend issues, improving platform stability through root-cause fixes.']},
  {date:'JUN 2025',place:'On-site',role:'Python Intern (AI / ML)',company:'Netprophets Cyberworks',points:['Validated 10K+ records, improving data quality by 25%.','Improved model accuracy by 12% through feature engineering and hyperparameter tuning.','Reduced manual preprocessing effort by 30% with automated Python pipelines.']}
];
export const SKILLS = [
  ['Languages',['Python','JavaScript','HTML','CSS','SQL']],['Product engineering',['React','Next.js','Node.js','FastAPI','Flask','Tailwind CSS']],['AI & machine learning',['Agentic AI','LLMs','TensorFlow','PyTorch','Keras','Scikit-learn','YOLOv5','OpenCV']],['Data & databases',['Pandas','NumPy','Matplotlib','Seaborn','MongoDB','PostgreSQL','SQLite']],['Automation',['Python automation','Selenium','BeautifulSoup','Requests','Webhooks','REST APIs']],['Tools & workflows',['Git','GitHub','Linux','Docker','API integration','Debugging']]
];

export function localAnswer(question, mode='job'){const q=question.toLowerCase();if(/mahalaxmi/.test(q)||(mode==='freelance'&&/project|case stud|past work|client work|portfolio/.test(q)))return 'Featured client: Mahalaxmi Interiors. Shivansh created mahalaxminterior.in and provided graphic design and video editing services. Visit https://mahalaxminterior.in to see the website.';if(/contact|email|linkedin|hire|reach/.test(q))return `You can reach Shivansh via ${PROFILE.email}, LinkedIn (linkedin.com/in/shivanshsaxena03), or the contact form on this portfolio.`;if(/freelanc|service|client|budget|price|quote/.test(q))return 'Shivansh offers full-stack websites and web applications, graphic design, video editing, AI integration and workflow automation. A quote depends on scope, deliverables, timeline and support. Use the project inquiry form to start a conversation.';if(/intern|experience|stoxify|yescity|netprophet|work history/.test(q))return 'Shivansh has completed internships at Stoxify (full-stack development, Jul–Aug 2026), YesCity (web development, Jun 2026), and Netprophets Cyberworks (Python/AI/ML, Jun 2025).';if(/education|college|cgpa|degree|jiit|graduat/.test(q))return 'Shivansh is pursuing Integrated B.Tech + M.Tech in Computer Science and Engineering at JIIT, with a 7.9 CGPA and expected graduation in 2029.';if(/skill|stack|python|javascript|framework|technical/.test(q))return 'His stack includes Python, JavaScript, React, Next.js, Node.js, FastAPI, LLMs, TensorFlow, PyTorch, MongoDB, PostgreSQL, SQLite and automation tools.';if(/project|studyforge|nox|freelancer os|portfolio|build/.test(q))return 'Selected builds include Freelancer OS (multi-tenant SaaS and document automation), StudyForge AI (study booklets and agentic workflows), Nox (WhatsApp AI assistant), UML to Code, Think-N-Blink and other applied AI projects.';return 'I can help with Shivansh’s background, projects, skills, education and freelance services. For details not listed here, please contact him directly.';}
