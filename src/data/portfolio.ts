export type ThemeId = 'quantum' | 'solar' | 'cobalt' | 'synapse';

export type SceneMode = 'city' | 'auto' | 'sphere' | 'tensor' | 'helix' | 'galaxy';

export const SCENE_MODES: { id: SceneMode; label: string }[] = [
  { id: 'city', label: 'NEON CITY' },
  { id: 'auto', label: 'AUTO' },
  { id: 'sphere', label: 'CORE' },
  { id: 'tensor', label: 'TENSOR' },
  { id: 'helix', label: 'HELIX' },
  { id: 'galaxy', label: 'GALAXY' },
];

export interface ThemePreset {
  id: ThemeId;
  label: string;
  accentHex: string;
  accent2Hex: string;
  accent3Hex: string;
  accentRgb: string;
  accent2Rgb: string;
  accent3Rgb: string;
}

export const THEMES: Record<ThemeId, ThemePreset> = {
  quantum: {
    id: 'quantum',
    label: 'QUANTUM',
    accentHex: '#22f3d1',
    accent2Hex: '#ffb648',
    accent3Hex: '#7c6cff',
    accentRgb: '34 243 209',
    accent2Rgb: '255 182 72',
    accent3Rgb: '124 108 255',
  },
  solar: {
    id: 'solar',
    label: 'SOLAR',
    accentHex: '#ffb648',
    accent2Hex: '#ff5d73',
    accent3Hex: '#22f3d1',
    accentRgb: '255 182 72',
    accent2Rgb: '255 93 115',
    accent3Rgb: '34 243 209',
  },
  cobalt: {
    id: 'cobalt',
    label: 'COBALT',
    accentHex: '#5ea0ff',
    accent2Hex: '#22f3d1',
    accent3Hex: '#b388ff',
    accentRgb: '94 160 255',
    accent2Rgb: '34 243 209',
    accent3Rgb: '179 136 255',
  },
  synapse: {
    id: 'synapse',
    label: 'SYNAPSE',
    accentHex: '#a78bfa',
    accent2Hex: '#22f3d1',
    accent3Hex: '#f472b6',
    accentRgb: '167 139 250',
    accent2Rgb: '34 243 209',
    accent3Rgb: '244 114 182',
  },
};

