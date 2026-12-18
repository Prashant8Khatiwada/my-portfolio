/**
 * Runs after the build. Writes the home page as finished HTML, so search engines, link previews and
 * AI crawlers that don't run JavaScript can read it, and so it shows before the JavaScript arrives.
 * Also writes the sitemap (with the portraits), a 404 page, and an unindexed page for /admin.
 */
const fs = require("fs");
const path = require("path");
const { addHook } = require("pirates");

process.env.NODE_ENV = process.env.BABEL_ENV = "production";
process.env.PUBLIC_URL = "";
require("dotenv").config({ quiet: true });

const SITE = "https://khatiwadaprashant.com.np";
const root = path.join(__dirname, "..");
const build = path.resolve(root, process.env.BUILD_PATH || "build");
const { files } = JSON.parse(fs.readFileSync(path.join(build, "asset-manifest.json"), "utf8"));

// Let Node load the app's source: JSX is compiled, images become their built addresses, CSS is skipped.
const babel = require("@babel/core");
addHook(
  (code, filename) =>
    babel.transformSync(code, {
      filename,
      babelrc: false,
      configFile: false,
      presets: [[require.resolve("babel-preset-react-app"), { runtime: "automatic" }]],
      plugins: [require.resolve("@babel/plugin-transform-modules-commonjs")],
    }).code,
  { exts: [".js", ".jsx"], matcher: (file) => file.startsWith(path.join(root, "src")) },
);
addHook(
  (_, filename) => {
    const { name, ext } = path.parse(filename);
    const built = Object.values(files).find((f) => new RegExp(`/${name}\\.[0-9a-f]+\\${ext}$`).test(f));
    if (!built) throw new Error(`${name}${ext} is not in the build`);
    return `module.exports = ${JSON.stringify(built)};`;
  },
  { exts: [".webp"], ignoreNodeModules: true },
);
addHook(() => "", { exts: [".css"], ignoreNodeModules: true });

async function readContent() {
  const { supabase } = require("../src/lib/supabase");
  const { isShown } = require("../src/lib/copy");
  const list = async (table) => {
    const { data, error } = await supabase.from(table).select("*").order("display_order", { ascending: true });
    if (error) throw new Error(`${table}: ${error.message}`);
    return data;
  };
  const profile = await supabase.from("profile").select("*").limit(1).single();
  if (profile.error) throw new Error(`profile: ${profile.error.message}`);
  const [projects, services, timeline, skills, testimonials] = await Promise.all(
    ["projects", "services", "timeline", "skills", "testimonials"].map(list),
  );
  return { profile: profile.data, projects: projects.filter(isShown), services, timeline, skills, testimonials };
}

function replace(html, from, to) {
  if (!html.includes(from)) throw new Error(`Not found in index.html: ${from}`);
  return html.replace(from, () => to);
}

async function main() {
  const shell = fs.readFileSync(path.join(build, "index.html"), "utf8");

  // Static hosts have no file for these addresses otherwise.
  const admin = shell
    .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex">')
    .replace(/<link rel="canonical"[^>]*>/, "");
  ["admin", "admin/login"].forEach((dir) => {
    fs.mkdirSync(path.join(build, dir), { recursive: true });
    fs.writeFileSync(path.join(build, dir, "index.html"), admin);
  });

  // Served with status 404 by netlify.toml for any address with no file.
  fs.writeFileSync(
    path.join(build, "404.html"),
    `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex">
  <title>Page not found | Prashant Khatiwada</title>
  <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png">
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #FFB11B; color: #111; font: 600 1.25rem/1.4 system-ui, sans-serif; text-align: center; }
    a { color: inherit; }
  </style>
</head>
<body>
  <main>
    <h1>Page not found</h1>
    <p><a href="/">Go to Prashant Khatiwada's portfolio</a></p>
  </main>
</body>
</html>
`,
  );

  // The portraits are listed so image search ties them to this page.
  const today = new Date().toISOString().slice(0, 10);
  const images = [
    ["/images/prashant-khatiwada.webp", "Prashant Khatiwada, software engineer in Kathmandu, Nepal"],
    ["/images/prashant-khatiwada-about.webp", "Prashant Khatiwada, full stack and frontend developer"],
    ["/prashant-khatiwada-portfolio.jpg", "Prashant Khatiwada, portfolio"],
  ]
    .map(([loc, title]) => `    <image:image><image:loc>${SITE}${loc}</image:loc><image:title>${title}</image:title></image:image>`)
    .join("\n");
  fs.writeFileSync(
    path.join(build, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE}/</loc>
    <lastmod>${today}</lastmod>
${images}
  </url>
</urlset>
`,
  );

  const content = await readContent();
  const React = require("react");
  const { renderToString } = require("react-dom/server");
  const { StaticRouter } = require("react-router-dom");
  const Root = require("../src/Root").default;
  const markup = renderToString(React.createElement(Root, { Router: StaticRouter, location: "/", content }));

  const css = files["main.css"];
  const styles = fs.readFileSync(path.join(build, css), "utf8").replace(/\/\*# sourceMappingURL.*?\*\//, "");
  let html = replace(shell, `<link href="${css}" rel="stylesheet">`, `<style>${styles}</style>`);
  // "<" is escaped so that no text from the database can close the script tag.
  const data = JSON.stringify(content).replace(/</g, "\\u003c");
  html = replace(html, '<div id="root"></div>', `<div id="root">${markup}</div><script>window.__CONTENT__=${data}</script>`);
  fs.writeFileSync(path.join(build, "index.html"), html);
  console.log(`Prerendered the home page (${Math.round(html.length / 1024)} KB) with ${content.projects.length} projects.`);
}

main()
  // supabase-js keeps timers alive.
  .then(() => process.exit(0))
  .catch((error) => {
    // Fails the deploy on purpose: the previous version stays online, rather than one search engines can't read.
    console.error("Prerender failed:", error);
    process.exit(1);
  });
