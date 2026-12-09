// Reading order: what the data shows, then explore it, then predict from it
export const PAGES = [
  { href: "/", label: "Overview" },
  { href: "/itd112", label: "ITD112 charts" },
  { href: "/explore", label: "Explore" },
  { href: "/model", label: "Model" },
  { href: "/what-if", label: "What-if" },
];

// The page after `href` in reading order, or null on the last page
export function nextPage(href) {
  const index = PAGES.findIndex((page) => page.href === href);
  return index === -1 ? null : PAGES[index + 1] ?? null;
}
