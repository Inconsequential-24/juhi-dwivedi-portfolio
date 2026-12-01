import { useState } from "react";
import { ArrowUpRight, ExternalLink, Moon, Sun, Star, X } from "lucide-react";
import "./_group.css";
import "./PastelMemphis.css";

type Theme = "light" | "dark" | "pink";

type AlbumItem = {
  category: string;
  title: string;
  detail: string;
  href: string;
  tint: string;
};

const profiles = [
  ["LinkedIn", "https://www.linkedin.com/in/juhi-dwivedi"],
  ["GitHub", "https://github.com/Inconsequential-24"],
  ["LeetCode", "https://leetcode.com/Juhi_24/"],
  ["Google Scholar", "https://scholar.google.com/citations?user=4gcYvTQAAAAJ&hl=en"],
];

const experience = [
  {
    name: "Wordsworth AI",
    role: "Software Engineer Intern",
    period: "Mar — Jun 2024",
    detail: "Reusable Shopify components in Liquid, Figma-led systems, and careful evaluation of AI tools for e-commerce.",
    link: "https://www.getwordsworth.ai/",
    label: "Commerce / AI",
    tint: "coral",
  },
  {
    name: "Avaomme",
    role: "Web Development Intern",
    period: "Jan 2023 — Jun 2024",
    detail: "PHP and Agile delivery across a hospital CMS and IIT Bombay’s Climate IDP project.",
    link: "https://www.climate.iitb.ac.in/",
    label: "Web / Climate",
    tint: "mint",
  },
  {
    name: "Research & Development Establishment",
    role: "Research Intern",
    period: "Research notes",
    detail: "A hands-on stretch of research, experiments, and learning to trust the evidence.",
    link: "https://www.indiascienceandtechnology.gov.in/organisations/ministry-and-departments/defence-research-and-development-organisation-drdo-govt-india/instruments-research-development-establishment-irde",
    label: "Research",
    tint: "gold",
  },
];

const albumItems: AlbumItem[] = [
  {
    category: "Featured / IIT Patna",
    title: "A future with room to build",
    detail: "A quick look at the people, projects, and possibility behind a life in tech.",
    href: "https://www.facebook.com/iitpatnacepqip/videos/experience-the-future-of-tech-at-iit-patna-ever-wondered-what-its-like-to-balanc/1015179270873308/",
    tint: "mint",
  },
  {
    category: "Talks / Amity",
    title: "Curiosity takes the stage",
    detail: "A campus conversation about AI, ideas, and what comes next.",
    href: "https://www.amity.edu/lucknow/aie/event-detail-normal.aspx?mpgid=114&pgidtrail=115&typeId=2&EventsId=15081",
    tint: "gold",
  },
  {
    category: "Press / Times of India",
    title: "Mukta, in the headlines",
    detail: "A student-built oral cancer detection project gets a closer look.",
    href: "https://timesofindia.indiatimes.com/city/allahabad/amity-students-develop-mukta-to-detect-oral-cancer/articleshow/119221255.cms",
    tint: "coral",
  },
  {
    category: "Talks / LinkedIn",
    title: "Small ideas, shared out loud",
    detail: "A note from the speaking and community chapter of the notebook.",
    href: "https://www.linkedin.com/feed/update/urn:li:share:7383033486313660416/",
    tint: "pink",
  },
  {
    category: "Talks / Instagram",
    title: "A little stage time",
    detail: "A saved moment from a conversation worth carrying forward.",
    href: "https://www.instagram.com/p/Deturp2jF4A/",
    tint: "mint",
  },
  {
    category: "Elsewhere / ResearchGate",
    title: "The paper trail",
    detail: "Research profiles, citations, and the work that keeps asking questions.",
    href: "https://www.researchgate.net/profile/Juhi-Dwivedi",
    tint: "gold",
  },
];

const owlAsset = (name: string) =>
  `/__mockup/images/pastel-memphis-owl-${name.endsWith(".svg") ? name : `${name}.svg`}`;

function Mascot() {
  return (
    <div className="hero-art" aria-label="Juhi’s illustrated world, with a little owl carrying a letter" role="img">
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
      <img className="hero-owl" src={owlAsset("owl-mail-mascot.svg")} alt="" />
      <span className="owl-note" aria-hidden="true">Good ideas<br />are en route</span>
      <img className="hero-flight" src={owlAsset("owl-flying.svg")} alt="" />
    </div>
  );
}

