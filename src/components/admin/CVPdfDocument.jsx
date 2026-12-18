import React from "react";
import { Document, Page, Text, View, Link, Font, StyleSheet } from "@react-pdf/renderer";

// Layout measured from the reference CVs in public/CV (LibreOffice export, Letter, Noto Sans).
const FAMILY = "Noto Sans";
const FONT_DIR = `${process.env.PUBLIC_URL || ""}/fonts`;
const FONT_VARIANTS = [
  { file: "NotoSans-Regular.ttf", fontWeight: 400, fontStyle: "normal" },
  { file: "NotoSans-Bold.ttf", fontWeight: 700, fontStyle: "normal" },
  { file: "NotoSans-Italic.ttf", fontWeight: 400, fontStyle: "italic" },
];
Font.register({
  family: FAMILY,
  fonts: FONT_VARIANTS.map(({ file, ...v }) => ({ src: `${FONT_DIR}/${file}`, ...v })),
});
// Reference wraps whole words; react-pdf would otherwise hyphenate mid-word.
Font.registerHyphenationCallback((word) => [word]);

// Must resolve before rendering: line wrapping measures text with the loaded fonts.
export const loadCvFonts = () =>
  Promise.all(FONT_VARIANTS.map(({ fontWeight, fontStyle }) => Font.load({ fontFamily: FAMILY, fontWeight, fontStyle })));

const NAVY = "#1F3A5F";
const INK = "#1A1A1A";
const GRAY = "#555555";
const LH = 1.365; // LibreOffice single spacing for Noto Sans
const BULLET_INDENT = 16.1;
// Wrap limits measured from the reference: plain paragraphs reach ~575.5pt, bullet text breaks before ~574.2pt
// (540pt content width; LibreOffice's advances also run ~0.2% wider than fontkit's).
const TEXT_W = 539.5;
const BULLET_W = 540 - BULLET_INDENT - 1.8;

const s = StyleSheet.create({
  page: { fontFamily: FAMILY, fontSize: 10, lineHeight: LH, color: INK, padding: 36 },
  name: { fontSize: 22, lineHeight: LH, fontWeight: 700, color: NAVY, marginBottom: 2 },
  title: { fontSize: 11, lineHeight: LH, color: GRAY, marginBottom: 4 },
  contact: { fontSize: 9, lineHeight: LH, color: GRAY },
  link: { color: GRAY, textDecoration: "underline" },
  // spacing below, not above: LibreOffice drops space above a block that starts a new page
  section: { marginBottom: 12 },
  sectionHead: { fontSize: 10.5, lineHeight: LH, fontWeight: 700, color: NAVY, paddingBottom: 0.9, borderBottomWidth: 0.75, borderBottomColor: NAVY, marginBottom: 5.58 },
  itemHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", width: 451 },
  itemTitle: { fontSize: 10.5, lineHeight: LH, fontWeight: 700, paddingTop: 0.52 },
  date: { fontSize: 9, lineHeight: LH, color: GRAY },
  bullets: { marginTop: 2 },
  bullet: { flexDirection: "row" },
  dot: { width: BULLET_INDENT, paddingLeft: 4.6 },
  meta: { fontSize: 9, lineHeight: LH, color: GRAY },
});

const fontOf = (r) =>
  Font.getFont({ fontFamily: FAMILY, fontWeight: r.bold ? 700 : 400, fontStyle: r.italic ? "italic" : "normal" })?.data;

const measure = (text, r) => {
  const font = fontOf(r);
  return (font.layout(text).advanceWidth * (r.size || 10)) / font.unitsPerEm;
};

