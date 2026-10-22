import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const linksFile = new URL('../src/data/work-links.json', import.meta.url);
const portfolioLinks = JSON.parse(await readFile(linksFile, 'utf8'));

function collectLinks(value, path = [], links = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectLinks(item, path, links);
  } else if (value && typeof value === 'object') {
    if (typeof value.label === 'string' && typeof value.href === 'string') {
      links.push({ ...value, path });
    } else if (typeof value.title === 'string' && Array.isArray(value.links)) {
      collectLinks(value.links, [...path, value.title], links);
    } else {
      for (const [key, item] of Object.entries(value)) {
        collectLinks(item, [...path, key], links);
      }
    }
  }
  return links;
}

const links = collectLinks(portfolioLinks);
if (links.length === 0) {
  console.error(`No portfolio links found in ${fileURLToPath(linksFile)}`);
  process.exit(1);
}

function formatScope(path) {
  const [area, ...sections] = path;
  if (area === 'profiles') return 'Home / Contact';

  const names = {
    algosec: 'AlgoSec',
    ieee: 'IEEE',
    irde: 'IRDE',
    studyBuddy: 'Study Buddy',
  };
  const titleCase = (value) =>
    names[value] ??
    value.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (letter) => letter.toUpperCase());
  const location = sections
    .filter((section) => section !== 'mediaGroups')
    .map(titleCase);

  if (area === 'about' && sections.includes('mediaGroups')) {
    return ['About', 'Album', ...location.slice(-1)].join(' / ');
  }
  return [titleCase(area), ...location].join(' / ');
}

const destinations = new Map();
for (const link of links) {
  const destination = destinations.get(link.href) ?? { href: link.href, references: [] };
  destination.references.push({
    label: link.label,
    scope: formatScope(link.path),
  });
  destinations.set(link.href, destination);
}

async function checkLink({ href, references }) {
  const labels = references.map(({ label, scope }) => `${scope}: ${label}`).join('; ');
  let url;
  try {
    url = new URL(href);
  } catch {
    return { labels, href, error: 'invalid URL' };
  }
  if (url.protocol === 'mailto:') {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url.pathname)
      ? { labels, href, status: 'valid email address' }
      : { labels, href, error: 'invalid email address' };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { labels, href, error: `unsupported protocol "${url.protocol}"` };
  }

  try {
    const options = {
      signal: AbortSignal.timeout(12_000),
      headers: {
        'user-agent':
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
      redirect: 'follow',
    };
    let response = await fetch(url, { ...options, method: 'HEAD' });
    if ([403, 405, 418, 429, 501].includes(response.status)) {
      response = await fetch(url, { ...options, method: 'GET' });
      await response.body?.cancel();
    }
    if (!response.ok) {
      const error = `HTTP ${response.status} ${response.statusText}`.trim();
      const classification = [401, 403, 407, 418, 429].includes(response.status)
        ? 'unverified'
        : 'broken';
      return { labels, href, error, classification };
    }
    return { labels, href, status: response.status };
  } catch (error) {
    const reason =
      error instanceof Error && error.cause instanceof Error
        ? `${error.message} (${error.cause.message})`
        : error instanceof Error
          ? error.message
          : String(error);
    return {
      labels,
      href,
      error: reason,
      classification: 'unverified',
    };
  }
}

const results = await Promise.all([...destinations.values()].map(checkLink));
const failures = results.filter((result) => result.error);
const broken = failures.filter((result) => result.classification === 'broken');
const unverified = failures.filter((result) => result.classification === 'unverified');

for (const result of results) {
  if (result.error) {
    const label = result.classification === 'unverified' ? 'UNVERIFIED' : 'BROKEN';
    console.error(`${label} ${result.labels}: ${result.href} — ${result.error}`);
  } else {
    console.log(`OK ${result.labels}: ${result.href} — ${result.status}`);
  }
}

if (failures.length > 0) {
  console.error(
    `\n${broken.length} of ${destinations.size} unique destinations are broken; ${unverified.length} could not be verified.`,
  );
  process.exit(1);
}

console.log(`\nAll ${destinations.size} unique portfolio destinations responded successfully.`);
