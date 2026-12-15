import { useSyncExternalStore } from "react";

// The old "theme" key was written on every visit, so it never meant that someone had picked a theme.
const KEY = "theme-choice";
const systemDark = () => window.matchMedia("(prefers-color-scheme: dark)");
const systemTheme = () => (systemDark().matches ? "dark" : "light");
const listeners = new Set();

function current() {
  try {
    return localStorage.getItem(KEY) || systemTheme();
  } catch {
    return systemTheme(); // storage is blocked
  }
}

// The same thing happens in public/index.html before the first paint.
function refresh() {
  document.documentElement.classList.remove("light", "dark");
  document.documentElement.classList.add(current());
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  if (!listeners.size) systemDark().addEventListener("change", refresh);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) systemDark().removeEventListener("change", refresh);
  };
}

// Switching back to what the device uses goes back to following it.
function toggleTheme() {
  const next = current() === "dark" ? "light" : "dark";
  try {
    if (next === systemTheme()) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    return; // storage is blocked, so the site keeps following the device
  }
  refresh();
}

/** Follows the device, live, until the visitor picks the other theme. The prerendered page is light. */
export const useTheme = () => ({ theme: useSyncExternalStore(subscribe, current, () => "light"), toggleTheme });
