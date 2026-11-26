export const THEME_KEY = "theme";

export const THEMES = [
  { name: "system", label: "System", paths: ["M3 4h18v12H3z", "M8 20h8M12 16v4"] },
  {
    name: "light",
    label: "Light",
    paths: ["M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8", "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"],
  },
  { name: "dark", label: "Dark", paths: ["M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"] },
];

// Anything but light or dark means follow the device
export function parseTheme(saved) {
  return saved === "light" || saved === "dark" ? saved : "system";
}

// Runs before first paint so a saved theme never flashes
export const THEME_BOOT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
