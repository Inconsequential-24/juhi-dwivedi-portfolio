import { useState } from "react";
import { ArrowUpRight, ExternalLink, Moon, Sun } from "lucide-react";
import "./_group.css";
import "./PastelMemphis.css";

const profiles = [
  ["LinkedIn", "https://www.linkedin.com/in/juhi-dwivedi"],
  ["GitHub", "https://github.com/Inconsequential-24"],
  ["LeetCode", "https://leetcode.com/Juhi_24/"],
  ["Google Scholar", "https://scholar.google.com/citations?user=4gcYvTQAAAAJ&hl=en"],
];

function Mascot() {
  return (
    <div
      className="hero-art"
      aria-label="Illustrated character of Juhi working at a laptop"
      role="img"
    >
      <div className="orbit" aria-hidden="true">
        <span className="ring ring-a" />
        <span className="ring ring-b" />
        <span className="ring ring-c" />
        <span className="star-track">
          <span className="star-slot s1"><i /></span>
          <span className="star-slot s2"><i /></span>
          <span className="star-slot s3"><i /></span>
          <span className="star-slot s4"><i /></span>
          <span className="star-slot s5"><i /></span>
        </span>
        <span className="star-track slow">
          <span className="star-slot s6"><i /></span>
          <span className="star-slot s7"><i /></span>
          <span className="star-slot s8"><i /></span>
        </span>
        <img className="mascot" src="/__mockup/images/girl.webp" alt="" />
      </div>
    </div>
  );
}

export function PastelMemphis() {
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    new URLSearchParams(window.location.search).get("theme") === "dark" ? "dark" : "light",
  );

  return (
    <div className="site-shell" data-theme={theme} data-language="en">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Juhi Dwivedi home">
          <span className="brand-mark" aria-hidden="true">J</span>
          <span className="brand-name">
            Juhi Dwivedi
            <small>portfolio / notebook</small>
          </span>
        </a>
        <nav className="nav" aria-label="Primary navigation">
          <a className="nav-link active" href="/">Home</a>
          <a className="nav-link" href="/about">About</a>
          <a className="nav-link" href="/work">Work</a>
          <a className="nav-link" href="/volunteering">Volunteering</a>
          <a className="nav-link" href="/notes">Notes</a>
          <a className="nav-link" href="/album">Album</a>
          <a className="nav-link" href="/contact">Contact</a>
          <a className="nav-link talk-link" href="/contact">
            Let’s talk <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </nav>
        <div className="utility" aria-label="Display preferences">
          <button
            type="button"
            className="mode-button"
            onClick={() => setTheme((current) => current === "light" ? "dark" : "light")}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
            <span>{theme}</span>
          </button>
          <button type="button" className="readable-button">Readable</button>
          <label>
            <span className="sr-only">Language</span>
            <select className="lang-select" defaultValue="en" aria-label="Choose language">
              <option value="en">English</option>
            </select>
          </label>
        </div>
      </header>

      <main>
        <section className="page hero" data-testid="page-home">
          <div>
            <div className="kicker">Hello.</div>
            <h1>I’m <em>Juhi!</em></h1>
            <p className="lead">
              Software engineer, researcher, educator, and community-minded builder.
            </p>
            <div className="actions">
              <a className="button primary" href="/work">
                See the work <ArrowUpRight size={16} />
              </a>
              <a className="button secondary" href="/about">A little about me</a>
            </div>
            <div className="socials" aria-label="Public profiles">
              {profiles.map(([label, href]) => (
                <a key={label} href={href} target="_blank" rel="noreferrer">
                  {label} <ExternalLink size={12} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <Mascot />
        </section>
      </main>

      <footer className="footer">
        <span>Juhi Dwivedi — a small, living notebook.</span>
        <span>Built with care, kept honest.</span>
      </footer>
    </div>
  );
}
