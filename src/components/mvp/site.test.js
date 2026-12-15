import { letterWidths } from "./ElasticText";
import { parseRange } from "./Experience";
import { projectsUsing } from "./Skills";
import { timeGap } from "./ContactForm";
import { drumTurn } from "./Drum";
import { titleLines } from "./Work";
import { reword } from "../../lib/copy";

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

test("the drum starts on the first project, ends on the last and rests on each", () => {
  expect(drumTurn(-1, 12)).toBe(0);
  expect(drumTurn(2, 12)).toBe(11);
  expect(drumTurn(3.1 / 11, 12)).toBe(3);
});

test("long titles break into two even lines", () => {
  expect(titleLines("BenchUp")).toEqual(["BENCHUP"]);
  expect(titleLines("Project Management System")).toEqual(["PROJECT", "MANAGEMENT SYSTEM"]);
});

test("old database text is replaced and newly written text is left alone", () => {
  expect(reword("Providing expert advice on technology stacks")).toMatch(/second opinion/);
  expect(reword("Something typed in the admin")).toBe("Something typed in the admin");
  expect(reword(undefined)).toBeUndefined();
});
