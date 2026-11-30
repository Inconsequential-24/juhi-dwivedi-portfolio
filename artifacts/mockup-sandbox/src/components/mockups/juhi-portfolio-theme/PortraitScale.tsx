import { useState } from "react";
import { ArrowUpRight, ExternalLink, Moon, Sun, Sparkles } from "lucide-react";
import "./_group.css";
import "./PortraitScale.css";

type Theme = "light" | "dark" | "pink";

const profiles = [
  ["LinkedIn", "https://www.linkedin.com/in/juhi-dwivedi"],
  ["GitHub", "https://github.com/Inconsequential-24"],
  ["LeetCode", "https://leetcode.com/Juhi_24/"],
  ["Google Scholar", "https://scholar.google.com/citations?user=4gcYvTQAAAAJ&hl=en"],
];

function initialTheme(): Theme {
  const value = new URLSearchParams(window.location.search).get("theme");
  return value === "dark" || value === "pink" ? value : "light";
}

export function PortraitScale() {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  return (
    <div className="site-shell portrait-scale" data-theme={theme}>
      <header className="ps-header">
        <a className="ps-brand" href="/" aria-label="Juhi Dwivedi home">
          <span className="ps-brand-mark" aria-hidden="true">J</span>
          <span>Juhi Dwivedi<small>portfolio / notebook</small></span>
        </a>
        <nav className="ps-nav" aria-label="Primary navigation">
          <a className="is-active" href="/">Home</a>
          <a href="/about">About</a>
          <a href="/work">Work</a>
          <a href="/volunteering">Volunteering</a>
          <a href="/notes">Notes</a>
          <a href="/album">Album</a>
          <a href="/contact">Contact</a>
        </nav>
        <div className="ps-tools">
          <div className="ps-theme-picker" role="group" aria-label="Choose color theme">
            {(["light", "dark", "pink"] as const).map((option) => (
              <button
                key={option}
                type="button"
                className={theme === option ? "selected" : ""}
                aria-pressed={theme === option}
                aria-label={`Use ${option} theme`}
                onClick={() => setTheme(option)}
              >
                {option === "light" ? <Sun size={14} aria-hidden="true" /> : option === "dark" ? <Moon size={14} aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />}
                <span>{option}</span>
              </button>
            ))}
          </div>
          <a className="ps-talk" href="/contact">Let’s talk <ArrowUpRight size={14} aria-hidden="true" /></a>
        </div>
      </header>

      <main className="ps-main">
        <section className="ps-hero" aria-labelledby="ps-title">
          <div className="ps-copy">
            <p className="ps-kicker"><span aria-hidden="true">✳</span> Hello.</p>
            <h1 id="ps-title">I’m <em>Juhi!</em></h1>
            <p className="ps-lead">Software engineer, researcher, educator, and community-minded builder.</p>
            <div className="ps-actions">
              <a className="ps-button ps-primary" href="/work">See the work <ArrowUpRight size={17} aria-hidden="true" /></a>
              <a className="ps-button ps-secondary" href="/about">A little about me</a>
            </div>
            <div className="ps-socials" aria-label="Public profiles">
              <span className="ps-social-label">Elsewhere</span>
              {profiles.map(([label, href]) => (
                <a key={label} href={href} target="_blank" rel="noreferrer">
                  {label}<ExternalLink size={11} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="ps-art" role="img" aria-label="Illustrated character of Juhi working at a laptop">
            <div className="ps-art-note" aria-hidden="true"><span>work in progress</span><i /></div>
            <div className="ps-orbit" aria-hidden="true">
              <span className="ps-orbit-disc" />
              <span className="ps-orbit-loop loop-one" />
              <span className="ps-orbit-loop loop-two" />
              <span className="ps-orbit-line" />
              <span className="ps-star star-one">✳</span>
              <span className="ps-star star-two">✦</span>
              <span className="ps-dot dot-one" />
              <span className="ps-dot dot-two" />
              <img src="/__mockup/images/girl.webp" alt="" />
            </div>
            <div className="ps-caption" aria-hidden="true"><span>01 / 03</span><span>curiosity, in motion</span></div>
          </div>
        </section>
      </main>

      <footer className="ps-footer">
        <span>Juhi Dwivedi — a small, living notebook.</span>
        <span>Built with care, kept honest.</span>
      </footer>
    </div>
  );
}
