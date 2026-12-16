import { createContext, useContext, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowUpRight,
  ExternalLink,
  HeartHandshake,
  Mail,
  Moon,
  Send,
  Sparkles,
  Sun,
} from 'lucide-react';
import { Link, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
type ContactMessageInput = { name: string; email: string; message: string; website?: string };
type CvRequestInput = { email: string; reason?: string; website?: string };

// Formspree form IDs are public (they appear in the form endpoint), so a default is safe to commit.
const FORMSPREE_ID = (import.meta.env.VITE_FORMSPREE_ID as string | undefined) || 'xgayzzbl';

async function postToFormspree(subject: string, fields: Record<string, string | undefined>): Promise<{ sent: boolean }> {
  if (fields.website) return { sent: true }; // honeypot filled: pretend success, send nothing
  if (!FORMSPREE_ID) throw new Error('VITE_FORMSPREE_ID is not set');
  const { website: _website, ...data } = fields;
  const response = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ _subject: subject, ...data }),
  });
  return { sent: response.ok };
}

const submitContactMessage = (m: ContactMessageInput) => postToFormspree('Portfolio contact message', { ...m });
const submitCvRequest = (r: CvRequestInput) => postToFormspree('Portfolio CV request', { ...r });
import NotFound from '@/pages/not-found';
import girlUrl from '@/assets/girl.webp';
import portfolioLinks from '@/data/work-links.json';
import { updatePageMetadata } from '@/lib/seo';
import '@/index.css';
import '@/theme-memphis.css';

const workLinks = portfolioLinks.work;
const socialLinks = portfolioLinks.profiles;
const mediaGroups = portfolioLinks.about.mediaGroups;
type MediaLink = (typeof mediaGroups)[number]['links'][number];
const owlAsset = (fileName: string) =>
  `${import.meta.env.BASE_URL}owl-post-ui-kit/${fileName}`;
const routeOwls: Record<string, { fileName: string; pose: string }> = {
  '/about': { fileName: 'owl-peeking-left.svg', pose: 'peek-left' },
  '/work': { fileName: 'owl-peeking-right.svg', pose: 'peek-right' },
  '/volunteering': { fileName: 'owl-peeking-right.svg', pose: 'peek-right' },
  '/notes': { fileName: 'owl-peeking-bottom.svg', pose: 'peek-bottom' },
  '/album': { fileName: 'owl-peeking-right.svg', pose: 'peek-right' },
  '/contact': { fileName: 'owl-peeking-left.svg', pose: 'peek-left-contact' },
};

type Theme = 'light' | 'dark' | 'pink';
type Language = 'en' | 'hi' | 'bn' | 'kn' | 'ta' | 'te' | 'mr';
type Preferences = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  readable: boolean;
  setReadable: (readable: boolean) => void;
  language: Language;
  setLanguage: (language: Language) => void;
};

const languages: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
  { value: 'bn', label: 'বাংলা' },
  { value: 'kn', label: 'ಕನ್ನಡ' },
  { value: 'ta', label: 'தமிழ்' },
  { value: 'te', label: 'తెలుగు' },
  { value: 'mr', label: 'मराठी' },
];

