import { useState } from "react";
import { ArrowUpRight, ExternalLink, Moon, Sun, Sparkles } from "lucide-react";
import "./_group.css";
import "./MonkeySidekick.css";

const profiles = [
  ["LinkedIn", "https://www.linkedin.com/in/juhi-dwivedi"],
  ["GitHub", "https://github.com/Inconsequential-24"],
  ["LeetCode", "https://leetcode.com/Juhi_24/"],
  ["Google Scholar", "https://scholar.google.com/citations?user=4gcYvTQAAAAJ&hl=en"],
];

type Theme = "light" | "dark" | "pink";
const themes: Theme[] = ["light", "dark", "pink"];

function MonkeyPeek({ className = "" }: { className?: string }) {
  return (
    <span className={`monkey-peek ${className}`} aria-hidden="true">
      <img src="/__mockup/images/monkey-ui-kit/monkey-avatar-happy.svg" alt="" />
    </span>
  );
}

export function MonkeySidekick() {
  const [theme, setTheme] = useState<Theme>(() => {
    const initial = new URLSearchParams(window.location.search).get("theme");
    return themes.includes(initial as Theme) ? (initial as Theme) : "light";
  });

  return (
    <div className="site-shell monkey-sidekick" data-theme={theme} data-language="en">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Juhi Dwivedi home">
          <span className="brand-mark" aria-hidden="true">J</span>
          <span className="brand-name">Juhi Dwivedi<small>portfolio / notebook</small></span>
        </a>
        <nav className="nav" aria-label="Primary navigation">
          <a className="nav-link active" href="#home">Home</a>
          <a className="nav-link" href="#about">About</a>
          <a className="nav-link" href="#work">Work</a>
          <a className="nav-link" href="#volunteering">Volunteering</a>
          <a className="nav-link" href="#notes">Notes</a>
          <a className="nav-link" href="#album">Album</a>
          <a className="nav-link" href="#contact">Contact</a>
          <a className="nav-link talk-link" href="#contact">Let’s talk <ArrowUpRight size={13} aria-hidden="true" /></a>
        </nav>
        <div className="utility theme-switcher" role="group" aria-label="Compare color themes">
          {themes.map((mode) => (
            <button
              key={mode}
              type="button"
              className={`theme-choice${theme === mode ? " is-active" : ""}`}
              onClick={() => setTheme(mode)}
              aria-pressed={theme === mode}
              aria-label={`Use ${mode} theme`}
            >
              {mode === "light" ? <Sun size={13} aria-hidden="true" /> : mode === "dark" ? <Moon size={13} aria-hidden="true" /> : <Sparkles size={13} aria-hidden="true" />}
              <span>{mode}</span>
            </button>
          ))}
        </div>
      </header>

      <main>
        <section className="page hero sidekick-hero" id="home" data-testid="page-home">
          <div className="hero-copy">
            <div className="kicker">Hello.</div>
            <h1>I’m <em>Juhi!</em></h1>
            <p className="lead">Software engineer, researcher, educator, and community-minded builder.</p>
            <div className="actions">
              <a className="button primary" href="#work">See the work <ArrowUpRight size={16} aria-hidden="true" /></a>
              <a className="button secondary" href="#about">A little about me</a>
            </div>
            <div className="socials" aria-label="Public profiles">
              {profiles.map(([label, href]) => (
                <a key={label} href={href} target="_blank" rel="noreferrer">
                  {label} <ExternalLink size={12} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="hero-art" role="img" aria-label="Illustrated character of Juhi working at a laptop">
            <div className="art-note art-note-top" aria-hidden="true"><span>curiosity, in orbit</span><i /></div>
            <div className="orbit" aria-hidden="true">
              <span className="ring ring-a" />
              <span className="ring ring-b" />
              <span className="ring ring-c" />
              <span className="star-track">
                <span className="star-slot s1"><i /></span><span className="star-slot s2"><i /></span>
                <span className="star-slot s3"><i /></span><span className="star-slot s4"><i /></span><span className="star-slot s5"><i /></span>
              </span>
              <span className="star-track slow">
                <span className="star-slot s6"><i /></span><span className="star-slot s7"><i /></span><span className="star-slot s8"><i /></span>
              </span>
              <img className="mascot" src="/__mockup/images/girl.webp" alt="" />
            </div>
            <div className="monkey-signature" aria-label="A tiny cheerful monkey sidekick">
              <span className="monkey-orbit-dot" aria-hidden="true" />
              <img src="/__mockup/images/monkey-ui-kit/monkey-avatar-happy.svg" alt="" />
              <span className="signature-caption">little sidekick</span>
            </div>
            <div className="art-note art-note-bottom" aria-hidden="true">making room for good ideas <span>✳</span></div>
          </div>
        </section>

        <section className="page portfolio-section about-section" id="about" aria-labelledby="about-title">
          <div className="section-overline">01 / about</div>
          <div className="section-heading">
            <h2 id="about-title">Curiosity is a practice.</h2>
            <p>Software, research, teaching — different ways to keep asking better questions.</p>
          </div>
          <div className="about-note">
            <span className="note-index">A note to self</span>
            <p>Make useful things. Stay interested in the people who use them.</p>
            <MonkeyPeek className="peek-about" />
          </div>
        </section>

        <section className="page portfolio-section work-section" id="work" aria-labelledby="work-title">
          <div className="section-overline">02 / selected work</div>
          <div className="section-heading">
            <h2 id="work-title">Ideas, given a shape.</h2>
            <p>A few ways the questions become something people can use.</p>
          </div>
          <div className="work-board">
            <article className="work-tile tile-engineering">
              <span className="tile-number">01</span>
              <h3>Engineering</h3>
              <p>Thoughtful interfaces, reliable systems, and the details between them.</p>
              <MonkeyPeek className="peek-work-one" />
            </article>
            <article className="work-tile tile-research">
              <span className="tile-number">02</span>
              <h3>Research</h3>
              <p>Following a question far enough to find a useful answer.</p>
            </article>
            <article className="work-tile tile-learning">
              <span className="tile-number">03</span>
              <h3>Learning tools</h3>
              <p>Small tools that make the next step feel possible.</p>
              <MonkeyPeek className="peek-work-three" />
            </article>
          </div>
        </section>

        <section className="page portfolio-section mentoring-section" id="volunteering" aria-labelledby="mentoring-title">
          <div className="mentoring-card">
            <MonkeyPeek className="peek-mentoring" />
            <div>
              <div className="section-overline">03 / community</div>
              <h2 id="mentoring-title">Good questions travel.</h2>
              <p>Mentoring 180+ mentees through DSA, internships, and project work.</p>
              <a className="inline-link" href="https://unstop.com/mentor/juhi24?ref=sMx5Yok" target="_blank" rel="noreferrer">
                Find me on Unstop <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
            <div className="mentoring-count" aria-label="More than 180 mentees">
              <strong>180<span>+</span></strong>
              <span>mentees</span>
            </div>
          </div>
        </section>

        <section className="page portfolio-section notes-section" id="notes" aria-labelledby="notes-title">
          <MonkeyPeek className="peek-notes" />
          <div className="section-overline">04 / field notes</div>
          <div className="notes-line">
            <h2 id="notes-title">Learning in public.</h2>
            <p>Research notes, small discoveries, and the occasional useful rabbit hole.</p>
            <a className="inline-link" href="#album">Browse the notebook <ArrowUpRight size={14} aria-hidden="true" /></a>
          </div>
        </section>

        <section className="page portfolio-section album-section" id="album" aria-labelledby="album-title">
          <div className="section-overline">05 / keepsakes</div>
          <div className="album-panel">
            <div>
              <h2 id="album-title">A little proof of life.</h2>
              <p>Talks, experiments, kind people, and the moments that stay in the margins.</p>
            </div>
            <MonkeyPeek className="peek-album" />
            <span className="album-mark" aria-hidden="true">J / 24</span>
          </div>
        </section>

        <section className="page portfolio-section contact-section" id="contact" aria-labelledby="contact-title">
          <div className="contact-card">
            <MonkeyPeek className="peek-contact" />
            <div className="section-overline">06 / contact</div>
            <h2 id="contact-title">Have a good question?</h2>
            <p>I’m always glad to hear from thoughtful builders, researchers, and curious people.</p>
            <a className="button primary" href="mailto:juhiwivedi73@gmail.com">
              Write me a note <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>Juhi Dwivedi — a small, living notebook.</span>
        <span>Built with care, kept honest.</span>
      </footer>
    </div>
  );
}