// LibreOffice breaks lines greedily with fixed word gaps (at spaces and after hyphens);
// react-pdf's Knuth-Plass breaker squeezes gaps by up to 1/3 and fits extra words.
// Pre-break with "\n" to match the reference.
export function wrapRuns(runs, width) {
  if (!runs.every(fontOf)) return runs; // fonts not loaded: let react-pdf wrap
  // Each word can break before it: after a space (spaceRi = run holding the space) or after a hyphen (spaceRi null).
  const words = [];
  let pendingSpace;
  runs.forEach((r, ri) => {
    r.text.split(" ").forEach((part, i) => {
      if (i > 0) pendingSpace = ri;
      part.split(/(?<=[A-Za-z]-)(?=[A-Za-z])/).forEach((seg, j) => {
        if (!seg) return;
        const piece = { text: seg, ri };
        if (pendingSpace !== undefined) words.push({ spaceRi: pendingSpace, pieces: [piece] });
        else if (j > 0 || !words.length) words.push({ spaceRi: null, pieces: [piece] });
        else words[words.length - 1].pieces.push(piece); // run change mid-word, e.g. "Frontend" + ":"
        pendingSpace = undefined;
      });
    });
  });

  const out = runs.map((r) => ({ ...r, text: "" }));
  let lineW = 0;
  words.forEach((w, i) => {
    const wordW = w.pieces.reduce((sum, p) => sum + measure(p.text, runs[p.ri]), 0);
    const spaceW = w.spaceRi === null ? 0 : measure(" ", runs[w.spaceRi]);
    const fits = i === 0 || lineW + spaceW + wordW <= width;
    if (w.spaceRi !== null) out[w.spaceRi].text += fits ? " " : "\n";
    else if (!fits) out[w.pieces[0].ri].text += "\n";
    lineW = fits ? lineW + spaceW + wordW : wordW;
    w.pieces.forEach((p) => (out[p.ri].text += p.text));
  });
  return out;
}

const runStyle = (r) => ({
  fontWeight: r.bold ? 700 : 400,
  fontStyle: r.italic ? "italic" : "normal",
  ...(r.size && { fontSize: r.size }),
  ...(r.color && { color: r.color }),
});

function Para({ runs, width = TEXT_W, style }) {
  return (
    <Text style={style}>
      {wrapRuns(runs, width).map((r, i) => (
        <Text key={i} style={runStyle(r)}>{r.text}</Text>
      ))}
    </Text>
  );
}

const gap = (i, size) => (i ? { marginTop: size } : null);

// Heading rides in the same unbreakable block as the first entry, so it never sits alone at a page end.
function Section({ title, items }) {
  if (!items.length) return null;
  return (
    <View style={s.section}>
      <View wrap={false}>
        <Text style={s.sectionHead}>{title}</Text>
        {items[0]}
      </View>
      {items.slice(1)}
    </View>
  );
}

function Bullets({ items }) {
  if (!items?.length) return null;
  return (
    <View style={s.bullets}>
      {items.map((b, i) => (
        <View key={i} style={[s.bullet, gap(i, 2.53)]}>
          <Text style={s.dot}>•</Text>
          <Para runs={[{ text: b }]} width={BULLET_W} style={{ flex: 1 }} />
        </View>
      ))}
    </View>
  );
}

const joinWith = (parts, sep, render) => parts.flatMap((p, i) => (i ? [sep, render(p, i)] : [render(p, i)]));

