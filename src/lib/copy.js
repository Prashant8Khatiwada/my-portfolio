/**
 * Public wording. The database still holds older text written for a CV, so it is matched on its
 * opening words and replaced here. Text edited in the admin no longer matches and shows as written.
 */
const REWRITTEN = {
  // Profile
  "Frontend Developer|profile": "Senior Software Engineer",
  "I have a strong curiosity and creative mindset that drives me to find innovative solutions. ":
    "Full stack and frontend developer. I build the whole product in React, Next.js and Node.js, from the database schema to the last pixel that moves.",
  "I have a strong curiosity and creative mindset that drives me to find innovative solutions and ":
    "I started in December 2022 as an intern building landing pages. Since then I’ve shipped KYC forms for Kumari Bank and ADBL, a newspaper in two languages with its own newsroom, and the cloud platforms I work on now as a senior engineer at Blueneontech.",
  "I am deeply committed to keeping up":
    "I like owning all of it: the schema, the API, the screen, and the small movement that tells you your click worked.",

  // Services
  "Building fast, scalable, and secure":
    "I take a product from an empty repo to a live domain. One person across the interface, the API and the database means nothing gets lost in between.",
  "Creating intuitive and visually appealing":
    "I sketch the flow first, cut the steps nobody needs, then design and build the screens myself. What you approve is what ships.",
  "Ensuring your website looks and functions":
    "Most people will meet your site on a phone, so that’s where I start. Wider screens get more room, never a different product.",
  "Optimizing web applications for speed":
    "Slow pages lose people. I find what’s heavy, take it out, and show you the numbers before and after.",
  "Implementing SEO best practices":
    "Good content still needs a page Google can read. I fix the technical side so your words get a fair chance.",
  "Providing expert advice on technology":
    "Bring me the decision you’re stuck on. I’ll read your code or your plan, tell you what I’d do, and tell you why.",

  // Jobs
  "Architect and develop Fotosfolio":
    "I design and build Fotosfolio, a cloud platform for photographers; Sawari Expert, for managing vehicles with live tracking; and NexusHQ, a multi-tenant platform with automated workflows.",
  "Developed secure KYC forms":
    "Built the KYC forms for Kumari Bank and ADBL. Led the CIVI app, with Leaflet maps and a Firebase database that updates in real time.",
  "Developed WealthPandit":
    "Built WealthPandit, a trading dashboard with a lot of data to edit, and synced it with Google Calendar. Sped up the frontend and the queries behind it.",
  "Built responsive landing pages":
    "Landing pages and screens for WealthPandit, and performance fixes on an online movie ticket booking system.",
};

export function reword(text) {
  if (!text) return text;
  const key = Object.keys(REWRITTEN).find((start) => text.startsWith(start));
  return key ? REWRITTEN[key] : text;
}

export const rewordTitle = (title) => REWRITTEN[`${title}|profile`] || title;

// Offered on the site but not in the database; a row with the same title there takes over.
const BACKEND = {
  id: "backend-development",
  title: "Backend Development",
  description:
    "The part nobody sees and everybody notices when it breaks. I design the schema, write the API, and run the jobs and live updates behind it.",
};
export function withBackend(services) {
  if (!services?.length || services.some((s) => s.title === BACKEND.title)) return services;
  return [services[0], BACKEND, ...services.slice(1)];
}

/** What each service comes with, by its title. */
export const SERVICE_INCLUDES = {
  "backend development": ["REST APIs in NestJS and Node", "PostgreSQL and Prisma, with migrations", "Queues, caching and live sockets"],
  "web development": ["React and Next.js front ends", "Full stack, in one codebase", "Sign-in, roles and admin panels"],
  "ui/ux design": ["User flows and wireframes", "Component libraries your team can reuse", "Prototypes you can click"],
  "mobile first": ["Layouts from 320px to ultrawide", "Buttons and menus sized for thumbs", "Forms that are quick on a phone"],
  "performance optimization": ["Bundle, image and font audits", "Query and caching fixes", "Core Web Vitals, before and after"],
  "seo services": ["Server-rendered pages", "Sitemaps, metadata and structured data", "Proper previews when links are shared"],
  "technical consultation": ["Stack and architecture advice", "Database schema review", "Code audits with a ranked fix list"],
};

