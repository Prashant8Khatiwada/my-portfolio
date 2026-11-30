// CV content per target role, transcribed from public/CV/*.pdf.
// Layout lives in CVPdfDocument; edit wording here.

const header = {
  name: "Prashant Khatiwada",
  contact: ["Kathmandu, Nepal", "+977 9762713987", "prashantkhatiwada554@gmail.com"],
  links: [
    { label: "linkedin.com/in/khatiwadaprashant", url: "https://linkedin.com/in/khatiwadaprashant" },
    { label: "github.com/Prashant8Khatiwada", url: "https://github.com/Prashant8Khatiwada" },
    { label: "khatiwadaprashant.com.np", url: "https://khatiwadaprashant.com.np" },
  ],
};

const fullstackProfile =
  "Full-stack developer specializing in multi-tenant SaaS and real-time systems, with almost 4 years designing and shipping production backend and frontend architecture. Independently architected Fotosfolio's media processing pipeline and NexusHQ's real-time infrastructure at Blueneon Tech, and delivered secure banking workflows for Kumari Bank and ADBL. Comfortable owning a system end-to-end, from database design through deployment.";

const blueneonFrontendBullets = [
  "Architected and built high-performance frontend for Fotosfolio, a multi-tenant SaaS photography platform, handling large media libraries with lazy loading, infinite scroll, and blur-up image previews for fast perceived performance.",
  "Designed scalable UI patterns for managing large datasets and media-heavy workflows, ensuring smooth interaction even under high load.",
  "Developed advanced file upload UX with chunked uploads, retry handling, and progress feedback for large media files.",
  "Built responsive dashboards and user interfaces for Sawari Expert, including real-time tracking visualization using Google Maps integration.",
  "Designed and implemented real-time UI systems for NexusHQ, including group chat interfaces with presence indicators and seamless multi-user interaction handling.",
  "Developed frontend for Creatopedia, including creator dashboards, analytics visualization (engagement, unlocks, traffic), and dynamic content publishing interfaces with subdomain-based routing.",
];

const blueneonFullstackBullets = [
  "Architected and built Fotosfolio, a multi-tenant SaaS photography platform, end-to-end — designed microservices for a zip-download module, video processing, and an image pipeline that converts uploads to WebP with compression and generates friendly URLs.",
  "Built chunked upload handling with retry logic for large media files, and a fast-loading frontend for large libraries using lazy loading, infinite scroll, and blur-up image previews.",
  "Built Sawari Expert, a fleet management platform, owning the backend: CRUD services, a notification system, and bulk CSV import for vehicle data — plus real-time driver tracking and route calculation via the Google Maps API.",
  "Independently conceived and built NexusHQ — a PMS/CRM/HRMS platform with real-time group chat — to run Blueneon Tech's internal operations. Used Redis for both pub/sub message delivery and presence/session sync, and handled concurrency for multiple simultaneous users in group chats.",
  "Built Creatopedia, a SaaS platform for AI prompt creators, end-to-end (excluding the landing page) — including an Instagram integration that extracts reel thumbnails and metadata to auto-generate prompt posts, an analytics system tracking prompt copies, email-gated unlocks, premium unlocks, and site traffic, a templated ad system for creators to run sponsored content, and creator onboarding with dedicated subdomains for publishing prompts and earning ad revenue.",
];

const peaceNepalBullets = [
  "Built secure KYC onboarding forms for Kumari Bank and ADBL, now live in production and handling real customer data, with Yup/Zod validation layers enforcing data integrity and input security.",
  "Led development of a real-time location tracking application (CIVI), integrating Leaflet-based mapping with a Firebase real-time database for live location sync across users.",
];

const lancemeupJuniorBullets = (verb) => [
  `${verb} WealthPandit, a data-heavy CRUD financial trading dashboard, using React Query to manage complex, frequently-updating datasets.`,
  "Improved frontend performance and optimized backend database queries; integrated Google Calendar sync for scheduling workflows.",
];

const internBullets = [
  "Built responsive landing pages and UI components for WealthPandit.",
  "Contributed performance fixes to an online movie ticket booking system.",
];

const projects = [
  {
    title: "Pedant Technology — University Management System (Freelance)",
    bullets: [
      "Built a university management platform modeling hierarchical organizational structure — offices, position-based RBAC and permissions, academic programs, term planning, courses, classes, subclasses, and evaluation workflows — for an external freelance client.",
    ],
    url: "pedant.co.in",
    stack: "Next.js, React, TypeScript, Tailwind CSS, Zustand, React Query, Zod, shadcn/ui",
  },
  {
    title: "BenchUp — Career Platform for Skilled Trades",
    bullets: [
      "Built the frontend of a career platform for skilled-trades workers and veterans — 61 routes covering resume building with DOCX/PDF export, AI voice/video mock interviews, job search, and offer evaluation.",
    ],
    url: "benchup.ai",
    stack: "Next.js, React, TypeScript, Tailwind CSS, TanStack Query, Zustand, Zod, Daily.co, AWS Amplify",
  },
  {
    title: "Gorkha Kagaj — Bilingual News Portal",
    bullets: [
      "Built and self-hosted a full-stack Nepali/English news portal with a newsroom CMS, drag-and-drop homepage, reels, and one-click publishing to Facebook and Instagram via the Meta Graph API.",
    ],
    url: "gorkhakagaj.com/np",
    stack: "Next.js, TypeScript, PostgreSQL, Prisma, NextAuth, TipTap, Backblaze B2 (S3), Nginx, PM2",
  },
  {
    title: "RunMyCrewLive — Visual Workflow Builder",
    bullets: [
      "Built a node-based workflow builder with live expression bindings and a real-time execution inspector; implemented a Claude-powered AI chat panel for configuring automated agents.",
    ],
    url: "runmycrew.com",
    stack: "React, Next.js, TypeScript, React Flow, TanStack Query, Zustand",
  },
  {
    title: "GIS Election Campaign Platform — Khandbari Municipality",
    bullets: [
      "Built the reporting module (field-data dashboards, summary exports, and vote projection calculations) and an enumerator route-assignment module using the Kish grid sampling method, for a GIS-enabled election campaign platform used by a mayoral campaign in Khandbari Municipality.",
    ],
    stack: "GIS, Statistical Sampling (Kish Grid)",
  },
];