const copy: Record<Language, Record<string, string>> = {
  en: { home: 'Home', about: 'About', work: 'Work', volunteering: 'Volunteering', notes: 'Notes', album: 'Album', contact: 'Contact', talk: 'Let’s talk', intro: 'Software engineer, researcher, educator, and community-minded builder.', greeting: 'Hello, fellow curious human.' },
  hi: { home: 'होम', about: 'परिचय', work: 'काम', volunteering: 'स्वयंसेवा', notes: 'नोट्स', album: 'एल्बम', contact: 'संपर्क', talk: 'बात करें', intro: 'सॉफ्टवेयर इंजीनियर, शोधकर्ता, शिक्षिका और समुदाय के लिए काम करने वाली बिल्डर।', greeting: 'नमस्ते, जिज्ञासु साथी।' },
  bn: { home: 'হোম', about: 'পরিচিতি', work: 'কাজ', volunteering: 'স্বেচ্ছাসেবা', notes: 'নোটস', album: 'অ্যালবাম', contact: 'যোগাযোগ', talk: 'কথা বলি', intro: 'সফটওয়্যার ইঞ্জিনিয়ার, গবেষক, শিক্ষিকা এবং সম্প্রদায়ের জন্য কাজ করা নির্মাতা।', greeting: 'হ্যালো, কৌতূহলী বন্ধু।' },
  kn: { home: 'ಹೋಮ್', about: 'ನನ್ನ ಬಗ್ಗೆ', work: 'ಕೆಲಸ', volunteering: 'ಸ್ವಯಂಸೇವೆ', notes: 'ಟಿಪ್ಪಣಿಗಳು', album: 'ಆಲ್ಬಮ್', contact: 'ಸಂಪರ್ಕ', talk: 'ಮಾತನಾಡೋಣ', intro: 'ಸಾಫ್ಟ್‌ವೇರ್ ಎಂಜಿನಿಯರ್, ಸಂಶೋಧಕಿ, ಶಿಕ್ಷಕಿ ಮತ್ತು ಸಮುದಾಯಮುಖಿ ಬಿಲ್ಡರ್.', greeting: 'ನಮಸ್ಕಾರ, ಕುತೂಹಲದ ಸ್ನೇಹಿತ.' },
  ta: { home: 'முகப்பு', about: 'என்னைப் பற்றி', work: 'பணி', volunteering: 'தன்னார்வம்', notes: 'குறிப்புகள்', album: 'ஆல்பம்', contact: 'தொடர்பு', talk: 'பேசலாம்', intro: 'மென்பொருள் பொறியாளர், ஆராய்ச்சியாளர், கல்வியாளர் மற்றும் சமூகத்தை நினைக்கும் உருவாக்குநர்.', greeting: 'வணக்கம், ஆர்வமுள்ள நண்பரே.' },
  te: { home: 'హోమ్', about: 'నా గురించి', work: 'పని', volunteering: 'స్వచ్ఛంద సేవ', notes: 'నోట్స్', album: 'ఆల్బమ్', contact: 'సంప్రదింపు', talk: 'మాట్లాడుదాం', intro: 'సాఫ్ట్‌వేర్ ఇంజనీర్, పరిశోధకురాలు, విద్యావేత్త మరియు సమాజాన్ని పట్టించుకునే బిల్డర్.', greeting: 'నమస్కారం, ఆసక్తిగల మిత్రమా.' },
  mr: { home: 'मुख्यपृष्ठ', about: 'माझ्याबद्दल', work: 'काम', volunteering: 'स्वयंसेवा', notes: 'नोंदी', album: 'अल्बम', contact: 'संपर्क', talk: 'बोलूया', intro: 'सॉफ्टवेअर अभियंता, संशोधक, शिक्षिका आणि समुदायाची काळजी घेणारी बिल्डर.', greeting: 'नमस्कार, जिज्ञासू मित्रा.' },
};

const navItems = [
  { href: '/', key: 'home' },
  { href: '/about', key: 'about' },
  { href: '/work', key: 'work' },
  { href: '/volunteering', key: 'volunteering' },
  { href: '/notes', key: 'notes' },
  { href: '/album', key: 'album' },
  { href: '/contact', key: 'contact' },
];

function usePreferenceState(): Preferences {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('juhi-theme') as Theme | null;
    if (saved) return saved;
    return 'light';
  });
  const [readable, setReadable] = useState(() => localStorage.getItem('juhi-readable') === 'true');
  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem('juhi-language') as Language) || 'en');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('juhi-theme', theme);
  }, [theme]);
  useEffect(() => {
    document.documentElement.classList.toggle('readable', readable);
    localStorage.setItem('juhi-readable', String(readable));
  }, [readable]);
  useEffect(() => localStorage.setItem('juhi-language', language), [language]);

  return { theme, setTheme, readable, setReadable, language, setLanguage };
}

const PreferencesContext = createContext<Preferences | null>(null);

function PreferencesProvider({ children }: { children: ReactNode }) {
  const preferences = usePreferenceState();
  return <PreferencesContext.Provider value={preferences}>{children}</PreferencesContext.Provider>;
}

function usePreferences() {
  const preferences = useContext(PreferencesContext);
  if (!preferences) throw new Error('PreferencesProvider is missing');
  return preferences;
}

function useReadingRuler(readable: boolean) {
  useEffect(() => {
    if (!readable) return;
    const moveRuler = (event: PointerEvent) => document.documentElement.style.setProperty('--ruler-y', `${event.clientY - 15}px`);
    window.addEventListener('pointermove', moveRuler);
    return () => window.removeEventListener('pointermove', moveRuler);
  }, [readable]);
}

