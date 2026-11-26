import Link from "next/link";
import SiteNav from "../components/SiteNav.js";
import ThemePicker from "../components/ThemePicker.js";
import { THEME_BOOT } from "../lib/theme.js";
import "./globals.css";

export const metadata = {
  title: { default: "Agro-climate and crop yield | Group 3", template: "%s | Agro-climate and crop yield" },
  description: "Weather, soil and palay/corn yield for 16 Philippine provinces, 2015–2024, with an interactive explorer and a yield model.",
};

const FOOTER_PAGES = [
  { href: "/", label: "Overview" },
  { href: "/model", label: "How the model works" },
  { href: "/itd112", label: "ITD112 charts" },
];

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="site-header">
          <div className="wrap">
            <Link className="brand" href="/">
              Agro-climate yield
            </Link>
            <SiteNav />
            <ThemePicker />
          </div>
        </header>
        <main id="main" className="wrap page">
          {children}
        </main>
        <footer className="site-footer">
          <div className="wrap">
            <SiteNav label="About Agro-climate yield" className="" pages={FOOTER_PAGES} />
            <p>
              Built by <a href="https://github.com/Jevoel16">Sprucetrap</a>.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
