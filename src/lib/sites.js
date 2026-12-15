// Sites that allow other pages to embed them, checked December 2026. Gorkha Kagaj, Sawari Expert,
// Kumari Bank and E-nimto send X-Frame-Options, so browsers refuse to show them here; add a site to
// this list once its server stops sending that header.
const EMBEDS = {
  "benchup.ai": "https://benchup.ai/",
  "fotosfolio.com": "https://fotosfolio.com/",
  "abroadinst.com": "https://abroadinst.com/",
  "blueneontech.com.np": "https://blueneontech.com.np/",
};

export function host(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export const embedUrl = (project) => EMBEDS[host(project.live_url)] || null;
