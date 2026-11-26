"use client";
import { useEffect, useState } from "react";
import { THEMES, THEME_KEY, parseTheme } from "../lib/theme.js";

function readTheme() {
  try {
    return parseTheme(localStorage.getItem(THEME_KEY));
  } catch {
    return "system";
  }
}

function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
  try {
    if (theme === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, theme);
  } catch {
    // storage blocked: the theme still applies for this visit
  }
}

export default function ThemePicker() {
  const [theme, setTheme] = useState("system");

  useEffect(() => {
    setTheme(readTheme());
    const onStorage = (event) => {
      if (event.key === THEME_KEY) {
        const next = readTheme();
        applyTheme(next);
        setTheme(next);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const pick = (name) => {
    applyTheme(name);
    setTheme(name);
  };

  return (
    <div className="theme-picker" role="group" aria-label="Theme">
      {THEMES.map((t) => (
        <button key={t.name} type="button" aria-label={t.label} title={t.label} aria-pressed={theme === t.name} onClick={() => pick(t.name)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {t.paths.map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
        </button>
      ))}
    </div>
  );
}
