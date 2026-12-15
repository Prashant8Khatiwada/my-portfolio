/**
 * Public wording. The database still holds older text written for a CV, so it is matched on its
 * opening words and replaced here. Text edited in the admin no longer matches and shows as written.
 */
const REWRITTEN = {
  // Profile
  "Frontend Developer|profile": "Senior Software Engineer",
  "I have a strong curiosity and creative mindset that drives me to find innovative solutions. ":
    "I build the whole product, from the database schema to the last pixel that moves.",
  "I have a strong curiosity and creative mindset that drives me to find innovative solutions and ":
    "I started in December 2022 as an intern building landing pages. Since then I’ve shipped KYC forms for Kumari Bank and ADBL, a newspaper in two languages with its own newsroom, and the cloud platforms I work on now as a senior engineer at Blueneontech.",
  "I am deeply committed to keeping up":
    "I like owning all of it: the schema, the API, the screen, and the small movement that tells you your click worked.",

  // Services
  "Building fast, scalable, and secure":
    "Full products in React, Next.js and Node: the interface, the API and the database behind it.",
  "Creating intuitive and visually appealing":
    "Interfaces planned around what people came to do, then built exactly as drawn.",
  "Ensuring your website looks and functions":
    "Layouts that start on a phone and grow from there, so nothing gets squeezed in later.",
  "Optimizing web applications for speed":
    "Less JavaScript, lighter images, quicker queries. I measure first, then cut.",
  "Implementing SEO best practices":
    "Pages a search engine can read: server rendering, clean markup, proper metadata and sitemaps.",
  "Providing expert advice on technology":
    "A second opinion on your stack, schema or codebase before you commit to it.",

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
  fotosfolio: "A cloud platform for photographers, with accounts and dashboards for every studio.",
  "sawari expert": "Vehicles tracked live on a map, with booking and support alongside.",
  "abroad institute": "A course finder for students heading abroad, with application tracking.",
  zipit: "An npm package that zips large files right in the browser.",
  creatopedia: "AI creators host and sell their prompt libraries, each on their own subdomain.",
  "kumari bank": "Secure registration forms and transaction reports for Kumari Bank’s website.",
  "e-nimto": "Digital invitations for events and celebrations.",
  "pacific regional bank": "Online account opening and transactions for a regional bank.",
  "wealth pandit": "A dashboard for wealth management and investment planning.",
  "youtube clone": "YouTube rebuilt in React, with playback, search and channel pages.",
};

export const points = (project) => (project.description || "").split("\n").filter(Boolean);

export const projectLine = (project) =>
  PROJECT_LINES[project.title.trim().toLowerCase()] || points(project)[0] || "";