const education = [
  { title: "BSc. CSIT (Computer Science & Information Technology), Tribhuvan University", note: "Expected 2026" },
  { text: "+2 Science with Computer Science, Reliance International Academy (2020–2021)" },
];

const fullstackSkills = [
  { label: "Frontend", text: "React.js, Next.js, TypeScript, Tailwind CSS, ShadCN, Redux, Zustand, React Query, performance optimization (lazy loading, infinite scroll, blur-up image previews)" },
  { label: "Backend & Systems", text: "Node.js, NestJS, REST API design, PostgreSQL, MongoDB, MySQL, Prisma ORM, Redis (pub/sub, presence), multi-tenant architecture, RBAC/permission systems" },
  { label: "Data & Processing", text: "Async job processing, media pipelines (image/video compression, WebP conversion), bulk data ingestion (CSV), notification systems" },
  { label: "Cloud & DevOps", text: "AWS, Docker, CI/CD, Git/GitHub, Vercel, Netlify" },
  { label: "Practices", text: "secure form validation (Yup, Zod), end-to-end feature ownership from architecture to deployment" },
];

const languages = ["English (Fluent)", "Nepali (Native)", "Hindi (Proficient)"];

const fullstackTail = (blueneon) => [
  blueneon,
  { role: "Mid-Level Frontend Developer", company: "Peace Nepal", dates: "Jan 2024 – Nov 2024", bullets: peaceNepalBullets },
  { role: "Junior Frontend Developer", company: "Lancemeup", dates: "Mar 2023 – Nov 2023", bullets: lancemeupJuniorBullets("Built") },
  { role: "Frontend Intern", company: "Lancemeup", dates: "Nov 2022 – Feb 2023", bullets: internBullets },
];

export const CV_PRESETS = {
  frontend: {
    label: "Frontend",
    fileName: "Prashant_Khatiwada_Frontend.pdf",
    ...header,
    title: "Frontend Developer — SaaS Systems & Real-Time Platforms",
    profile:
      "Frontend developer specializing in building high-performance, scalable web applications with a strong focus on user experience and real-time interfaces. Almost 4 years of experience designing and delivering production-grade UIs using React and Next.js. Proven track record of optimizing large-scale data-heavy applications, implementing real-time interactions, and delivering responsive, user-centric systems across SaaS platforms and fintech products.",
    experience: [
      { role: "Mid – Senior Frontend Developer", company: "Blueneon Tech", dates: "Jan 2025 – Present", bullets: blueneonFrontendBullets },
      { role: "Mid-Level Frontend Developer", company: "Peace Nepal", dates: "Jan 2024 – Dec 2024", bullets: peaceNepalBullets },
      { role: "Junior Frontend Developer", company: "Lancemeup", dates: "Mar 2023 – Nov 2023", bullets: lancemeupJuniorBullets("Developed") },
      { role: "Frontend Intern", company: "Lancemeup", dates: "Dec 2022 – Mar 2023", bullets: internBullets },
    ],
    projects,
    education,
    skills: [
      { label: "Frontend", text: "React.js, Next.js, TypeScript, Tailwind CSS, ShadCN UI, Zustand, Redux, TanStack React Query" },
      { label: "UI & Performance", text: "Lazy loading, infinite scroll, image optimization, rendering optimization, large dataset handling, real-time UI design" },
      { label: "State & Data Management", text: "React Query, Zustand, complex state synchronization, API integration, caching strategies" },
      { label: "Forms & Validation", text: "Zod, Yup, secure form handling, UX-focused validation patterns" },
      { label: "Tools & Platforms", text: "Git, GitHub, Vercel, Netlify" },
    ],
    languages,
  },
  midFullstack: {
    label: "Mid-level Fullstack",
    fileName: "Prashant_Khatiwada_Midlevel_Fullstack.pdf",
    ...header,
    title: "Full-Stack Developer — SaaS Systems & Real-Time Platforms",
    profile: fullstackProfile,
    experience: fullstackTail({ role: "Mid-Level Fullstack Engineer", company: "Blueneon Tech", dates: "Nov 2024 – Jul 2026", bullets: blueneonFullstackBullets }),
    projects,
    education,
    skills: fullstackSkills,
    languages,
  },
  seniorFullstack: {
    label: "Senior Fullstack",
    fileName: "Prashant_Khatiwada_Fullstack.pdf",
    ...header,
    title: "Full-Stack Developer — SaaS Systems & Real-Time Platforms",
    profile: fullstackProfile,
    experience: fullstackTail({ role: "Fullstack Engineer", company: "Blueneon Tech", dates: "Nov 2024 – Jul 2026", bullets: blueneonFrontendBullets }),
    projects,
    education,
    skills: fullstackSkills,
    languages,
  },
};