export function JuhiPortfolioThemeCopy0GXlNqg6() {
  const [theme, setTheme] = useState<Theme>(() => {
    const requestedTheme = new URLSearchParams(window.location.search).get("theme");
    return requestedTheme === "dark" || requestedTheme === "pink" ? requestedTheme : "light";
  });
  const [readable, setReadable] = useState(false);
  const [preview, setPreview] = useState<AlbumItem | null>(null);

  const cycleTheme = () => {
    setTheme((current) => current === "light" ? "dark" : current === "dark" ? "pink" : "light");
  };

  return (
    <div className="site-shell" data-theme={theme} data-readable={readable} data-language="en">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Juhi Dwivedi home">
          <span className="brand-mark brand-owl" aria-hidden="true">
            <img src={owlAsset("owl-flying.svg")} alt="" />
          </span>
          <span className="brand-name">
            Juhi Dwivedi
            <small>portfolio / notebook</small>
          </span>
        </a>
        <nav className="nav" aria-label="Primary navigation">
          <a className="nav-link active" href="#home">Home</a>
          <a className="nav-link" href="#about">About</a>
          <a className="nav-link" href="#work">Work</a>
          <a className="nav-link" href="#volunteering">Mentorship</a>
          <a className="nav-link" href="#notes">Notes</a>
          <a className="nav-link" href="#album">Album</a>
          <a className="nav-link" href="#contact">Contact</a>
          <a className="nav-link talk-link" href="#contact">
            Let’s talk <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </nav>
        <div className="utility" aria-label="Display preferences">
          <button
            type="button"
            className="mode-button"
            onClick={cycleTheme}
            aria-label={`Switch from ${theme} to the next colour theme`}
          >
            {theme === "light" ? <Sun size={14} aria-hidden="true" /> : theme === "dark" ? <Moon size={14} aria-hidden="true" /> : <Star size={14} aria-hidden="true" />}
            <span>{theme}</span>
          </button>
          <button
            type="button"
            className="readable-button"
            aria-pressed={readable}
            onClick={() => setReadable((value) => !value)}
          >
            {readable ? "Comfy" : "Readable"}
          </button>
          <span className="language-chip" aria-label="Current language: English">EN</span>
        </div>
      </header>

      <main>
        <section className="page hero" id="home" data-testid="page-home">
          <div className="hero-copy">
            <div className="kicker">Hello, fellow curious human.</div>
            <h1>I’m <em><span>Juhi!</span></em></h1>
            <p className="lead">
              Software engineer, researcher, educator, and community-minded builder.
            </p>
            <p className="hero-strapline">Making things useful, then asking what else they could become.</p>
            <div className="actions">
              <a className="button primary" href="#work">
                See the work <ArrowUpRight size={16} aria-hidden="true" />
              </a>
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
          <Mascot />
          <div className="hero-index" aria-hidden="true"><span>01</span> / a living notebook</div>
        </section>

        <section className="folio-section about-section" id="about">
          <img className="section-owl about-owl" src={owlAsset("owl-peeking-left.svg")} alt="" />
          <div className="section-kicker">01 / The person</div>
          <div className="about-copy">
            <h2>Good questions<br />make better maps.</h2>
            <p>
              I move between software, research, and the communities that make both matter.
              I like work with a clear purpose, a little room to experiment, and people who
              are generous with what they know.
            </p>
            <p className="about-aside">
              This is the short version. The longer one is written in projects, open tabs,
              late-night notes, and the occasional very enthusiastic whiteboard.
            </p>
          </div>
          <div className="about-footer">
            <span>Software, research, education — with people at the centre.</span>
            <span className="about-stamp"><img src={owlAsset("owl-flying.svg")} alt="" /> always in flight</span>
          </div>
        </section>

        <section className="folio-section work-section" id="work">
          <div className="section-head">
            <div className="section-kicker">02 / Work, in chapters</div>
            <h2>Things with names.</h2>
            <p>Places where curiosity turned into something people could use.</p>
          </div>
          <div className="experience-list">
            {experience.map((item, index) => (
              <a
                className={`experience-row ${item.tint}`}
                href={item.link}
                key={item.name}
                target="_blank"
                rel="noreferrer"
              >
                <span className="experience-number">0{index + 1}</span>
                <span className="experience-main">
                  <span className="experience-label">{item.label} <span>·</span> {item.period}</span>
                  <strong>{item.name}</strong>
                  <span className="experience-role">{item.role}</span>
                </span>
                <span className="experience-detail">{item.detail}</span>
                <span className="experience-arrow" aria-hidden="true"><ArrowUpRight size={20} /></span>
              </a>
            ))}
          </div>
          <img className="work-flight" src={owlAsset("owl-flying.svg")} alt="" />
        </section>

        <section className="folio-section project-section" id="projects">
          <div className="project-copy">
            <div className="section-kicker">03 / Projects, separately</div>
            <h2>A small study in<br /><em>sticking together.</em></h2>
            <p>
              <strong>StudyBuddy</strong> is a student-first learning project: a little
              structure for focused study, with space for shared momentum.
            </p>
            <div className="project-links">
              <a className="text-link" href="https://juhidwivedi.online" target="_blank" rel="noreferrer">
                Visit the project <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a className="text-link" href="https://claude.ai/artifact/WPqcimWHK8rX3R9NYW4jtk#slide-3dd33bdac6c2" target="_blank" rel="noreferrer">
                Open the deck <ExternalLink size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="project-art">
            <img className="night-scholar-card" src={owlAsset("card-night-scholar.svg")} alt="Owl scholar card from the Owl Post UI kit" />
            <span className="project-note">one more chapter<br />before bed</span>
            <img className="project-peek" src={owlAsset("owl-peeking-right.svg")} alt="" />
          </div>
        </section>

        <section className="folio-section mentorship-section" id="volunteering">
          <div className="mentorship-card">
            <div className="section-kicker">04 / People make the work</div>
            <div className="mentorship-content">
              <div className="mentorship-number">180<span>+</span></div>
              <div>
                <h2>Good advice travels.</h2>
                <p>
                  I’ve mentored more than 180 mentees — through the first question,
                  the next step, and the moment the answer finally clicks.
                </p>
                <a className="button secondary" href="https://unstop.com/mentor/juhi24?ref=sMx5Yok" target="_blank" rel="noreferrer">
                  Find me on Unstop <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
            <img className="mentorship-owl" src={owlAsset("owl-mail-mascot.svg")} alt="" />
            <img className="mentorship-progress" src={owlAsset("progress-bar-owl.svg")} alt="" />
            <span className="mentorship-caption">a little further, together</span>
          </div>
        </section>

        <section className="folio-section album-section" id="album">
          <div className="section-head album-heading">
            <div className="section-kicker">05 / The album</div>
            <h2>Little moments,<br />kept in the margins.</h2>
            <p>Talks, stories, and places where the work met the world.</p>
          </div>
          <div className="album-grid">
            {albumItems.map((item, index) => (
              <article className={`album-placard ${item.tint}`} key={item.title}>
                <div className="placard-top">
                  <span>{item.category}</span>
                  <span>0{index + 1}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
                <button type="button" className="preview-button" onClick={() => setPreview(item)}>
                  Preview this placard <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
          <img className="album-owl" src={owlAsset("owl-peeking-bottom.svg")} alt="" />
        </section>

        <section className="folio-section notes-section" id="notes">
          <div className="note-paper">
            <div className="note-topline"><span>from the reading room</span><span>06 / notes</span></div>
            <img className="notes-owl" src={owlAsset("owl-peeking-left.svg")} alt="" />
            <blockquote>
              <span className="quote-label">A useful spell, honestly.</span>
              <p>“Me! Books! And cleverness! There are more important things—friendship and bravery.”</p>
              <cite>— Hermione Granger</cite>
            </blockquote>
            <a className="text-link" href="https://www.researchgate.net/profile/Juhi-Dwivedi" target="_blank" rel="noreferrer">
              Follow the paper trail <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>
          <img className="notes-alert" src={owlAsset("alert-owl-post.svg")} alt="New owl post notification" />
        </section>

        <section className="folio-section contact-section" id="contact">
          <div className="contact-copy">
            <div className="section-kicker">07 / A note, by owl</div>
            <h2>Good things<br />start with hello.</h2>
            <p>For thoughtful questions, kind collaborations, or a very good book recommendation.</p>
            <a className="button primary" href="mailto:juhidwivedi73@gmail.com">
              Email Juhi <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <span className="contact-email">juhidwivedi73@gmail.com</span>
          </div>
          <a
            className="owl-mail-preview"
            href="mailto:juhidwivedi73@gmail.com"
            aria-label="Send Juhi an email"
          >
            <img src={owlAsset("hero-banner.svg")} alt="Send magical owl post" />
          </a>
          <img className="contact-peek" src={owlAsset("owl-peeking-right.svg")} alt="" />
        </section>
      </main>

      <footer className="footer">
        <span>Juhi Dwivedi — a small, living notebook.</span>
        <a href="#home">Back to the beginning ↑</a>
        <span>Built with care, kept honest.</span>
      </footer>

      {preview && (
        <div className="preview-backdrop" role="presentation" onClick={() => setPreview(null)}>
          <div className="preview-dialog" role="dialog" aria-modal="true" aria-labelledby="preview-title" onClick={(event) => event.stopPropagation()}>
            <button className="preview-close" type="button" aria-label="Close preview" onClick={() => setPreview(null)}>
              <X size={18} aria-hidden="true" />
            </button>
            <div className="section-kicker">{preview.category}</div>
            <h2 id="preview-title">{preview.title}</h2>
            <p>{preview.detail}</p>
            <a className="button primary" href={preview.href} target="_blank" rel="noreferrer">
              Open the original <ExternalLink size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
