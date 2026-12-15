import React, { createContext, useContext, useEffect, useLayoutEffect, useState } from "react";

const ThemeContext = createContext();
// The old "theme" key was written on every visit, so it never meant that someone had picked a theme.
const KEY = "theme-choice";
const systemDark = () => window.matchMedia("(prefers-color-scheme: dark)");

/** Follows the device, live, until the visitor picks the other theme with the switch. */
export function ThemeProvider({ children }) {
  const [system, setSystem] = useState(() => (systemDark().matches ? "dark" : "light"));
  const [choice, setChoice] = useState(() => localStorage.getItem(KEY));
  const theme = choice || system;

  useEffect(() => {
    const query = systemDark();
    const follow = () => setSystem(query.matches ? "dark" : "light");
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, []);

  // Before the other effects, because some of them read the theme's colours.
  useLayoutEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
  }, [theme]);

  // Switching back to what the device uses goes back to following it.
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    if (next === system) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
    setChoice(next === system ? null : next);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};