export const PROFILE = {
  name: 'Omkar Choramale',
  firstName: 'OMKAR',
  lastName: 'CHORAMALE',
  monogram: 'OC',
  tagline: 'AI Engineer & Full-Stack Architect',
  heroLead:
    'I engineer production AI systems, agentic LLM pipelines, computer vision models, and resilient Java Spring Boot microservices — turning frontier research into deployed software.',
  location: 'Kolhapur, Maharashtra, India',
  availability: 'Fullstack Developer @ Cognizant',
  email: 'omkarchoramale03@gmail.com',
  phone: '+91 9763563893',
  links: {
    github: 'https://github.com/OmkarChoramale',
    linkedin: 'https://www.linkedin.com/in/omkar-choramale/',
    oldPortfolio: 'https://myabality.netlify.app/',
    digitalPortfolio: 'https://digital-portfolio-chi-one.vercel.app',
    resume: './Omkar-Choramale-Resume.pdf',
  },
  stats: [
    { value: '95%', label: 'Vision Model Accuracy', sub: 'LeafGuard CNN + Transfer Learning' },
    { value: '75.0%', label: 'Walk-Forward Open Acc.', sub: '83.5% on real market gaps OOS' },
    { value: '19', label: 'AI & Tech Credentials', sub: 'Microsoft · Google · OpenAI · AWS' },
    { value: '9+', label: 'Microservices Architected', sub: 'Spring Cloud, Eureka & Gateway' },
  ],
  bioParagraphs: [
    'I am a Computer Science & Engineering graduate working as a Fullstack Developer at Cognizant, where I design scalable backend microservices, responsive React frontends, and deploy machine learning & LLM workflows into enterprise environments.',
    'My work bridges both ends of modern engineering: on one side, distributed Java & Spring Boot architectures guided by SOLID principles and system design; on the other, applied AI — from CNN computer vision and quantitative ensemble forecasting to agentic automation powered by Gemini, OpenAI Codex API, and Microsoft Frontier AI.',
    'Across internships, freelance builds, and flagship programs, I focus on measurable impact: 30% faster APIs, 95% vision accuracy, 50% faster document workflows, and zero-leakage model validation.',
  ],
};

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  current?: boolean;
  summary: string;
  highlights: string[];
  stack: string[];
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'cognizant',
    role: 'Fullstack Developer',
    company: 'Cognizant',
    period: 'Feb 2026 – Present',
    location: 'India',
    current: true,
    summary:
      'Building resilient enterprise applications combining Java microservices, React interfaces, and deployed machine learning / LLM architectures.',
    highlights: [
      'Developed scalable backend and frontend features utilizing Java, React, Microservices, System Design, and SOLID principles.',
      'Deployed machine learning architectures and trained LLM models to optimize enterprise processing pipelines.',
      'Applied strict SOLID principles and advanced design patterns for resilient, maintainable production software.',
      'Architected and integrated microservices communication layers ensuring high availability and reliable cross-platform data flow.',
    ],
    stack: ['Java', 'Spring Boot', 'React', 'Microservices', 'LLMs', 'System Design', 'SOLID'],
  },
  {
    id: 'vinayak',
    role: 'Web Developer Intern',
    company: 'Vinayak IT Solutions',
    period: 'Jan 2025 – Jul 2025',
    location: 'Kolhapur, Maharashtra',
    summary:
      'Delivered client-facing full-stack applications across Spring Boot, JDBC, MERN, and React while profiling and optimizing backend bottlenecks.',
    highlights: [
      'Developed REST APIs, service logic, and database operations using Spring Boot and JDBC for client engagements.',
      'Analyzed slow endpoints, rewrote queries, and added database indexes to boost performance by ~30%.',
      'Validated API responses with Postman, handled edge cases, and delivered clean React frontend integrations.',
      'Shipped dynamic full-stack modules spanning MongoDB, Express.js, React, and Node.js.',
    ],
    stack: ['Spring Boot', 'JDBC', 'React', 'MongoDB', 'SQL', 'Postman', 'REST API'],
  },
];

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  score: string;
}

export const EDUCATION: EducationItem[] = [
  {
    degree: 'B.E. in Computer Science & Engineering',
    institution: "KIT's College of Engineering (Autonomous), Kolhapur",
    period: 'Aug 2021 – Jun 2025',
    score: 'CGPA 7.43 / 10',
  },
  {
    degree: 'Higher Secondary Certificate (HSC)',
    institution: 'Progress Junior College, Pandharpur',
    period: 'Mar 2020 – Mar 2021',
    score: '89.0%',
  },
  {
    degree: 'Secondary School Certificate (SSC)',
    institution: 'Adarsh Vidyaniketan & Jr. College, Minche',
    period: 'May 2018 – Mar 2019',
    score: '82.6%',
  },
];