function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const preferences = usePreferences();
  useReadingRuler(preferences.readable);
  const routeOwl = routeOwls[location];
  const [routeOwlOpen, setRouteOwlOpen] = useState(false);
  const { theme, setTheme, readable, setReadable, language, setLanguage } = preferences;
  const t = (key: string) => copy[language][key] || copy.en[key] || key;
  const nextTheme: Theme = theme === 'light' ? 'dark' : theme === 'dark' ? 'pink' : 'light';

  useEffect(() => {
    setRouteOwlOpen(false);
  }, [location]);

  return (
    <div className="site-shell" data-theme={theme} data-language={language}>
      <a
        className="skip-link"
        href="#main-content"
        data-testid="link-skip-content"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById('main-content');
          if (!main) return;
          window.history.replaceState(null, '', '#main-content');
          main.focus({ preventScroll: true });
          main.scrollIntoView({ behavior: 'instant', block: 'start' });
        }}
      >
        Skip to main content
      </a>
      <div className="readable-ruler" style={{ top: 'var(--ruler-y, 40%)' }} aria-hidden="true" />
      <header className="topbar">
        <Link href="/" className="brand" data-testid="link-brand" aria-label="Juhi Dwivedi home">
          <span className="brand-mark brand-owl" aria-hidden="true">
            <img src={owlAsset('owl-flying.svg')} alt="" />
          </span>
          <span className="brand-name">Juhi Dwivedi<small>portfolio / notebook</small></span>
        </Link>
        <nav className="nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={`nav-link ${location === item.href ? 'active' : ''}`} aria-current={location === item.href ? 'page' : undefined} data-testid={`link-nav-${item.key}`}>
              {t(item.key)}
            </Link>
          ))}
          <Link href="/contact" className="nav-link talk-link" data-testid="link-nav-talk">{t('talk')} <ArrowUpRight size={13} aria-hidden="true" /></Link>
        </nav>
        <div className="utility" aria-label="Display preferences">
          <button type="button" className="mode-button" onClick={() => setTheme(nextTheme)} data-testid="button-theme" aria-label={`Switch to ${nextTheme} mode`}>
            {theme === 'light' ? <Sun size={14} aria-hidden="true" /> : theme === 'dark' ? <Moon size={14} aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />}
            <span>{theme}</span>
          </button>
          <button type="button" className="readable-button" onClick={() => setReadable(!readable)} data-testid="button-readable" aria-pressed={readable}>
            {readable ? 'Readable on' : 'Readable'}
          </button>
          <label>
            <span className="sr-only">Language</span>
            <select className="lang-select" value={language} onChange={(event) => setLanguage(event.target.value as Language)} data-testid="select-language" aria-label="Choose language">
              {languages.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
        </div>
      </header>
      <main id="main-content" key={location} tabIndex={-1}>{children}</main>
      {routeOwl && (
        <button
          type="button"
          className={`route-owl route-owl-${routeOwl.pose}${routeOwlOpen ? ' is-open' : ''}`}
          aria-label={routeOwlOpen ? 'Hide page owl' : 'Reveal page owl'}
          aria-expanded={routeOwlOpen}
          onClick={() => setRouteOwlOpen((open) => !open)}
        >
          <img src={owlAsset(routeOwl.fileName)} alt="" aria-hidden="true" />
        </button>
      )}
      <footer className="footer">
        <span>Juhi Dwivedi — a small, living notebook.</span>
        <span>Built with care, kept honest.</span>
      </footer>
    </div>
  );
}

function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="section-head">
      <div><div className="kicker">{eyebrow}</div><h1>{title}</h1></div>
      <p>{description}</p>
    </div>
  );
}

function Mascot() {
  return (
    <div className="hero-art" aria-label="Illustrated character of Juhi working at a laptop" role="img">
      <div className="orbit" aria-hidden="true">
        <span className="ring ring-a" />
        <span className="ring ring-b" />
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
        <img className="mascot" src={girlUrl} alt="" />
      </div>
      <img className="hero-owl-badge" src={owlAsset('owl-mail-mascot.svg')} alt="" aria-hidden="true" />
      <img className="hero-flight" src={owlAsset('owl-flying.svg')} alt="" aria-hidden="true" />
      <span className="hero-owl-note hero-owl-note-top" aria-hidden="true">Curiosity<br />at work</span>
      <span className="hero-owl-note" aria-hidden="true">Good ideas<br />are en route</span>
    </div>
  );
}

