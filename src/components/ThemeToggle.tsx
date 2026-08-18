import { useEffect, useState } from "react";
import { useSettings } from "@/context/SettingsContext";

type Theme = "dark" | "light";

function getStoredTheme(): Theme | null {
  const s = localStorage.getItem("theme");
  return s === "dark" || s === "light" ? s : null;
}

export default function ThemeToggle() {
  // null = visitor hasn't chosen yet; defer to whatever Settings applied as the site default.
  const [theme, setTheme] = useState<Theme | null>(getStoredTheme);
  const { settings } = useSettings(); // re-render once the async default_theme is applied

  useEffect(() => {
    if (theme) {
      document.documentElement.setAttribute("data-theme", theme);
      localStorage.setItem("theme", theme);
    }
  }, [theme]);

  const toggle = () => {
    const current = theme ?? (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
    setTheme(current === "dark" ? "light" : "dark");
  };

  const display = theme ?? (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
  void settings; // used only to trigger re-render on load

  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      className="flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-mid transition-colors"
    >
      {display === "dark" ? (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}