export type ProjectCategory = 'ALL' | 'AI_ML' | 'MICROSERVICES' | 'FULLSTACK';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  period: string;
  category: Exclude<ProjectCategory, 'ALL'>;
  featured?: boolean;
  metricBadge: string;
  description: string;
  architecture?: string[];
  highlights: string[];
  stack: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'tour-microservices',
    index: '01',
    title: 'Government Tourism of India',
    subtitle: 'Distributed Spring Cloud Microservices Platform',
    period: 'Feb 2026 – May 2026',
    category: 'MICROSERVICES',
    featured: true,
    metricBadge: '9+ Spring Services',
    description:
      'High-availability national tourism platform engineered with Spring Cloud service discovery, centralized configuration, API gateway routing, and interactive React portals for reporting, analytics, notifications, and compliance.',
    architecture: [
      'GatewayAPI',
      'EurekaServer',
      'ConfigServer',
      'UserService',
      'TouristService',
      'SiteService',
      'ProgramService',
      'EventBookingService',
      'ComplianceService',
      'NotificationService',
      'ReportingService',
    ],
    highlights: [
      'Decomposed domain boundaries into independent Spring Boot services registered via EurekaServer and fronted by GatewayAPI.',
      'Centralized environment config in ConfigServer and validated end-to-end flows with a complete Postman suite.',
      'Built responsive React portals delivering analytics dashboards, live notifications, and operational alerts.',
    ],
    stack: ['Java', 'Spring Boot', 'Spring Cloud', 'Eureka', 'API Gateway', 'React', 'SQL', 'Microservices'],
    githubUrl: 'https://github.com/OmkarChoramale/TourApp-Microservices',
  },
  {
    id: 'market-pro-ai',
    index: '02',
    title: 'Market Pro & Quant AI Engine',
    subtitle: 'Walk-Forward Multi-Model Financial Forecasting',
    period: '2026',
    category: 'AI_ML',
    featured: true,
    metricBadge: '75.0% Morning · 83.5% Gaps',
    description:
      'End-to-end quantitative ML suite trained on 900k+ real 1-minute Nifty 50 candles fused with US overnight equities, macro volatility, and early Asian open gaps — zero-leakage walk-forward validated across 1,406 out-of-sample days.',
    highlights: [
      'Built 3-model ensemble (XGBoost + LightGBM + Regularized Linear) achieving 75.0% overall morning accuracy vs 61.5% baseline and 83.5% on real gaps.',
      'Engineered vectorized feature pipelines cutting live refresh latency from 87s to ~10–15s and cold cache load from 483s to 1.03s.',
      'Integrated TradingView Lightweight Charts with multi-timeframe forecasts, option flow overlays, and automated risk levels.',
    ],
    stack: ['Python', 'XGBoost', 'LightGBM', 'CatBoost', 'Scikit-learn', 'Pandas', 'Streamlit', 'TradingView'],
  },
  {
    id: 'leafguard-vision',
    index: '03',
    title: 'LeafGuard Vision',
    subtitle: 'Plant Disease Detection via CNN & OpenCV',
    period: 'Jan 2025 – May 2025',
    category: 'AI_ML',
    featured: true,
    metricBadge: '95% Accuracy',
    description:
      'Computer vision diagnostic system that preprocesses, segments, and classifies crop leaf diseases using convolutional neural networks, OpenCV pipelines, and transfer learning for limited agricultural datasets.',
    highlights: [
      'Applied OpenCV preprocessing, segmentation, and aggressive augmentation to isolate diseased tissue reliably.',
      'Achieved 95% classification accuracy across multi-class leaf pathology datasets using transfer learning.',
      'Paired Python ML inference with clean visual analysis in Matplotlib, NumPy, and Pandas.',
    ],
    stack: ['Python', 'TensorFlow', 'CNN', 'OpenCV', 'Transfer Learning', 'NumPy', 'Pandas', 'Matplotlib'],
  },
  {
    id: 'ai-worker',
    index: '04',
    title: 'AI-Worker Studio',
    subtitle: 'Gemini-Powered Interactive AI Productivity Tool',
    period: '2026',
    category: 'AI_ML',
    featured: true,
    metricBadge: 'Gemini API',
    description:
      'Full-featured TypeScript & React AI workspace integrating the Google Gemini API for structured task automation, prompt execution, and rapid prototyping deployed cleanly to Netlify.',
    highlights: [
      'Engineered modular TypeScript service layer wrapping Gemini API calls with clean state management.',
      'Crafted responsive Tailwind UI optimized for rapid multi-step AI workflow iteration.',
      'Configured automated production build and edge deployment pipeline.',
    ],
    stack: ['TypeScript', 'React', 'Gemini API', 'Tailwind CSS', 'Vite', 'Netlify'],
    githubUrl: 'https://github.com/OmkarChoramale/Ai-Worker',
  },
  {
    id: 'cvstudio',
    index: '05',
    title: 'CVStudio — AI Resume Builder',
    subtitle: '50+ Templates · Customizable Cover Letters',
    period: '2023 – Nov 2025',
    category: 'FULLSTACK',
    metricBadge: '50% Faster Creation',
    description:
      'High-speed customizable resume and cover letter studio with 50+ professional layouts, intelligent auto-formatting, and modern TypeScript architecture.',
    highlights: [
      'Engineered reusable layout engine powering 50+ customizable professional templates.',
      'Reduced average resume creation time by 50% through intuitive UX and live auto-formatting.',
      'Evolved into a modern TypeScript + Gemini-ready Cover Letter & Resume suite.',
    ],
    stack: ['TypeScript', 'React', 'MongoDB', 'Gemini API', 'HTML5', 'CSS3'],
    githubUrl: 'https://github.com/OmkarChoramale/Resume-Cover-Letter-Builder',
  },
  {
    id: 'clickon',
    index: '06',
    title: 'ClickOn — E-Commerce Platform',
    subtitle: 'JWT-Secured Spring Boot & React Storefront',
    period: 'Jul 2024 – Dec 2024',
    category: 'FULLSTACK',
    metricBadge: 'JWT Auth + REST',
    description:
      'End-to-end e-commerce application covering catalog browsing, secure JWT authentication, persistent shopping cart, and order management workflows.',
    highlights: [
      'Implemented Spring Boot REST APIs backed by MySQL with clean transactional modeling.',
      'Secured user sessions and protected routes via stateless JWT authentication.',
      'Built responsive React.js storefront tightly integrated with backend APIs.',
    ],
    stack: ['Spring Boot', 'React.js', 'MySQL', 'JWT', 'REST API', 'JavaScript'],
  },
  {
    id: 'fundcare',
    index: '07',
    title: 'FundCare — Banking App',
    subtitle: 'Core Banking Transactions & Consistency',
    period: 'Aug 2023 – Dec 2023',
    category: 'FULLSTACK',
    metricBadge: '+25% Efficiency',
    description:
      'Secure banking platform supporting account creation, fund transfers, and complete transaction histories with structured SQL query management and transactional integrity.',
    highlights: [
      'Achieved 25% operational efficiency gain through structured query optimization.',
      'Enforced strict data validation, error handling, and consistent transactional operations.',
      'Deployed accessible live web interface on Vercel.',
    ],
    stack: ['Java', 'JDBC', 'Spring Boot', 'MySQL', 'JavaScript', 'CSS'],
    githubUrl: 'https://github.com/OmkarChoramale/FundCare',
    liveUrl: 'https://fund-care.vercel.app',
  },
  {
    id: 'employee-mgmt',
    index: '08',
    title: 'Employee Management System',
    subtitle: 'Enterprise HR, Attendance & Payroll Portal',
    period: 'Sep 2024 – Dec 2024',
    category: 'FULLSTACK',
    metricBadge: '-90% Manual Errors',
    description:
      'Comprehensive HR operations platform handling employee records, attendance tracking, payroll calculations, and performance reporting.',
    highlights: [
      'Improved HR workflow efficiency by 40% via unified dashboards and automated tracking.',
      'Reduced manual calculation and entry errors by 90% with strict backend validations.',
    ],
    stack: ['Java', 'Spring Boot', 'React', 'MySQL'],
    githubUrl: 'https://github.com/OmkarChoramale/EmployeeManagement',
  },
];

