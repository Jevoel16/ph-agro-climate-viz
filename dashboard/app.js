const THEME_KEY = "theme";

function readTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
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

  document.querySelectorAll(".theme-picker button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.theme === theme));
  });
}

document.querySelectorAll(".theme-picker button").forEach((button) => {
  button.addEventListener("click", () => applyTheme(button.dataset.theme));
});
window.addEventListener("storage", (event) => {
  if (event.key === THEME_KEY) applyTheme(readTheme());
});
applyTheme(readTheme());

document.querySelectorAll(".pair").forEach((pair) => {
  // without JS the switch stays hidden and both charts stack
  const switcher = pair.querySelector(".pair-switch");
  const buttons = [...switcher.querySelectorAll("button")];
  const pick = (chosen) => buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === chosen)));
  buttons.forEach((button) => button.addEventListener("click", () => pick(button)));
  pick(buttons[0]);
  switcher.hidden = false;
});

function markMissing(img) {
  img.closest(".panel").dataset.state = "missing";
}

document.querySelectorAll(".panel img").forEach((img) => {
  if (img.complete && img.naturalWidth === 0) markMissing(img);
  else img.addEventListener("error", () => markMissing(img));
});
