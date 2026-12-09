import Link from "next/link";
import { nextPage } from "../lib/pages.js";

// Points to the page after this one in the nav order, so the site reads front to back
export default function NextPage({ from }) {
  const next = nextPage(from);
  return (
    <nav className="next-page" aria-label="Next page">
      {next ? (
        <Link href={next.href}>Next: {next.label} <span aria-hidden="true">→</span></Link>
      ) : (
        <Link href="/">Back to the overview</Link>
      )}
    </nav>
  );
}
