"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const PAGES = [
  { href: "/", label: "Overview" },
  { href: "/explore", label: "Explore" },
  { href: "/model", label: "Model" },
  { href: "/what-if", label: "What-if" },
  { href: "/itd112", label: "ITD112 charts" },
];

export default function SiteNav({ label = "Main", className = "site-nav", pages = PAGES }) {
  const pathname = usePathname();
  return (
    <nav className={className} aria-label={label}>
      <ul>
        {pages.map((page) => (
          <li key={page.href}>
            <Link href={page.href} aria-current={pathname === page.href ? "page" : undefined}>
              {page.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
