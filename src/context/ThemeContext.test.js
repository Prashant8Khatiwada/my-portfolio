import { act, render, screen } from "@testing-library/react";
import { ThemeProvider, useTheme } from "./ThemeContext";

let device;
beforeEach(() => {
  localStorage.clear();
  device = { matches: true, addEventListener: (_, fn) => (device.change = fn), removeEventListener: () => {} };
  window.matchMedia = () => device;
});

function Switch() {
  const { theme, toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>{theme}</button>;
}
const deviceGoes = (dark) => act(() => { device.matches = dark; device.change(); });
const theme = () => screen.getByRole("button").textContent;
const click = () => act(() => screen.getByRole("button").click());

test("the theme follows the device until someone picks the other one", () => {
  localStorage.setItem("theme", "light"); // left over from the old version
  render(<ThemeProvider><Switch /></ThemeProvider>);
  expect(theme()).toBe("dark");
  deviceGoes(false);
  expect(theme()).toBe("light");

  click();
  deviceGoes(false);
  expect(theme()).toBe("dark");

  click(); // back to what the device uses, so it follows again
  deviceGoes(true);
  expect(theme()).toBe("dark");
});