export type CertCategory = 'ALL' | 'FLAGSHIP_AI' | 'CLOUD_ML' | 'ENGINEERING';

export interface CertItem {
  id: string;
  name: string;
  issuer: string;
  category: Exclude<CertCategory, 'ALL'>;
  featured?: boolean;
  date?: string;
  description: string;
}

export const CERTIFICATIONS: CertItem[] = [
  // Featured Frontier AI Programs requested by Omkar
  {
    id: 'ms-frontier-ai',
    name: 'Frontier AI Program',
    issuer: 'Microsoft',
    category: 'FLAGSHIP_AI',
    featured: true,
    date: 'Completed',
    description:
      'Intensive Microsoft program focused on frontier foundation models, enterprise AI architecture, safety, and real-world agentic system patterns.',
  },
  {
    id: 'codex-api',
    name: 'Codex API Program',
    issuer: 'OpenAI / Codex',
    category: 'FLAGSHIP_AI',
    featured: true,
    date: 'Completed',
    description:
      'Hands-on program mastering programmatic code generation, agentic developer tooling, API orchestration, and automated engineering workflows.',
  },
  {
    id: 'gemini-builder',
    name: 'Gemini AI Builder & Deployment Program',
    issuer: 'Google',
    category: 'FLAGSHIP_AI',
    featured: true,
    date: 'Completed',
    description:
      'End-to-end Google program covering Gemini multimodal application architecture, prompt/function orchestration, evaluation, and production deployment.',
  },

  // Cloud, AI & ML Certifications
  {
    id: 'gh-300',
    name: 'Microsoft Certified: GitHub Copilot (GH-300)',
    issuer: 'Microsoft',
    category: 'CLOUD_ML',
    featured: true,
    description: 'Official Microsoft certification validating AI-assisted software engineering, prompt design, and responsible GitHub Copilot workflows.',
  },
  {
    id: 'gcp-agentic',
    name: 'Agentic AI on Google Cloud',
    issuer: 'Google Cloud',
    category: 'CLOUD_ML',
    featured: true,
    description: 'Designing, orchestrating, and deploying autonomous multi-step AI agents using Google Cloud AI infrastructure.',
  },
  {
    id: 'qualcomm-ai',
    name: 'AI Upskilling Certificate',
    issuer: 'Qualcomm',
    category: 'CLOUD_ML',
    description: 'Core applied AI fundamentals, model inference efficiency, and modern intelligent systems engineering.',
  },
  {
    id: 'aws-ml',
    name: 'Introduction to Machine Learning',
    issuer: 'AWS Training & Certification',
    category: 'CLOUD_ML',
    date: 'Jun 2024',
    description: "Completed AWS 'Art of the Possible' machine learning foundations and cloud deployment paradigms.",
  },
  {
    id: 'prompt-eng',
    name: 'Intro to Prompt Engineering for Generative AI',
    issuer: 'LinkedIn Learning',
    category: 'CLOUD_ML',
    date: 'Jun 2024',
    description: 'Structured prompting, NLP conditioning, evaluation techniques, and Generative AI design.',
  },
  {
    id: 'ai-ads',
    name: 'AI-Powered Performance Ads',
    issuer: 'Google',
    category: 'CLOUD_ML',
    date: '2024–2025',
    description: 'Google certification covering machine-learning driven targeting, bidding optimization, and campaign automation.',
  },
  {
    id: 'data-science',
    name: 'Introduction to Data Science',
    issuer: 'Simplilearn SkillUp',
    category: 'CLOUD_ML',
    date: 'Jun 2024',
    description: 'Foundations of data wrangling, statistical modeling, exploratory analysis, and predictive workflows.',
  },

  // Engineering, Cloud, Security & Analytics
  {
    id: 'infosys-java',
    name: 'Java Programming Fundamentals',
    issuer: 'Infosys',
    category: 'ENGINEERING',
    date: 'Jul 2024',
    description: 'Object-oriented programming, collections, exception handling, and enterprise Java foundations.',
  },
  {
    id: 'gh-actions',
    name: 'Practical GitHub Actions',
    issuer: 'LinkedIn Learning',
    category: 'ENGINEERING',
    date: 'Jun 2024',
    description: 'CI/CD automation, workflow triggers, testing pipelines, and continuous delivery on GitHub.',
  },
  {
    id: 'cisco-python',
    name: 'Python Essentials',
    issuer: 'Cisco Networking Academy',
    category: 'ENGINEERING',
    description: 'Basic-to-advanced Python engineering covering algorithms, data structures, and scripting.',
  },
  {
    id: 'cisco-net',
    name: 'Networking Essentials & Basics',
    issuer: 'Cisco Networking Academy',
    category: 'ENGINEERING',
    date: 'Jun 2024',
    description: 'TCP/IP, routing protocols, network architecture, and secure enterprise communication basics.',
  },
  {
    id: 'cybersec',
    name: 'The Cybersecurity Threat Landscape',
    issuer: 'LinkedIn Learning',
    category: 'ENGINEERING',
    description: 'Modern threat modeling, vulnerability management, and defensive engineering practices.',
  },
  {
    id: 'google-analytics',
    name: 'Google Analytics Certification',
    issuer: 'Google',
    category: 'ENGINEERING',
    date: '2024–2025',
    description: 'Measurement strategy, user behavior attribution, funnel tracking, and data-driven product decisions.',
  },
  {
    id: 'alteryx',
    name: 'Alteryx Designer Core Data Preparation',
    issuer: 'Alteryx',
    category: 'ENGINEERING',
    description: 'Micro-credential demonstrating core competency in automated data cleaning and ETL workflows.',
  },
  {
    id: 'uipath',
    name: 'Automation Implementation Methodology',
    issuer: 'UiPath',
    category: 'ENGINEERING',
    description: 'Diploma in RPA implementation deep-dive covering process discovery and enterprise automation.',
  },
  {
    id: 'jpmorgan',
    name: 'Investment Banking Job Simulation',
    issuer: 'J.P. Morgan & Forage',
    category: 'ENGINEERING',
    description: 'Completed practical simulations in M&A target screening, financial modeling, and investment recommendations.',
  },
];

