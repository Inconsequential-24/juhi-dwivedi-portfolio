const SITE_URL = 'https://juhidwivedi.in';
const SHARE_IMAGE = `${SITE_URL}/favicon.png`;

type PageMetadata = {
  title: string;
  description: string;
  robots?: string;
};

const pageMetadata: Record<string, PageMetadata> = {
  '/': {
    title: 'Juhi Dwivedi | Software Engineer, Researcher & Educator',
    description: 'Explore Juhi Dwivedi’s portfolio of software engineering, AI and research projects, writing, mentorship, and community work across STEM and education.',
  },
  '/about': {
    title: 'About Juhi Dwivedi | Education, Research & Career Profile',
    description: 'Learn about Juhi Dwivedi’s education, background, research, publications, patents, recognition, and experience in AI, data, and software engineering.',
  },
  '/work': {
    title: 'Software Engineering & AI Projects | Juhi Dwivedi Portfolio',
    description: 'Explore Juhi Dwivedi’s software engineering, AI, data, cloud, and research work, including professional experience and selected projects built for real users.',
  },
  '/volunteering': {
    title: 'Volunteering & Mentorship | Juhi Dwivedi Portfolio',
    description: 'Discover Juhi Dwivedi’s mentoring, STEM education, volunteering, and community work, including support for students and emerging technologists across programs.',
  },
  '/notes': {
    title: 'Writing & Medium Articles | Juhi Dwivedi Portfolio',
    description: 'Read Juhi Dwivedi’s Medium essays on AI in creative writing and the wisdom of the head and heart, including a 2018 reflection on how people learn and grow.',
  },
  '/album': {
    title: 'Portfolio Album & Media | Juhi Dwivedi',
    description: 'Browse selected photos and media from Juhi Dwivedi’s portfolio, including moments from work, research, learning, mentorship, community life, and events.',
  },
  '/contact': {
    title: 'Contact Juhi Dwivedi | Project & Mentorship Enquiries',
    description: 'Contact Juhi Dwivedi through her portfolio for software engineering, research, mentorship, speaking, or community collaborations, project ideas, and enquiries.',
  },
};

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.content = content;
}

function setCanonical(url: string) {
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.append(canonical);
  }
  canonical.href = url;
}

export function updatePageMetadata(location: string) {
  const pathname = location.split(/[?#]/, 1)[0] || '/';
  const normalizedPath = pathname === '/' ? '/' : `/${pathname.replace(/^\/+|\/+$/g, '')}`;
  const metadata = pageMetadata[normalizedPath] ?? {
    title: 'Page Not Found | Juhi Dwivedi',
    description: 'This page is not part of Juhi Dwivedi’s portfolio. Visit the homepage to explore her work, writing, and community projects.',
    robots: 'noindex, follow',
  };
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;

  document.title = metadata.title;
  setMeta('name', 'description', metadata.description);
  setMeta('name', 'robots', metadata.robots ?? 'index, follow, max-image-preview:large');
  setMeta('property', 'og:site_name', 'Juhi Dwivedi — Portfolio');
  setMeta('property', 'og:title', metadata.title);
  setMeta('property', 'og:description', metadata.description);
  setMeta('property', 'og:type', 'website');
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('property', 'og:image', SHARE_IMAGE);
  setMeta('property', 'og:image:secure_url', SHARE_IMAGE);
  setMeta('property', 'og:image:type', 'image/png');
  setMeta('property', 'og:image:width', '512');
  setMeta('property', 'og:image:height', '512');
  setMeta('property', 'og:image:alt', 'Juhi Dwivedi portfolio emblem');
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', metadata.title);
  setMeta('name', 'twitter:description', metadata.description);
  setMeta('name', 'twitter:image', SHARE_IMAGE);
  setMeta('name', 'twitter:image:alt', 'Juhi Dwivedi portfolio emblem');
  setCanonical(canonicalUrl);
}
