import { ScriptOnce } from "@tanstack/react-router";
import * as React from "react";

type Theme = "light" | "dark" | "system";

const STORAGE_KEY = "theme";

// Runs before hydration, so the page never flashes the wrong theme.
const script = `(function () {
  try {
    var theme = localStorage.getItem("${STORAGE_KEY}");
    if (theme !== "light" && theme !== "dark" && theme !== "system") theme = "system";
    var dark = matchMedia("(prefers-color-scheme: dark)").matches;
    var resolved = theme === "system" ? (dark ? "dark" : "light") : theme;
    var root = document.documentElement;
    root.classList.add(resolved);
    root.style.colorScheme = resolved;
  } catch (e) {}
})();`;

function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark" || value === "system";
}

function readTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isTheme(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

function applyTheme(theme: Theme) {
  const dark = matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved = theme === "system" ? (dark ? "dark" : "light") : theme;
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(resolved);
  root.style.colorScheme = resolved;
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep other tabs in step.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function setTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage is blocked: the choice lasts until the page reloads.
  }
  applyTheme(theme);
  for (const listener of listeners) listener();
}

const ThemeContext = React.createContext<{
  /** The stored choice, or `null` while rendering on the server. */
  theme: Theme | null;
  setTheme: (theme: Theme) => void;
} | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = React.useSyncExternalStore(subscribe, readTheme, () => null);

  React.useEffect(() => {
    if (theme === null) return;
    applyTheme(theme);
    if (theme !== "system") return;
    const media = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  const value = React.useMemo(() => ({ theme, setTheme }), [theme]);

  return (
    <ThemeContext value={value}>
      <ScriptOnce>{script}</ScriptOnce>
      {children}
    </ThemeContext>
  );
}

export function useTheme() {
  const context = React.useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
}

export { isTheme, type Theme };