export interface SkillDomain {
  id: string;
  code: string;
  title: string;
  description: string;
  items: string[];
}

export const SKILL_DOMAINS: SkillDomain[] = [
  {
    id: 'ai',
    code: '01 / INTELLIGENCE',
    title: 'AI, LLMs & Computer Vision',
    description: 'From custom CNNs and gradient-boosted ensembles to production agentic LLM apps.',
    items: ['LLMs & Prompt Engineering', 'Agentic AI Workflows', 'Gemini API', 'OpenAI Codex API', 'TensorFlow', 'OpenCV', 'XGBoost / LightGBM', 'Scikit-learn', 'Pandas & NumPy', 'Transfer Learning'],
  },
  {
    id: 'backend',
    code: '02 / SYSTEMS',
    title: 'Backend & Microservices',
    description: 'Clean, distributed, SOLID-compliant APIs built for throughput and resilience.',
    items: ['Java', 'Spring Boot', 'Spring Cloud', 'Eureka & API Gateway', 'Python', 'RESTful APIs', 'JWT Security', 'JDBC', 'System Design', 'SOLID Principles'],
  },
  {
    id: 'frontend',
    code: '03 / INTERFACES',
    title: 'Frontend & Creative Tech',
    description: 'Responsive, high-craft web interfaces with 3D WebGL storytelling and motion.',
    items: ['React.js', 'TypeScript', 'JavaScript', 'Three.js / WebGL', 'Tailwind CSS', 'Framer Motion', 'HTML5 & CSS3', 'Bootstrap', 'Figma', 'Blender'],
  },
  {
    id: 'cloud',
    code: '04 / INFRA & DATA',
    title: 'Cloud, DevOps & Databases',
    description: 'Polyglot storage, automated CI/CD, containerization, and executive analytics.',
    items: ['AWS', 'Docker', 'Google Cloud', 'GitHub Actions', 'PostgreSQL', 'MySQL', 'MongoDB', 'Firebase', 'Power BI', 'Tableau'],
  },
];

export const MARQUEE_ITEMS = [
  'MICROSOFT FRONTIER AI',
  'OPENAI CODEX API',
  'GEMINI AI BUILDER',
  'GITHUB COPILOT GH-300',
  'GOOGLE CLOUD AGENTIC AI',
  'SPRING CLOUD MICROSERVICES',
  'TENSORFLOW & OPENCV',
  'XGBOOST · LIGHTGBM',
  'REACT · TYPESCRIPT · THREE.JS',
  'AWS · DOCKER · CI/CD',
];

export const CHAPTERS = [
  { id: 'hero', code: '01', label: 'CORE' },
  { id: 'about', code: '02', label: 'MIND' },
  { id: 'experience', code: '03', label: 'CRAFT' },
  { id: 'projects', code: '04', label: 'SYSTEMS' },
  { id: 'skills', code: '05', label: 'STACK' },
  { id: 'certifications', code: '06', label: 'VAULT' },
  { id: 'contact', code: '07', label: 'SIGNAL' },
];
