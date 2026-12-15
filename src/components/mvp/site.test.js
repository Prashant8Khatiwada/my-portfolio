import { letterWidths } from "./ElasticText";
import { parseRange } from "./Experience";
import { projectsUsing } from "./Skills";
import { timeGap } from "./ContactForm";
import { yearsSince } from "./About";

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

test("experience accepts a start date or a plain number", () => {
  expect(yearsSince("2022-01-22", now)).toBe(4);
  expect(yearsSince("3")).toBe("3");
});
