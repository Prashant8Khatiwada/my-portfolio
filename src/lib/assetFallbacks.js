import runmycrewImg from "../assets/portfolio/runmycrew.webp";
import taskmeshImg from "../assets/portfolio/taskmesh.webp";
import fotosfolioImg from "../assets/portfolio/fotosfolio.webp";
import sawariImg from "../assets/portfolio/sawari.webp";
import kumariImg from "../assets/portfolio/kumari.webp";
import abroadImg from "../assets/portfolio/abroadInstitute.webp";
import creatopediaImg from "../assets/portfolio/creatopedia.webp";
import zipitImg from "../assets/portfolio/zipit.webp";
import pacificImg from "../assets/portfolio/pacific.webp";
import wealthPanditImg from "../assets/portfolio/wealthPandit.webp";
import enimtoImg from "../assets/portfolio/enimto.webp";
import youtubeCloneImg from "../assets/portfolio/youtube_clone.webp";
import agricultureBankImg from "../assets/portfolio/agricultureBank.webp";
import tickticketingImg from "../assets/portfolio/tickticketing.webp";
import nmbImg from "../assets/portfolio/nmb.webp";
import movieImg from "../assets/portfolio/movie.webp";
import benchupImg from "../assets/portfolio/benchup.webp";
import blueneonImg from "../assets/portfolio/blueneon.webp";
import gorkhaKagajImg from "../assets/portfolio/gorkhaKagaj.webp";
import gorkhaKagajFull from "../assets/portfolio/gorkhaKagajFull.webp";
import fotosfolioFull from "../assets/portfolio/fotosfolioFull.webp";
import sawariFull from "../assets/portfolio/sawariFull.webp";

import nirgunImg from "../assets/testimonials/nirgun.webp";
import bibekImg from "../assets/testimonials/bibek.webp";
import ayushImg from "../assets/testimonials/ayush.webp";
import shuklaImg from "../assets/testimonials/shukla.webp";

const PROJECT_IMAGE_MAP = {
  runmycrew: runmycrewImg,
  taskmesh: taskmeshImg,
  "project management system": taskmeshImg,
  benchup: benchupImg,
  blueneon: blueneonImg,
  "gorkha kagaj": gorkhaKagajImg,
  gorkha: gorkhaKagajImg,
  fotosfolio: fotosfolioImg,
  "sawari expert": sawariImg,
  sawari: sawariImg,
  "kumari bank": kumariImg,
  kumari: kumariImg,
  "abroad institute": abroadImg,
  abroad: abroadImg,
  creatopedia: creatopediaImg,
  zipit: zipitImg,
  "pacific regional bank": pacificImg,
  pacific: pacificImg,
  "wealth pandit": wealthPanditImg,
  wealthpandit: wealthPanditImg,
  "e-nimto": enimtoImg,
  enimto: enimtoImg,
  "youtube clone": youtubeCloneImg,
  youtube: youtubeCloneImg,
  "agriculture development bank": agricultureBankImg,
  adbl: agricultureBankImg,
  tickticketing: tickticketingImg,
  "nmb bank": nmbImg,
  movie: movieImg,
  "movie ticket booking": movieImg,
};

const TESTIMONIAL_AVATAR_MAP = {
  "nirgun subedi": nirgunImg,
  nirgun: nirgunImg,
  "bibek timilsina": bibekImg,
  bibek: bibekImg,
  "aayush shrestha": ayushImg,
  ayush: ayushImg,
  "mritunjay sukla": shuklaImg,
  shukla: shuklaImg,
};

// Background and text colour per project, taken from each product's own branding.
const PROJECT_COLORS = {
  benchup: ["#F1E5D3", "#2A1B16"],
  "gorkha kagaj": ["#C8101A", "#FFFFFF"],
  "project management system": ["#1F4FD8", "#FFFFFF"],
  blueneon: ["#0B5CD6", "#FFFFFF"],
  runmycrew: ["#0D0E12", "#FFFFFF"],
  "unicore pedant": ["#0E5A47", "#FFFFFF"],
  fotosfolio: ["#6E1216", "#FFFFFF"],
  "sawari expert": ["#F79A1C", "#1B1206"],
  "abroad institute": ["#14304D", "#FFFFFF"],
  zipit: ["#27C767", "#06210F"],
  creatopedia: ["#E0448F", "#22030F"],
  "kumari bank": ["#0A6C8F", "#FFFFFF"],
  "e-nimto": ["#FF5E43", "#2A0802"],
  "pacific regional bank": ["#1414D2", "#FFFFFF"],
  "wealth pandit": ["#0A2472", "#FFFFFF"],
  "youtube clone": ["#E30613", "#FFFFFF"],
};

export function getProjectColors(title = "") {
  return PROJECT_COLORS[title.trim().toLowerCase()] || ["#171B2E", "#FFFFFF"];
}

/**
 * Resolves a project's image URL:
 * Returns the remote URL if valid, or falls back to the bundled asset matched by title.
 */
export function getProjectImage(title, remoteUrl) {
  if (remoteUrl && typeof remoteUrl === "string" && remoteUrl.trim().length > 0) {
    return remoteUrl;
  }
  if (!title) return null;
  const key = title.trim().toLowerCase();
  if (PROJECT_IMAGE_MAP[key]) return PROJECT_IMAGE_MAP[key];

  // Partial match search
  for (const [mapKey, img] of Object.entries(PROJECT_IMAGE_MAP)) {
    if (key.includes(mapKey) || mapKey.includes(key)) {
      return img;
    }
  }
  return null;
}

// The whole front page, top to bottom, so it can scroll along with this one.
const FULL_PAGES = { fotosfolio: fotosfolioFull, "gorkha kagaj": gorkhaKagajFull, "sawari expert": sawariFull };
export const getFullPage = (title = "") => FULL_PAGES[title.trim().toLowerCase()] || null;

/**
 * Resolves a testimonial's avatar URL:
 * Returns remote avatar URL or falls back to the bundled avatar matched by name.
 */
export function getTestimonialAvatar(name, remoteUrl) {
  if (remoteUrl && typeof remoteUrl === "string" && remoteUrl.trim().length > 0) {
    return remoteUrl;
  }
  if (!name) return null;
  const key = name.trim().toLowerCase();
  if (TESTIMONIAL_AVATAR_MAP[key]) return TESTIMONIAL_AVATAR_MAP[key];

  // Partial match search
  for (const [mapKey, img] of Object.entries(TESTIMONIAL_AVATAR_MAP)) {
    if (key.includes(mapKey) || mapKey.includes(key)) {
      return img;
    }
  }
  return null;
}
