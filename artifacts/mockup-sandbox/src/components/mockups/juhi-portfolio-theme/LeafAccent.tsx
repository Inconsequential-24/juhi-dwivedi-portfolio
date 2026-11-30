import { useState } from "react";
import { ArrowUpRight, ExternalLink, Moon, Sun } from "lucide-react";
import "./_group.css";
import "./LeafAccent.css";

const profiles = [
  ["LinkedIn", "https://www.linkedin.com/in/juhi-dwivedi"],
  ["GitHub", "https://github.com/Inconsequential-24"],
  ["LeetCode", "https://leetcode.com/Juhi_24/"],
  ["Google Scholar", "https://scholar.google.com/citations?user=4gcYvTQAAAAJ&hl=en"],
];

type Theme = "light" | "dark" | "pink";

export function LeafAccent() {
  const [theme, setTheme] = useState<Theme>(() => {
    const requested = new URLSearchParams(window.location.search).get("theme");
    return requested === "dark" || requested === "pink" ? requested : "light";
  });

  const cycleTheme = () => {
    setTheme((current) => current === "light" ? "dark" : current === "dark" ? "pink" : "light");
  };

  return (
    <div className="leaf-portfolio" data-theme={theme}>
      <header className="lp-topbar">
        <a className="lp-brand" href="/" aria-label="Juhi Dwivedi home">
          <span className="lp-monogram" aria-hidden="true">J</span>
          <span>Juhi Dwivedi<small>portfolio / notebook</small></span>
        </a>
        <nav className="lp-nav" aria-label="Primary navigation">
          <a className="is-current" href="/">Home</a>
          <a href="/about">About</a>
          <a href="/work">Work</a>
          <a href="/volunteering">Volunteering</a>
          <a href="/notes">Notes</a>
          <a href="/album">Album</a>
          <a href="/contact">Contact</a>
          <a className="lp-talk" href="/contact">Let’s talk <ArrowUpRight size={13} aria-hidden="true" /></a>
        </nav>
        <div className="lp-utility">
          <button className="lp-theme" type="button" onClick={cycleTheme} aria-label={`Switch to ${theme === "light" ? "dark" : theme === "dark" ? "pink" : "light"} theme`}>
            {theme === "dark" ? <Moon size={14} aria-hidden="true" /> : <Sun size={14} aria-hidden="true" />}
            <span>{theme}</span>
          </button>
          <span className="lp-edition">FIELD NOTES · 01</span>
        </div>
      </header>

      <main className="lp-main">
        <section className="lp-hero" aria-labelledby="lp-title">
          <div className="lp-copy">
            <div className="lp-kicker"><span className="lp-spark" aria-hidden="true">✳</span> Hello.</div>
            <h1 id="lp-title">I’m <em>Juhi!</em></h1>
            <p className="lp-intro">Software engineer, researcher, educator, and community-minded builder.</p>
            <div className="lp-actions">
              <a className="lp-button lp-primary" href="/work">See the work <ArrowUpRight size={16} aria-hidden="true" /></a>
              <a className="lp-button lp-secondary" href="/about">A little about me</a>
            </div>
            <div className="lp-socials" aria-label="Public profiles">
              {profiles.map(([label, href]) => (
                <a key={label} href={href} target="_blank" rel="noreferrer">
                  {label}<ExternalLink size={12} aria-hidden="true" />
                </a>
              ))}
            </div>
            <p className="lp-note">A small, living notebook <span>— kept curious.</span></p>
          </div>

          <div className="lp-art" role="img" aria-label="Illustrated character of Juhi working at a laptop">
            <div className="lp-orbit lp-orbit-outer" aria-hidden="true" />
            <div className="lp-orbit lp-orbit-dash" aria-hidden="true" />
            <div className="lp-portrait-wash" aria-hidden="true" />
            <img className="lp-portrait" src="/__mockup/images/girl.webp" alt="" />
            <img className="lp-leaf lp-leaf-one" src="/__mockup/images/monkey-ui-kit/leaf-accent.svg" alt="" aria-hidden="true" />
            <img className="lp-leaf lp-leaf-two" src="/__mockup/images/monkey-ui-kit/leaf-accent.svg" alt="" aria-hidden="true" />
            <span className="lp-art-caption" aria-hidden="true">learning<br />in public</span>
            <span className="lp-cross" aria-hidden="true">+</span>
          </div>
        </section>
        <div className="lp-bottom-rule" aria-hidden="true"><span>SELECTED WORK & NOTES</span><span>SCROLL TO EXPLORE ↓</span></div>
      </main>
    </div>
  );
}
