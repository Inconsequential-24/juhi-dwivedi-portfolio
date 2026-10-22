import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  HeartHandshake,
  Mail,
  Moon,
  Send,
  Sparkles,
  Sun,
} from 'lucide-react';
import { Link, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import NotFound from '@/pages/not-found';
import girlUrl from '@/assets/girl.webp';
import '@/index.css';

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
  en: { home: 'Home', about: 'About', work: 'Work', volunteering: 'Volunteering', notes: 'Notes', album: 'Album', contact: 'Contact', talk: 'Let’s talk', intro: 'Software engineer, researcher, educator, and community-minded builder.' },
  hi: { home: 'होम', about: 'परिचय', work: 'काम', volunteering: 'स्वयंसेवा', notes: 'नोट्स', album: 'एल्बम', contact: 'संपर्क', talk: 'बात करें', intro: 'सॉफ्टवेयर इंजीनियर, शोधकर्ता, शिक्षिका और समुदाय के लिए काम करने वाली बिल्डर।' },
  bn: { home: 'হোম', about: 'পরিচিতি', work: 'কাজ', volunteering: 'স্বেচ্ছাসেবা', notes: 'নোটস', album: 'অ্যালবাম', contact: 'যোগাযোগ', talk: 'কথা বলি', intro: 'সফটওয়্যার ইঞ্জিনিয়ার, গবেষক, শিক্ষিকা এবং সম্প্রদায়ের জন্য কাজ করা নির্মাতা।' },
  kn: { home: 'ಹೋಮ್', about: 'ನನ್ನ ಬಗ್ಗೆ', work: 'ಕೆಲಸ', volunteering: 'ಸ್ವಯಂಸೇವೆ', notes: 'ಟಿಪ್ಪಣಿಗಳು', album: 'ಆಲ್ಬಮ್', contact: 'ಸಂಪರ್ಕ', talk: 'ಮಾತನಾಡೋಣ', intro: 'ಸಾಫ್ಟ್‌ವೇರ್ ಎಂಜಿನಿಯರ್, ಸಂಶೋಧಕಿ, ಶಿಕ್ಷಕಿ ಮತ್ತು ಸಮುದಾಯಮುಖಿ ಬಿಲ್ಡರ್.' },
  ta: { home: 'முகப்பு', about: 'என்னைப் பற்றி', work: 'பணி', volunteering: 'தன்னார்வம்', notes: 'குறிப்புகள்', album: 'ஆல்பம்', contact: 'தொடர்பு', talk: 'பேசலாம்', intro: 'மென்பொருள் பொறியாளர், ஆராய்ச்சியாளர், கல்வியாளர் மற்றும் சமூகத்தை நினைக்கும் உருவாக்குநர்.' },
  te: { home: 'హోమ్', about: 'నా గురించి', work: 'పని', volunteering: 'స్వచ్ఛంద సేవ', notes: 'నోట్స్', album: 'ఆల్బమ్', contact: 'సంప్రదింపు', talk: 'మాట్లాడుదాం', intro: 'సాఫ్ట్‌వేర్ ఇంజనీర్, పరిశోధకురాలు, విద్యావేత్త మరియు సమాజాన్ని పట్టించుకునే బిల్డర్.' },
  mr: { home: 'मुख्यपृष्ठ', about: 'माझ्याबद्दल', work: 'काम', volunteering: 'स्वयंसेवा', notes: 'नोंदी', album: 'अल्बम', contact: 'संपर्क', talk: 'बोलूया', intro: 'सॉफ्टवेअर अभियंता, संशोधक, शिक्षिका आणि समुदायाची काळजी घेणारी बिल्डर.' },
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

const socialLinks = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/juhi-dwivedi' },
  { label: 'GitHub', href: 'https://github.com/Inconsequential-24' },
  { label: 'LeetCode', href: 'https://leetcode.com/Juhi_24/' },
  { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=4gcYvTQAAAAJ&hl=en' },
];

function usePreferenceState(): Preferences {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('juhi-theme') as Theme | null;
    if (saved) return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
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
  const { theme, setTheme, readable, setReadable, language, setLanguage } = preferences;
  const t = (key: string) => copy[language][key] || copy.en[key] || key;
  const nextTheme: Theme = theme === 'light' ? 'dark' : theme === 'dark' ? 'pink' : 'light';

  return (
    <div className="site-shell" data-theme={theme} data-language={language}>
      <div className="readable-ruler" style={{ top: 'var(--ruler-y, 40%)' }} aria-hidden="true" />
      <header className="topbar">
        <Link href="/" className="brand" data-testid="link-brand" aria-label="Juhi Dwivedi home">
          <span className="brand-mark" aria-hidden="true">J</span>
          <span className="brand-name">Juhi Dwivedi<small>portfolio / notebook</small></span>
        </Link>
        <nav className="nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={`nav-link ${location === item.href ? 'active' : ''}`} data-testid={`link-nav-${item.key}`}>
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
      <main key={location}>{children}</main>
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
        <img className="mascot" src={girlUrl} alt="" />
      </div>
    </div>
  );
}

function Home() {
  const [, setLocation] = useLocation();
  const { language } = usePreferences();
  const t = (key: string) => copy[language][key] || copy.en[key] || key;
  return (
    <section className="page hero" data-testid="page-home">
      <div>
        <div className="kicker">Hello, I’m Juhi.</div>
        <h1>Making room for <em>good</em> questions.</h1>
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

type MediaLink = { label: string; href: string; platform: string; previewUrl?: string };

const featuredLinks: MediaLink[] = [
  { label: 'IIT Patna CEQIP · Facebook video', href: 'https://www.facebook.com/iitpatnacepqip/videos/experience-the-future-of-tech-at-iit-patna-ever-wondered-what-its-like-to-balanc/1015179270873308/', platform: 'Facebook video', previewUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent('https://www.facebook.com/iitpatnacepqip/videos/experience-the-future-of-tech-at-iit-patna-ever-wondered-what-its-like-to-balanc/1015179270873308/')}&show_text=false&width=500` },
  { label: 'Instagram · Reel', href: 'https://www.instagram.com/reels/DZUV8aKiZWY/', platform: 'Instagram reel', previewUrl: 'https://www.instagram.com/reel/DZUV8aKiZWY/embed' },
  { label: 'Amity University · Event feature', href: 'https://www.amity.edu/lucknow/aie/event-detail-normal.aspx?mpgid=114&pgidtrail=115&typeId=2&EventsId=15081', platform: 'Amity University' },
  { label: 'LinkedIn · Feature', href: 'https://www.linkedin.com/feed/update/urn:li:ugcPost:7410581021261410304/', platform: 'LinkedIn', previewUrl: 'https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7410581021261410304/' },
  { label: 'LinkedIn · Feature', href: 'https://www.linkedin.com/feed/update/urn:li:activity:7033975130552758272/', platform: 'LinkedIn', previewUrl: 'https://www.linkedin.com/embed/feed/update/urn:li:activity:7033975130552758272/' },
  { label: 'Instagram · Feature', href: 'https://www.instagram.com/p/C_srgW7Il17/', platform: 'Instagram post', previewUrl: 'https://www.instagram.com/p/C_srgW7Il17/embed' },
  { label: 'Times of India · Mukta', href: 'https://timesofindia.indiatimes.com/city/allahabad/amity-students-develop-mukta-to-detect-oral-cancer/articleshow/119221255.cms', platform: 'Times of India' },
];

const talkLinks: MediaLink[] = [
  { label: 'LinkedIn · Talk', href: 'https://www.linkedin.com/feed/update/urn:li:share:7383033486313660416/', platform: 'LinkedIn', previewUrl: 'https://www.linkedin.com/embed/feed/update/urn:li:share:7383033486313660416/' },
  { label: 'Instagram · Talk', href: 'https://www.instagram.com/p/Deturp2jF4A/', platform: 'Instagram post', previewUrl: 'https://www.instagram.com/p/Deturp2jF4A/embed' },
  { label: 'Instagram · Talk', href: 'https://www.instagram.com/p/DSTWGLPE_Op/', platform: 'Instagram post', previewUrl: 'https://www.instagram.com/p/DSTWGLPE_Op/embed' },
  { label: 'LinkedIn · Talk', href: 'https://www.linkedin.com/feed/update/urn:li:ugcPost:7416118395047235584/', platform: 'LinkedIn', previewUrl: 'https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7416118395047235584/' },
];

const otherLinks: MediaLink[] = [
  { label: 'ResearchGate profile', href: 'https://www.researchgate.net/profile/Juhi-Dwivedi', platform: 'ResearchGate' },
];

const mediaGroups = [
  { title: 'Featured', links: featuredLinks },
  { title: 'Talks', links: talkLinks },
  { title: 'Others', links: otherLinks },
];

function About() {
  return (
    <section className="page" data-testid="page-about">
      <PageIntro eyebrow="01 / about" title="The long version." description="Education, research, recognition, and the toolkit — taken from Juhi’s CV, with the original links." />
      <div className="split">
        <div className="prose">
          <p>Software engineer building AI-driven systems and scalable data infrastructure, across AI/ML, data engineering, backend development, cloud platforms, and distributed systems.</p>
          <p>M.Tech. student in Computer Science and Engineering at IIT Patna. Gold medalist from Amity University, and a development engineer most recently at AlgoSec.</p>
        </div>
        <dl className="notebook-list">
          <div className="notebook-row"><dt>Education</dt><dd>
            <strong>M.Tech. CS&amp;E, IIT Patna</strong>9.70 CGPA · 2025–27 · <Ext href="https://drive.google.com/file/d/1UhjAAM_-qwxNlo89VUGU_MR3wcUlo-1H/view?usp=sharing">Transcript</Ext>
            <strong>B.Tech. CS&amp;E (Hons. AI &amp; ML), Amity University UP</strong>9.38 CGPA · 2021–2025 · <Ext href="https://drive.google.com/file/d/14aE1-qCYXZeENILnoe8xNRYtIUCQNdWM/view?usp=sharing">Degree</Ext>
            <strong>Senior Secondary (PCBM), CBSE</strong>94% · 2019 · <Ext href="https://drive.google.com/file/d/1LYgqqrMIMB_OZNR-z2tbsBs72xDCnUFN/view?usp=sharing">Marksheet</Ext>
          </dd></div>
          <div className="notebook-row"><dt>Research</dt><dd>
            <strong>Publications</strong>
            <Ext href="https://www.google.co.in/books/edition/Concepts_of_Artificial_Intelligence_and/UqIIEQAAQBAJ?hl=en&gbpv=1&dq=info:IQFAT44RRnEJ:scholar.google.com&pg=PA137&printsec=frontcover">Reshaping the Pathology: An AI Perspective — Taylor &amp; Francis</Ext>
            <Ext href="https://ieeexplore.ieee.org/abstract/document/10983664">Deep Learning for Cardiovascular Health — IEEE UPCON 2024</Ext>
            <Ext href="https://link.springer.com/chapter/10.1007/978-3-031-77078-4_1">Securing Resource Sharing in Meta Universities — Springer</Ext>
            <Ext href="https://www.google.co.in/books/edition/Supply_Chain_Management/OdEdEQAAQBAJ?hl=en&gbpv=1&dq=info:zheXzp0kDeMJ:scholar.google.com&pg=PA188&printsec=frontcover">Blockchain Application in Healthcare Supply</Ext>
            <strong>Patents</strong>
            <Ext href="https://drive.google.com/file/d/1TV-wx2qALcLQ4kgQqBrvhT7hPJr0JLAf/view?usp=sharing">Wait-Think-Conclude — certificate</Ext>
            <Ext href="https://drive.google.com/file/d/102Tk4gFaAXx78g1oltFJTFZDCwWYJVEg/view?usp=sharing">Oral Cancer Detection Device — certificate</Ext>
          </dd></div>
          <div className="notebook-row"><dt>Recognition</dt><dd>
            <Ext href="https://drive.google.com/file/d/1x4b1cRdyDX0g1wv7WmZUhM5J0f-0KHSM/view?usp=sharing">Gold Medalist, Amity University</Ext>
            <Ext href="https://drive.google.com/file/d/1X0mxdVycS7rI0lFCpjMMhir20dxFoX5L/view?usp=sharing">Shree Baljit Shastri Award</Ext>
            <Ext href="https://drive.google.com/file/d/1GPYLcgg1-9UP4-hvCgY5bjEDAyeekea_/view?usp=sharing">Corporate Award, best campus placement</Ext>
            <span>eLitmus PH score 98.43%</span>
            <Ext href="https://drive.google.com/file/d/1X1sn-8EWRJDwmedLIPUgGa7lqICym6pv/view?usp=sharing">Gold Medalist, HealthHack’25</Ext>
            <Ext href="https://drive.google.com/file/d/1zAZ0QeGajZiBzdPLFdfOK36mWE7F5O58/view">1st prize, IEEE Ideathon</Ext>
            <Ext href="https://drive.google.com/file/d/1EXYcSPwehm-w8BgjU-KT7eHhBj40tYp9/view?usp=sharing">Finalist, Smart India Hackathon 2022</Ext>
            <Ext href="https://drive.google.com/file/d/1sSrSVEXkjBlalsbMgDmQy_tAmXi2i5cK/view">2nd prize, IIIT Allahabad WIE ILS — Sushrut Samitah</Ext>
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
            <Ext href="https://www.credly.com/badges/bb762af6-4a33-4f26-9562-85d3bcfe0c7d/public_url">GitHub Foundations</Ext>
            <Ext href="https://www.coursera.org/account/accomplishments/verify/5BFZWAUQASHG">Google Cybersecurity</Ext>
            <Ext href="https://www.hackerrank.com/certificates/ae085847afca">HackerRank SQL</Ext>
            <Ext href="https://drive.google.com/file/d/1ACq20LDAZOtKLZhYyx0k0ma5mjZeWHis/view?usp=sharing">Cisco CCNAv5</Ext>
            <Ext href="https://drive.google.com/file/d/1aGC2DmYDLW9QhAc8S3d_Ze490GdXFmV5/view?usp=sharing">ServiceNow Predictive Intelligence</Ext>
            <Ext href="https://www.scrumstudy.com/certification/verify?type=SFC&number=1107550">Scrum Fundamentals (SFC)</Ext>
          </dd></div>
          <div className="notebook-row"><dt>Toolkit</dt><dd>
            <strong>Languages</strong>Java, Python, C/C++, JavaScript/TypeScript, SQL
            <strong>Backend</strong>Node.js, Spring Boot, Flask, Django, REST, microservices, Kafka
            <strong>Cloud</strong>AWS, Azure, Kubernetes, Jenkins, Docker, Linux
            <strong>AI/ML</strong>CNNs, YOLO, XGBoost, OpenAI embeddings, computer vision, signal processing
          </dd></div>
        </dl>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section className="page" data-testid="page-work">
      <PageIntro eyebrow="02 / work" title="Things with names." description="Every world starts with a choice. Here are a few I chose to build." />
      <div className="work-group" data-testid="work-experience">
        <h2 className="work-group-title">Experience</h2>
        <div className="work-list">
          <article className="work-item"><span className="work-index">01 / AlgoSec · Oct 2025 – Sep 2026</span><h3>Development Engineer</h3><p>ACE Network Analyzer Core: journal and risk analysis on AWS, Azure, and GCP. Kafka workflows across MS-Metro, Security Manager, and Device Manager. 50+ end-to-end tests and 7 releases on Kubernetes and Jenkins.</p><div className="actions"><a className="button secondary" href="https://www.algosec.com/" target="_blank" rel="noreferrer">AlgoSec <ArrowUpRight size={15} /></a></div></article>
          <article className="work-item"><span className="work-index">02 / Natfirst · Feb 2025 – Sep 2025</span><h3>Data Engineer</h3><p>Core AI/ML work on TruthIn, an Android app with 1M+ users. A YOLOv11 auto-crop model (98% mAP@50, 2.51 ms) and a recommendation system at 95.73% Top-1 accuracy, trained through SageMaker, EC2, and S3.</p><div className="actions"><a className="button secondary" href="https://play.google.com/store/apps/details?id=com.natfirst.truthin&hl=en_IN" target="_blank" rel="noreferrer">TruthIn <ArrowUpRight size={15} /></a></div></article>
          <article className="work-item"><span className="work-index">03 / DRDO IRDE · Jun 2024 – Jan 2025</span><h3>Research Intern</h3><p>Flask tooling for geometric aberration correction in hyperspectral satellite images, cutting manual processing by 95%. Annotation for an AI landmine-detection effort with IIT Hyderabad.</p><div className="actions"><a className="button secondary" href="https://www.indiascienceandtechnology.gov.in/organisations/ministry-and-departments/defence-research-and-development-organisation-drdo-govt-india/instruments-research-development-establishment-irde" target="_blank" rel="noreferrer">Official IRDE page <ArrowUpRight size={15} /></a></div></article>
          <article className="work-item"><span className="work-index">04 / Wordsworth AI · Mar 2024 – Jun 2024</span><h3>Software Engineer Intern</h3><p>Built reusable Shopify components in Liquid, translating Figma design systems into scalable storefront experiences. Evaluated and tested AI tools to streamline e-commerce web development.</p><div className="actions"><a className="button secondary" href="https://www.getwordsworth.ai/" target="_blank" rel="noreferrer">Wordsworth AI <ArrowUpRight size={15} /></a></div></article>
          <article className="work-item"><span className="work-index">05 / Avaomme · Jan 2023 – Jun 2024</span><h3>Web Development Intern</h3><p>Contributed to IIT Bombay’s Climate IDP project and a hospital website CMS, building with PHP and working through an Agile development process.</p><div className="actions"><a className="button secondary" href="https://www.climate.iitb.ac.in/" target="_blank" rel="noreferrer">IIT Bombay Climate IDP <ArrowUpRight size={15} /></a></div></article>
        </div>
      </div>
      <div className="work-group" data-testid="work-projects">
        <h2 className="work-group-title">Projects</h2>
        <div className="work-list">
          <article className="work-item"><span className="work-index">01 / PDF-grounded learning · AI</span><h3>StudyBuddy</h3><p>An accessible personal study tutor that teaches, quizzes, and tracks progress using your classroom PDFs, with answers grounded in the source and verified citations back to the page.</p><div className="actions"><a className="button secondary" href="https://juhidwivedi.online/" target="_blank" rel="noreferrer">Live site <ArrowUpRight size={15} /></a><a className="button secondary" href="https://claude.ai/artifact/WPqcimWHK8rX3R9NYW4jtk#slide-3dd33bdac6c2" target="_blank" rel="noreferrer">Project deck <ArrowUpRight size={15} /></a><a className="button secondary" href="https://github.com/Inconsequential-24/studybuddy" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a></div></article>
          <article className="work-item" data-testid="work-item-sushrut-samitah"><span className="work-index">02 / Flask, CNN, IoT</span><h3>Sushrut Samitah</h3><p>Electronic-stethoscope app that classifies heart sounds from PCG signals at 94% accuracy, with MFCC features and live prediction for remote monitoring. Second prize, IIIT Allahabad WIE ILS.</p><div className="actions"><a className="button secondary" href="https://github.com/Inconsequential-24/CNN_PCG" target="_blank" rel="noreferrer" data-testid="link-work-sushrut">GitHub <ArrowUpRight size={15} /></a></div></article>
          <article className="work-item" data-testid="work-item-mukta"><span className="work-index">03 / Android, CNN · Times of India</span><h3>Mukta</h3><p>Oral-cancer screening app: 91% lesion-classification accuracy and 93.4% F1 on parametric analysis, tied to a patented biomarker device.</p><div className="actions"><a className="button secondary" href="https://github.com/Inconsequential-24/Mukta" target="_blank" rel="noreferrer" data-testid="link-work-mukta">GitHub <ArrowUpRight size={15} /></a><a className="button secondary" href="https://timesofindia.indiatimes.com/city/allahabad/amity-students-develop-mukta-to-detect-oral-cancer/articleshow/119221255.cms" target="_blank" rel="noreferrer">Times of India <ArrowUpRight size={15} /></a></div></article>
        </div>
      </div>
    </section>
  );
}

function Volunteering() {
  return (
    <section className="page" data-testid="page-volunteering">
      <PageIntro eyebrow="03 / volunteering" title="Care is a practice." description="Leadership, mentorship, and community work named in the CV." />
      <dl className="notebook-list">
        <div className="notebook-row" data-testid="cause-0"><dt>IEEE</dt><dd><strong>Women in Engineering</strong>Led the WIE branch for women in STEM. <Ext href="https://drive.google.com/file/d/1Lnt4feTEZkNzyn9wFiWmlRIsNlgTTv5g/view?usp=sharing">Certificate</Ext><strong>IEEE Chair</strong>Organised drives for under-privileged children.</dd></div>
        <div className="notebook-row" data-testid="cause-1"><dt>Mentorship</dt><dd><strong>Smart India Hackathon 2024</strong>Mentored a team that reached the Grand Finale. <Ext href="https://drive.google.com/file/d/1vvx9jirnw9vxGdVpO-cadF9uvcAVakHo/view">Certificate</Ext><strong>Unstop</strong>Top mentor for 180+ mentees on DSA, internships, and projects. <Ext href="https://unstop.com/mentor/juhi24">Profile</Ext><strong>Peer mentor</strong>200+ juniors on careers, skills, and projects.</dd></div>
        <div className="notebook-row" data-testid="cause-2"><dt>Community</dt><dd><strong>Grace Hopper Celebration 2025</strong>Globally selected editor and reviewer of session proposals.<strong>Amiphoria 2023 &amp; 2024</strong>Technical head. Fest site for 100K+ attendees.<strong>Open source</strong>GSSoC and SWoC 2024.</dd></div>
      </dl>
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

function EmptyPage() {
  return (
    <section className="page" data-testid="page-notes">
      <PageIntro eyebrow="04 / notes" title="Quiet, for now." description="A future home for markdown notes, when there are notes to share." />
      <div className="empty-state">
        <div className="empty-state-content">
          <BookOpen size={30} color="var(--accent)" aria-hidden="true" />
          <h2>No notes yet.</h2>
          <p>This space stays empty until Juhi writes something public.</p>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if ((form.elements.namedItem('website') as HTMLInputElement).value) return;
    setStatus('Form preview captured locally. No email was sent — use the direct email below to reach Juhi.');
    form.reset();
  };
  const copyEmail = async () => {
    await navigator.clipboard?.writeText('dwivedijuhi01@gmail.com');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <section className="page" data-testid="page-contact">
      <PageIntro eyebrow="06 / contact" title="Let’s make a small beginning." description="A polished contact form, with a direct route for when you would rather not fill one out." />
      <div className="contact-grid">
        <div className="contact-copy">
          <Mail size={28} color="var(--accent)" aria-hidden="true" />
          <h2>Good questions welcome.</h2>
          <p>Use the form for a thoughtful hello. It stays client-only in this build and will never pretend a message was delivered.</p>
          <a className="direct-email" href="mailto:dwivedijuhi01@gmail.com" data-testid="link-direct-email">dwivedijuhi01@gmail.com</a>
          <a className="direct-email" href="mailto:juhi_pa2502mth124@iitp.ac.in" data-testid="link-iitp-email">juhi_pa2502mth124@iitp.ac.in</a>
          <div className="actions" style={{ marginTop: 14 }}><button type="button" className="button secondary" onClick={copyEmail} data-testid="button-copy-email">{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Copied' : 'Copy email'}</button></div>
        </div>
        <form className="form" onSubmit={onSubmit} aria-label="Contact form">
          <div className="field"><label htmlFor="name">Your name</label><input id="name" name="name" required autoComplete="name" data-testid="input-contact-name" /></div>
          <div className="field"><label htmlFor="email">Your email</label><input id="email" name="email" type="email" required autoComplete="email" data-testid="input-contact-email" /></div>
          <div className="field"><label htmlFor="message">A note</label><textarea id="message" name="message" required data-testid="textarea-contact-message" /></div>
          <div className="honeypot" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
          <div className="form-status" aria-live="polite" data-testid="status-contact">{status}</div>
          <button type="submit" className="button primary" data-testid="button-submit-contact">Keep it local for now <Send size={15} /></button>
        </form>
      </div>
      <div className="socials" aria-label="More public links" style={{ marginTop: 70 }}>
        {socialLinks.map((item) => <a key={item.label} href={item.href} target="_blank" rel="noreferrer" data-testid={`link-contact-${item.label.toLowerCase().replace(' ', '-')}`}>{item.label} <ExternalLink size={12} /></a>)}
      </div>
    </section>
  );
}

function Router() {
  return (
    <Shell>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/about" component={About} />
        <Route path="/work" component={Work} />
        <Route path="/volunteering" component={Volunteering} />
        <Route path="/notes" component={EmptyPage} />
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