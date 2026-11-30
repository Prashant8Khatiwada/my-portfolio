/* eslint-disable no-console */
// Self-check for the CV generator's line wrapping (src/components/admin/CVPdfDocument.jsx).
// Expected breaks are copied from public/CV/Prashant_Khatiwada_Midlevel_Fullstack.pdf.
// Run: node scripts/check-cv-wrap.js   (Jest 27 from react-scripts can't load react-pdf 4)
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const babel = require("@babel/core");

const root = path.resolve(__dirname, "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cv-check-"));
const { code } = babel.transformFileSync(path.join(root, "src/components/admin/CVPdfDocument.jsx"), {
  babelrc: false,
  configFile: false,
  presets: [require.resolve("@babel/preset-react", { paths: [require.resolve("babel-preset-react-app")] })],
  plugins: [require.resolve("@babel/plugin-transform-modules-commonjs", { paths: [require.resolve("babel-preset-react-app")] })],
});
const resolveFromRoot = (m) => require.resolve(m, { paths: [root] });
fs.writeFileSync(
  path.join(tmp, "CVPdfDocument.js"),
  code.replace(/require\("(react|@react-pdf\/renderer)"\)/g, (_, m) => `require(${JSON.stringify(resolveFromRoot(m))})`),
);
process.env.PUBLIC_URL = path.join(root, "public");
const { wrapRuns, loadCvFonts } = require(path.join(tmp, "CVPdfDocument.js"));
const lines = (runs) => runs.map((r) => r.text).join("").split("\n");

loadCvFonts().then(() => {
  // breaks after a hyphen, and at the bullet's narrower limit
  assert.deepStrictEqual(
    lines(wrapRuns([{ text: "Built a university management platform modeling hierarchical organizational structure — offices, position-based RBAC and permissions, academic programs, term planning, courses, classes, subclasses, and evaluation workflows — for an external freelance client." }], 540 - 16.1 - 1.8)),
    [
      "Built a university management platform modeling hierarchical organizational structure — offices, position-",
      "based RBAC and permissions, academic programs, term planning, courses, classes, subclasses, and evaluation",
      "workflows — for an external freelance client.",
    ],
  );
  // mixed bold + regular runs: measured together, styles kept
  const out = wrapRuns(
    [{ text: "Data & Processing:", bold: true }, { text: " Async job processing, media pipelines (image/video compression, WebP conversion), bulk data ingestion (CSV), notification systems" }],
    539.5,
  );
  assert.deepStrictEqual(out[0], { text: "Data & Processing:", bold: true });
  assert.strictEqual(lines(out)[1], "ingestion (CSV), notification systems");
  console.log("CV wrap check passed");
});