export default function CVPdfDocument({ cv, sections = {} }) {
  const show = (key) => sections[key] !== false;
  const metaRun = (text) => [{ text, size: 9, italic: true }];

  return (
    <Document title={`${cv.name} CV`} author={cv.name}>
      <Page size="LETTER" style={s.page}>
        <Text style={s.name}>{cv.name}</Text>
        <Text style={s.title}>{cv.title}</Text>
        <Text style={s.contact}>{cv.contact.join("  |  ")}</Text>
        <Text style={[s.contact, { marginTop: 2, marginBottom: 12 }]}>
          {joinWith(cv.links, "  |  ", (l, i) => (
            <Link key={i} src={l.url} style={s.link}>{l.label}</Link>
          ))}
        </Text>

        {show("profile") && cv.profile && (
          <Section title="PROFILE" items={[<Para key="p" runs={[{ text: cv.profile }]} />]} />
        )}

        {show("experience") && (
          <Section
            title="PROFESSIONAL EXPERIENCE"
            items={(cv.experience || []).map((job, i) => (
              <View key={i} style={gap(i, 5.53)} wrap={false}>
                <View style={s.itemHead}>
                  <Text style={s.itemTitle}>{job.company ? `${job.role} — ${job.company}` : job.role}</Text>
                  <Text style={s.date}>{job.dates}</Text>
                </View>
                <Bullets items={job.bullets} />
              </View>
            ))}
          />
        )}

        {show("projects") && (
          <Section
            title="KEY PROJECTS"
            items={(cv.projects || []).map((p, i) => (
              <View key={i} style={gap(i, 7.47)} wrap={false}>
                <Text style={s.itemTitle}>{p.title}</Text>
                <Bullets items={p.bullets} />
                <View style={{ marginTop: 2.55 }}>
                  {p.url && <Para style={s.meta} runs={metaRun(p.url)} />}
                  {p.stack && <Para style={s.meta} runs={metaRun(`Stack: ${p.stack}`)} />}
                </View>
              </View>
            ))}
          />
        )}

        {show("education") && cv.education?.length > 0 && (
          <Section
            title="EDUCATION"
            items={[
              <View key="e">
                {cv.education.map((e, i) => (
                  <Para
                    key={i}
                    runs={e.title ? [{ text: e.title, bold: true }, ...(e.note ? [{ text: ` ${e.note}`, size: 9, color: GRAY }] : [])] : [{ text: e.text }]}
                  />
                ))}
              </View>,
            ]}
          />
        )}

        {show("skills") && cv.skills?.length > 0 && (
          <Section
            title="CORE SKILLS"
            items={[
              <View key="s">
                {cv.skills.map((sk, i) => (
                  <Para key={i} style={gap(i, 2.5)} runs={[{ text: `${sk.label}:`, bold: true }, { text: ` ${sk.text}` }]} />
                ))}
              </View>,
            ]}
          />
        )}

        {show("languages") && cv.languages?.length > 0 && (
          <Section title="LANGUAGES" items={[<Text key="l">{cv.languages.join("  •  ")}</Text>]} />
        )}
      </Page>
    </Document>
  );
}

const letterStyles = StyleSheet.create({
  page: { fontFamily: FAMILY, fontSize: 10.5, lineHeight: 1.5, color: INK, paddingVertical: 54, paddingHorizontal: 60 },
  meta: { fontSize: 9.5, color: GRAY, lineHeight: LH },
  rule: { borderBottomWidth: 0.75, borderBottomColor: NAVY, marginTop: 10, marginBottom: 22 },
  subject: { fontWeight: 700, marginBottom: 14 },
  para: { marginBottom: 10 },
});

/** One-page cover letter that matches the CV's header. */
export function CoverLetterPdfDocument({ cv, letter, job = {} }) {
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  return (
    <Document title={`${cv.name} cover letter${job.company ? ` for ${job.company}` : ""}`} author={cv.name}>
      <Page size="LETTER" style={letterStyles.page}>
        <Text style={s.name}>{cv.name}</Text>
        <Text style={letterStyles.meta}>{cv.contact.join("  |  ")}</Text>
        <Text style={letterStyles.meta}>
          {joinWith(cv.links, "  |  ", (l, i) => (
            <Link key={i} src={l.url} style={s.link}>{l.label}</Link>
          ))}
        </Text>
        <View style={letterStyles.rule} />
        <Text style={{ marginBottom: 14 }}>{today}</Text>
        {job.company ? <Text style={{ marginBottom: 14 }}>{job.company}</Text> : null}
        {letter.subject ? <Text style={letterStyles.subject}>{letter.subject}</Text> : null}
        <Text style={letterStyles.para}>{letter.greeting}</Text>
        {(letter.paragraphs || []).map((p, i) => (
          <Text key={i} style={letterStyles.para}>{p}</Text>
        ))}
        <Text style={{ marginTop: 6 }}>{letter.closing}</Text>
        <Text style={{ fontWeight: 700, marginTop: 4 }}>{cv.name}</Text>
      </Page>
    </Document>
  );
}