function Home() {
  const [, setLocation] = useLocation();
  const { language } = usePreferences();
  const t = (key: string) => copy[language][key] || copy.en[key] || key;
  return (
    <section className="page hero" data-testid="page-home">
      <div className="hero-copy">
        <div className="kicker hero-greeting">{t('greeting')}</div>
        <h1 className="hero-name"><span className="hero-name-intro">I’m</span><em><span>Juhi!</span></em></h1>
        <p className="lead">{t('intro')}</p>
        <div className="actions">
          <button type="button" className="button primary" onClick={() => setLocation('/work')} data-testid="button-home-work">See the work <ArrowUpRight size={16} /></button>
          <button type="button" className="button secondary" onClick={() => setLocation('/about')} data-testid="button-home-about">A little about me</button>
        </div>
        <div className="socials" aria-label="Public profiles">
          {socialLinks.map((item) => <a key={item.label} href={item.href} target="_blank" rel="noreferrer" data-testid={`link-social-${item.label.toLowerCase().replace(' ', '-')}`}>{item.label} <ExternalLink size={12} aria-hidden="true" /></a>)}
        </div>
      </div>
      <Mascot />
    </section>
  );
}

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer">{children} <ArrowUpRight size={13} aria-hidden="true" /></a>;
}

function About() {
  return (
    <section className="page" data-testid="page-about">
      <PageIntro eyebrow="01 / about" title="The long version." description="“I hope you’re pleased with yourselves. We could all have been killed — or worse, expelled!” — Hermione Granger." />
      <div className="split">
        <div className="prose">
          <p>Software engineer building AI-driven systems and scalable data infrastructure, across AI/ML, data engineering, backend development, cloud platforms, and distributed systems.</p>
          <p>M.Tech. student in Computer Science and Engineering at IIT Patna. Gold medalist from Amity University, and a development engineer most recently at AlgoSec.</p>
        </div>
        <dl className="notebook-list">
          <div className="notebook-row"><dt>Education</dt><dd>
            <strong>M.Tech. CS&amp;E, IIT Patna</strong>9.70 CGPA · 2025–27
            <strong>B.Tech. CS&amp;E (Hons. AI &amp; ML), Amity University UP</strong>9.38 CGPA · 2021–2025
            <strong>Senior Secondary (PCBM), CBSE</strong>94% · 2019
          </dd></div>
          <div className="notebook-row"><dt>Research</dt><dd>
            <strong>Publications</strong>
            {portfolioLinks.about.research.map((link) => <Ext key={link.href} href={link.href}>{link.label}</Ext>)}
            <strong>Patents</strong>
            {portfolioLinks.about.patents.map((link) => <Ext key={link.href} href={link.href}>{link.label}</Ext>)}
          </dd></div>
          <div className="notebook-row"><dt>Recognition</dt><dd>
            {portfolioLinks.about.recognition.slice(0, 3).map((link) => <Ext key={link.href} href={link.href}>{link.label}</Ext>)}
            <span>eLitmus PH score 98.43%</span>
            {portfolioLinks.about.recognition.slice(3).map((link) => <Ext key={link.href} href={link.href}>{link.label}</Ext>)}
          </dd></div>
          {mediaGroups.map((group) => (
            <div className="notebook-row" key={group.title}><dt>{group.title}</dt><dd>
              {group.links.map((link) => <Ext key={link.href} href={link.href}>{link.label}</Ext>)}
            </dd></div>
          ))}
          <div className="notebook-row"><dt>Programs</dt><dd>
            <span>University merit scholarship, 100%</span>
            <span>Grow With Google scholarship</span>
            <span>Amazon WOW member</span>
            <span>Codess.cafe mentee</span>
            <span>Code; Without Barriers (Microsoft) mentee</span>
            <span>AnitaB.org student member</span>
          </dd></div>
          <div className="notebook-row"><dt>Certificates</dt><dd>
            {portfolioLinks.about.certificates.map((link) => <Ext key={link.href} href={link.href}>{link.label}</Ext>)}
          </dd></div>
          <div className="notebook-row"><dt>Toolkit</dt><dd>
            <strong>Languages</strong>Java, Python, C/C++, JavaScript/TypeScript, SQL
            <strong>Backend</strong>Node.js, Spring Boot, Flask, Django, REST, microservices, Kafka
            <strong>Cloud</strong>AWS, Azure, Kubernetes, Jenkins, Docker, Linux
            <strong>AI/ML</strong>CNNs, YOLO, XGBoost, OpenAI embeddings, computer vision, signal processing
          </dd></div>
        </dl>
      </div>
      <CvRequestForm className="cv-request-about" />
    </section>
  );
}