// Taken off the public site at the owner's request; the rows are still in the database.
const HIDDEN_PROJECTS = ["zipit", "creatopedia"];
export const isShown = (project) => !HIDDEN_PROJECTS.includes(project.title.trim().toLowerCase());

// The projects with their own scene, in order: the line that crosses behind the screen, and three facts.
const FEATURES = {
  fotosfolio: {
    tagline: "For photographers.",
    facts: ["Multi-tenant, so every studio has its own space", "Dashboards, roles and user management", "One set of APIs behind web and mobile"],
  },
  "gorkha kagaj": {
    tagline: "News, twice over.",
    facts: ["A newsroom CMS with a drag-and-drop front page", "24 pages and 26 API routes on PostgreSQL", "Zero-downtime deploys on its own server"],
  },
  "sawari expert": {
    tagline: "Everything cars.",
    facts: ["Search by brand, model and type", "Side-by-side car comparison", "Live maps and routes with Google Maps"],
  },
};

/** Splits projects into the featured ones, in the order above, and the rest. */
export function splitFeatured(projects) {
  const key = (p) => p.title.trim().toLowerCase();
  return [
    Object.keys(FEATURES).map((title) => projects.find((p) => key(p) === title)).filter(Boolean),
    projects.filter((p) => !FEATURES[key(p)]),
  ];
}

export const featureCopy = (project) => FEATURES[project.title.trim().toLowerCase()];

// One line per project for the showcase. The full description opens in the project sheet.
const PROJECT_LINES = {
  benchup:
    "People in the skilled trades practise interviews out loud with an AI, then leave with a resume they can send.",
  "gorkha kagaj":
    "A newspaper in two languages, with its own newsroom. Editors write, lay out the front page and post to Facebook and Instagram from one place.",
  "project management system":
    "Projects, CRM and HR in one workspace, so a team doesn’t pay for three. Boards, chat, docs and whiteboards update live.",
  runmycrew: "Draw a workflow, plug in AI agents, and watch every run step by step.",
  "unicore pedant": "Student records, grading and faculty schedules in one academic portal.",
  fotosfolio: "Photographers store their shoots, share galleries with clients and manage bookings in one place.",
  "sawari expert":
    "One place to find your next car: search, compare two side by side, and read the news and reviews.",
  blueneon:
    "The company site for Blueneon, the software team behind FotosFolio and Sawari Expert. It walks a client from the first idea to the products already shipped.",
  "abroad institute": "A course finder for students heading abroad, with application tracking.",
  "kumari bank": "Secure registration forms and transaction reports for Kumari Bank’s website.",
  "e-nimto": "Digital invitations for events and celebrations.",
  "pacific regional bank": "Online account opening and transactions for a regional bank.",
  "wealth pandit": "A dashboard for wealth management and investment planning.",
  "youtube clone": "YouTube rebuilt in React, with playback, search and channel pages.",
};

export const points = (project) => (project.description || "").split("\n").filter(Boolean);

export const projectLine = (project) =>
  PROJECT_LINES[project.title.trim().toLowerCase()] || points(project)[0] || "";

// The About section's two big lines. Stored in about_title / about_subtitle, which used to hold
// a plain "About Me" heading; those old values fall back to the lines the design was made with.
const LEGACY_ABOUT = ["about me", "get to know me"];
const ABOUT_LINES = ["Intern in 2022.", "Senior by 2025."];
export function aboutHeadline(profile) {
  const pick = (v, i) => (v && !LEGACY_ABOUT.includes(v.trim().toLowerCase()) ? v.trim() : ABOUT_LINES[i]);
  return [pick(profile?.about_title, 0), pick(profile?.about_subtitle, 1)];
}
