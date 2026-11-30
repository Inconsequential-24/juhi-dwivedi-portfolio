import { ArrowUpRight, ExternalLink, Sun } from "lucide-react";
import "./_group.css";
import "./Refined.css";

const profiles = [
  ["LinkedIn", "https://www.linkedin.com/in/juhi-dwivedi"],
  ["GitHub", "https://github.com/Inconsequential-24"],
  ["LeetCode", "https://leetcode.com/Juhi_24/"],
  ["Google Scholar", "https://scholar.google.com/citations?user=4gcYvTQAAAAJ&hl=en"],
];

const navItems = [
  ["Home", "/"],
  ["About", "/about"],
  ["Work", "/work"],
  ["Volunteering", "/volunteering"],
  ["Notes", "/notes"],
  ["Album", "/album"],
  ["Contact", "/contact"],
];

function Mascot() {
  return (
    <div className="hero-art" aria-label="Illustrated portrait of Juhi at her laptop" role="img">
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
        <img className="mascot" src="/__mockup/images/juhi-hero-girl.webp" alt="" />
      </div>
      <img className="hero-owl-badge" src="/__mockup/images/juhi-owl-mail.svg" alt="" aria-hidden="true" />
      <img className="hero-flight" src="/__mockup/images/juhi-owl-flying.svg" alt="" aria-hidden="true" />
      <span className="hero-owl-note" aria-hidden="true">Good ideas<br />are en route</span>
    </div>
  );
}

export function Refined() {
  return (
    <div className="site-shell refined-shell" data-theme="light">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Juhi Dwivedi home">
          <span className="brand-mark" aria-hidden="true">
            <img src="/__mockup/images/juhi-owl-flying.svg" alt="" />
          </span>
          <span className="brand-name">
            Juhi Dwivedi
            <small>portfolio / notebook</small>
          </span>
        </a>
        <nav className="nav" aria-label="Primary navigation">
          {navItems.map(([label, href], index) => (
            <a className={`nav-link ${index === 0 ? "active" : ""}`} href={href} key={href}>{label}</a>
          ))}
          <a className="nav-link talk-link" href="/contact">Let’s talk <ArrowUpRight size={13} aria-hidden="true" /></a>
        </nav>
        <div className="utility" aria-label="Display preferences">
          <button type="button" className="mode-button" aria-label="Switch to dark mode">
            <Sun size={13} aria-hidden="true" /><span>light</span>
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
        <section className="page hero refined-hero" data-testid="page-home">
          <div className="hero-copy refined-copy">
            <h1>I’m <em><span>Juhi!</span></em></h1>
            <p className="lead">Software engineer, researcher, educator, and community-minded builder.</p>
            <div className="actions">
              <a className="button primary" href="/work">See the work <ArrowUpRight size={15} aria-hidden="true" /></a>
              <a className="button secondary" href="/about">A little about me</a>
            </div>
            <p className="question-note">
              <span className="question-mark" aria-hidden="true">?</span>
              <span>Have a good question? I’d love to hear it.</span>
            </p>
            <div className="socials" aria-label="Public profiles">
              {profiles.map(([label, href]) => (
                <a key={label} href={href} target="_blank" rel="noreferrer">
                  {label} <ExternalLink size={11} aria-hidden="true" />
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