function CvRequestForm({ className }: { className: string }) {
  const titleId = useId();
  const emailId = useId();
  const reasonId = useId();
  const websiteId = useId();
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const request: CvRequestInput = {
      email: String(formData.get('email') ?? '').trim(),
      reason: String(formData.get('reason') ?? '').trim(),
      website: String(formData.get('website') ?? ''),
    };

    setSubmitting(true);
    setSent(false);
    setStatus('Sending your request…');
    try {
      const result = await submitCvRequest(request);
      if (!result.sent) {
        setStatus('Your request couldn’t be sent. Please try again.');
        return;
      }
      form.reset();
      setSent(true);
      setStatus('Thank you — Juhi will send her CV over to you soon!');
    } catch {
      setStatus('Your request couldn’t be delivered right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={`cv-request ${className}`} aria-labelledby={titleId}>
      <h2 id={titleId}>Request Juhi’s CV</h2>
      <p>Your email is required; a reason for your request is optional.</p>
      <form className="cv-request-form" onSubmit={onSubmit} aria-label="Request Juhi’s CV">
        <div className="field">
          <label htmlFor={emailId}>Your email</label>
          <input id={emailId} name="email" type="email" required maxLength={254} autoComplete="email" data-testid="input-cv-request-email" />
        </div>
        <div className="field">
          <label htmlFor={reasonId}>Reason <span>(optional)</span></label>
          <textarea id={reasonId} name="reason" maxLength={2000} data-testid="textarea-cv-request-reason" />
        </div>
        <div className="honeypot" aria-hidden="true">
          <label htmlFor={websiteId}>Website</label>
          <input id={websiteId} name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <div className={`cv-request-status ${sent ? 'is-sent' : ''}`} aria-live="polite" role="status" data-testid="status-cv-request">
          {status}
        </div>
        <button type="submit" className="button primary" disabled={submitting} data-testid="button-submit-cv-request">
          {submitting ? 'Sending request…' : 'Request CV'} <ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}

function WorkLink({ label, href, testId }: { label: string; href: string; testId?: string }) {
  return (
    <a className="button secondary" href={href} target="_blank" rel="noreferrer" data-testid={testId}>
      {label} <ArrowUpRight size={15} />
    </a>
  );
}
function Work() {
  return (
    <section className="page" data-testid="page-work">
      <PageIntro eyebrow="02 / work" title="Things with names." description="Every world starts with a choice. Here are a few I chose to build." />
      <div className="work-group" data-testid="work-experience">
        <h2 className="work-group-title">Experience</h2>
        <div className="work-list">
          <article className="work-item"><span className="work-index">01 / AlgoSec · Oct 2025 – Sep 2026</span><h3>Development Engineer</h3><p>ACE Network Analyzer Core: journal and risk analysis on AWS, Azure, and GCP. Kafka workflows across MS-Metro, Security Manager, and Device Manager. 50+ end-to-end tests and 7 releases on Kubernetes and Jenkins.</p><WorkLinks links={workLinks.experience.algosec} /></article>
          <article className="work-item"><span className="work-index">02 / Natfirst · Feb 2025 – Sep 2025</span><h3>Data Engineer</h3><p>Core AI/ML work on TruthIn, an Android app with 1M+ users. A YOLOv11 auto-crop model (98% mAP@50, 2.51 ms) and a recommendation system at 95.73% Top-1 accuracy, trained through SageMaker, EC2, and S3.</p><WorkLinks links={workLinks.experience.natfirst} /></article>
          <article className="work-item"><span className="work-index">03 / DRDO IRDE · Jun 2024 – Jan 2025</span><h3>Research Intern</h3><p>Flask tooling for geometric aberration correction in hyperspectral satellite images, cutting manual processing by 95%. Annotation for an AI landmine-detection effort with IIT Hyderabad.</p><WorkLinks links={workLinks.experience.irde} /></article>
          <article className="work-item"><span className="work-index">04 / Wordsworth AI · Mar 2024 – Jun 2024</span><h3>Software Engineer Intern</h3><p>Built reusable Shopify components in Liquid, translating Figma design systems into scalable storefront experiences. Evaluated and tested AI tools to streamline e-commerce web development.</p><WorkLinks links={workLinks.experience.wordsworth} /></article>
          <article className="work-item"><span className="work-index">05 / Avaomme · Jan 2023 – Jun 2024</span><h3>Web Development Intern</h3><p>Contributed to IIT Bombay’s Climate IDP project and a hospital website CMS, building with PHP and working through an Agile development process.</p><WorkLinks links={workLinks.experience.avaomme} /></article>
        </div>
      </div>
      <div className="work-group" data-testid="work-projects">
        <h2 className="work-group-title">Projects</h2>
        <div className="work-list">
          <article className="work-item studybuddy-item"><span className="work-index">01 / PDF-grounded learning · AI</span><h3>StudyBuddy</h3><p>An accessible personal study tutor that teaches, quizzes, and tracks progress using your classroom PDFs, with answers grounded in the source and verified citations back to the page.</p><div className="studybuddy-owl-tools"><img className="studybuddy-owl-card" src={owlAsset('card-night-scholar.svg')} alt="" aria-hidden="true" /><a className="studybuddy-explore" href={workLinks.projects.studyBuddy[0].href} target="_blank" rel="noreferrer" aria-label="Explore the StudyBuddy live site"><img src={owlAsset('button-explore-sparkle.svg')} alt="" /><span aria-hidden="true">Explore</span></a></div><WorkLinks links={workLinks.projects.studyBuddy.filter((link) => link.label !== 'Live site')} /></article>
          <article className="work-item" data-testid="work-item-sushrut-samitah"><span className="work-index">02 / Flask, CNN, IoT</span><h3>Sushrut Samitah</h3><p>Electronic-stethoscope app that classifies heart sounds from PCG signals at 94% accuracy, with MFCC features and live prediction for remote monitoring. Second prize, IIIT Allahabad WIE ILS.</p><WorkLinks links={workLinks.projects.sushrutSamitah} /></article>
          <article className="work-item" data-testid="work-item-mukta"><span className="work-index">03 / Android, CNN · Times of India</span><h3>Mukta</h3><p>Oral-cancer screening app: 91% lesion-classification accuracy and 93.4% F1 on parametric analysis, tied to a patented biomarker device.</p><WorkLinks links={workLinks.projects.mukta} /></article>
        </div>
      </div>
    </section>
  );
}

function Volunteering() {
  return (
    <section className="page" data-testid="page-volunteering">
      <PageIntro eyebrow="03 / volunteering" title="Care is a practice." description="“Me! Books! And cleverness! There are more important things — friendship and bravery.” — Hermione Granger." />
      <div className="notebook-list volunteering-list">
        <div className="notebook-row" data-testid="cause-0"><dt>IEEE</dt><dd><strong>Women in Engineering</strong>Led the WIE branch for women in STEM. {portfolioLinks.volunteering.ieee.map((link) => <Ext key={link.href} href={link.href}>{link.label}</Ext>)}<strong>IEEE Chair</strong>Organised drives for under-privileged children.</dd></div>
        <article className="mentor-owl-card" data-testid="cause-1">
          <div className="mentor-owl-copy">
            <span className="section-kicker">Mentorship · 180+ mentees</span>
            <h2>Good advice travels.</h2>
            <p><strong>Smart India Hackathon 2024</strong> — mentored a team to the Grand Finale. {portfolioLinks.volunteering.mentorship.smartIndia.map((link) => <Ext key={link.href} href={link.href}>{link.label}</Ext>)}</p>
            <p><strong>Unstop</strong> — top mentor for 180+ mentees on DSA, internships, and projects. {portfolioLinks.volunteering.mentorship.unstop.map((link) => <Ext key={link.href} href={link.href}>{link.label}</Ext>)}</p>
            <p><strong>Peer mentor</strong> — supported 200+ juniors on careers, skills, and projects.</p>
          </div>
          <div className="mentor-owl-art" aria-hidden="true">
            <img className="mentor-owl" src={owlAsset('owl-mail-mascot.svg')} alt="" />
            <img className="mentor-progress" src={owlAsset('progress-bar-owl.svg')} alt="" />
          </div>
        </article>
        <div className="notebook-row" data-testid="cause-2"><dt>Community</dt><dd><strong>Grace Hopper Celebration 2025</strong>Globally selected editor and reviewer of session proposals.<strong>Amiphoria 2023 &amp; 2024</strong>Technical head. Fest site for 100K+ attendees.<strong>Open source</strong>GSSoC and SWoC 2024.</dd></div>
      </div>
      <div className="actions" style={{ marginTop: 44 }}><Link href="/contact" className="button primary" data-testid="link-volunteering-contact"><HeartHandshake size={16} /> Reach out about a cause</Link></div>
    </section>
  );
}

function Album() {
  const [previewLink, setPreviewLink] = useState<MediaLink | null>(null);
  const previewDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = previewDialog.current;
    if (!dialog) return;
    if (previewLink && !dialog.open) dialog.showModal();
    if (!previewLink && dialog.open) dialog.close();
  }, [previewLink]);

  return (
    <section className="page" data-testid="page-album">
      <PageIntro eyebrow="05 / album" title="A few moments on the record." description="Features, talks, and a few places to find me — gathered in one small collection." />
      <div className="album-groups">
        {mediaGroups.map((group) => (
          <section className="album-group" key={group.title} aria-labelledby={`album-${group.title.toLowerCase()}`}>
            <h2 className="album-group-title" id={`album-${group.title.toLowerCase()}`}>{group.title}</h2>
            <div className="album-grid">
              {group.links.map((link) => (
                <article className="album-card" key={link.href}>
                  <span className="album-card-platform">{link.platform}</span>
                  <span className="album-card-title">{link.label}</span>
                  <div className="album-card-actions">
                    <button type="button" className="button secondary" onClick={() => setPreviewLink(link)}>Preview</button>
                    <a className="button secondary" href={link.href} target="_blank" rel="noreferrer">Open source <ArrowUpRight size={14} aria-hidden="true" /></a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
      <dialog
        className="album-preview-dialog"
        ref={previewDialog}
        aria-labelledby="album-preview-title"
        onCancel={(event) => {
          event.preventDefault();
          setPreviewLink(null);
        }}
        onClick={(event) => {
          if (event.target === previewDialog.current) setPreviewLink(null);
        }}
      >
        {previewLink && (
          <>
            <div className="album-preview-header">
              <div>
                <span className="album-card-platform">{previewLink.platform}</span>
                <h2 id="album-preview-title">{previewLink.label}</h2>
              </div>
              <button type="button" className="album-preview-close" onClick={() => setPreviewLink(null)} aria-label="Close preview">×</button>
            </div>
            {previewLink.previewUrl ? (
              <iframe
                className="album-preview-frame"
                src={previewLink.previewUrl}
                title={`${previewLink.label} preview`}
                referrerPolicy="strict-origin-when-cross-origin"
                loading="lazy"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <div className="album-preview-unavailable">
                <Sparkles size={25} color="var(--accent)" aria-hidden="true" />
                <p>This source doesn’t provide an embedded preview. Open the original to view it.</p>
              </div>
            )}
            {previewLink.previewUrl && <p className="album-preview-help">If the post doesn’t load here, it may require a sign-in. Open the original to view it.</p>}
            <a className="button primary album-preview-source" href={previewLink.href} target="_blank" rel="noreferrer">Open original <ArrowUpRight size={15} aria-hidden="true" /></a>
          </>
        )}
      </dialog>
    </section>
  );
}

const notes = [
  {
    title: 'Navigating the Nexus: AI Integration in Technical Creative Writing',
    href: 'https://medium.com/@dwivedijuhi01/navigating-the-nexus-ai-integration-in-technical-creative-writing-7d38a5282a0',
    meta: 'Medium',
  },
  {
    title: 'There Is a Wisdom of the Head and a Wisdom of the Heart',
    href: 'https://medium.com/@dwivedijuhi01/there-is-a-wisdom-of-the-head-and-a-wisdom-of-the-heart-a6045e7b0511',
    meta: 'Written in 2018 · Medium',
  },
];

function Notes() {
  return (
    <section className="page" data-testid="page-notes">
      <PageIntro eyebrow="04 / notes" title="Ideas worth keeping." description="Articles and reflections published on Medium." />
      <div className="album-grid notes-grid">
        {notes.map((note) => (
          <article className="album-card note-card" key={note.href}>
            <span className="album-card-platform">{note.meta}</span>
            <h2 className="album-card-title">{note.title}</h2>
            <a className="album-card-action" href={note.href} target="_blank" rel="noreferrer">
              Read on Medium <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const message: ContactMessageInput = {
      name: String(formData.get('name') ?? '').trim(),
      email: String(formData.get('email') ?? '').trim(),
      message: String(formData.get('message') ?? '').trim(),
      website: String(formData.get('website') ?? ''),
    };

    setSubmitting(true);
    setSent(false);
    setStatus('Sending your note…');
    try {
      const result = await submitContactMessage(message);
      if (!result.sent) {
        setStatus('I couldn’t send that note. Please try again.');
        return;
      }
      form.reset();
      setSent(true);
      setStatus('Your note has been sent to my inbox. Thank you for writing.');
    } catch {
      setStatus('Your note couldn’t be delivered right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <section className="page" data-testid="page-contact">
      <PageIntro eyebrow="06 / contact" title="Let’s make a small beginning." description="No owl required: one thoughtful note can find its way to my inbox." />
      <div className="contact-grid">
        <div className="contact-copy">
          <Mail size={28} color="var(--accent)" aria-hidden="true" />
          <h2>Good questions welcome.</h2>
          <p>Send a note, a question, or a spellbinding idea. I’ll read it in my inbox.</p>
        </div>
        <form className="form" onSubmit={onSubmit} aria-label="Contact form">
          <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" required autoComplete="name" data-testid="input-contact-name" /></div>
          <div className="field"><label htmlFor="email">Your email</label><input id="email" name="email" type="email" required autoComplete="email" data-testid="input-contact-email" /></div>
          <div className="field"><label htmlFor="message">A note</label><textarea id="message" name="message" required data-testid="textarea-contact-message" /></div>
          <div className="honeypot" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
          <div className={`form-status ${sent ? 'form-status-sent' : ''}`} aria-live="polite" data-testid="status-contact">
            {sent && <img src={owlAsset('alert-owl-post.svg')} alt="" aria-hidden="true" />}
            <span>{status}</span>
          </div>
          <button type="submit" className="button primary" disabled={submitting} data-testid="button-submit-contact">{submitting ? 'Sending…' : 'Send message'} <Send size={15} /></button>
        </form>
        <a className="direct-email-card" href="mailto:juhidwivedi73@gmail.com" aria-label="Email Juhi directly at juhidwivedi73@gmail.com">
          <img src={owlAsset('hero-banner.svg')} alt="" aria-hidden="true" />
          <span className="direct-email-compact">
            <Mail size={20} aria-hidden="true" />
            <span>Email Juhi directly<small>juhidwivedi73@gmail.com</small></span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </span>
        </a>
      </div>
      <div className="socials" aria-label="More public links" style={{ marginTop: 70 }}>
        {socialLinks.map((item) => <a key={item.label} href={item.href} target="_blank" rel="noreferrer" data-testid={`link-contact-${item.label.toLowerCase().replace(' ', '-')}`}>{item.label} <ExternalLink size={12} /></a>)}
      </div>
    </section>
  );
}

function Router() {
  const [location] = useLocation();
  useEffect(() => {
    updatePageMetadata(location);
  }, [location]);

  return (
    <Shell>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/about" component={About} />
        <Route path="/work" component={Work} />
        <Route path="/volunteering" component={Volunteering} />
        <Route path="/notes" component={Notes} />
        <Route path="/album" component={Album} />
        <Route path="/contact" component={Contact} />
        <Route component={NotFound} />
      </Switch>
    </Shell>
  );
}

function App() {
  return <PreferencesProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /></WouterRouter></PreferencesProvider>;
}

export default App;

function WorkLinks({ links }: { links: { label: string; href: string; testId?: string }[] }) {
  return (
    <div className="actions">
      {links.map((link) => <WorkLink key={link.href} {...link} />)}
    </div>
  );
}
