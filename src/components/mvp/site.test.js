import { letterWidths } from "./ElasticText";
import { parseRange } from "./Experience";
import { projectsUsing } from "./Skills";
import { timeGap } from "./ContactForm";
import { drumTarget } from "./Drum";
import { peopleAt } from "./Testimonials";
import { isShown, reword, splitFeatured, withBackend } from "../../lib/copy";

jest.mock("../../lib/supabase", () => ({ supabase: {} }));

const now = new Date("2026-12-15").getTime();

test("letters widen near the pointer and stay inside the font's range", () => {
  const widths = letterWidths(8, 0.1);
  expect(widths.indexOf(Math.max(...widths))).toBe(0);
  widths.forEach((w) => expect(w >= 75 && w <= 125).toBe(true));
});

test("job dates become a range, and unreadable ones are skipped", () => {
  const [start, end] = parseRange("Jan 2024 - Dec 2024");
  expect(new Date(start).getFullYear()).toBe(2024);
  expect(new Date(end).getMonth()).toBe(11);
  expect(parseRange("Jan 2025 - Present", now)[1]).toBe(now);
  expect(parseRange("a while ago")).toBeNull();
});

test("tools match project tags written differently", () => {
  const projects = [{ title: "A", tags: ["React", "TanStack Query"] }, { title: "B", tags: null }];
  expect(projectsUsing("React.js", projects)).toEqual(["A"]);
  expect(projectsUsing("React Query", projects)).toEqual(["A"]);
  expect(projectsUsing("Redux", projects)).toEqual([]);
});

test("time gap handles Nepal's 45 minutes in both directions", () => {
  expect(timeGap(0)).toBe("5 h 45 min ahead of you");
  expect(timeGap(600)).toBe("4 h 15 min behind you");
  expect(timeGap(345)).toMatch(/same time/);
});

test("the ring follows the scroll, then settles on the nearest screen", () => {
  expect(drumTarget(0.5, 10, true)).toBe(4.5);
  expect(drumTarget(0.37, 10, false)).toBe(3);
  expect(drumTarget(-1, 10, true)).toBe(0);
  expect(drumTarget(2, 10, false)).toBe(9);
});

test("featured projects come in a set order and the rest keep theirs", () => {
  const [featured, rest] = splitFeatured(["BenchUp", "FotosFolio", "Gorkha Kagaj", "Sawari Expert"].map((title) => ({ title })));
  expect(featured.map((p) => p.title)).toEqual(["FotosFolio", "Gorkha Kagaj", "Sawari Expert"]);
  expect(rest.map((p) => p.title)).toEqual(["BenchUp"]);
});

test("backend development is offered once, after the first service", () => {
  const titles = (list) => withBackend(list).map((s) => s.title);
  expect(titles([{ title: "Web" }, { title: "SEO" }])).toEqual(["Web", "Backend Development", "SEO"]);
  expect(titles([{ title: "Backend Development" }])).toEqual(["Backend Development"]);
});

test("old database text is replaced and newly written text is left alone", () => {
  expect(reword("Providing expert advice on technology stacks")).toMatch(/stuck on/);
  expect(reword("Something typed in the admin")).toBe("Something typed in the admin");
  expect(reword(undefined)).toBeUndefined();
});

test("each testimonial is fully read before the next one slides in", () => {
  expect(peopleAt(0, 4)).toEqual({ turn: 0, person: 0, read: 0 });
  expect(peopleAt(0.62 / 4, 4)).toEqual({ turn: 0, person: 0, read: 1 });
  expect(peopleAt(1, 4)).toEqual({ turn: 3, person: 3, read: 1 });
});

test("projects taken off the site stay off", () => {
  expect(["ZipIt", "Creatopedia", "BenchUp"].filter((title) => isShown({ title }))).toEqual(["BenchUp"]);
});
