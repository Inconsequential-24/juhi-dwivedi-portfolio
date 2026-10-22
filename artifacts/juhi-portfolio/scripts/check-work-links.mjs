import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const linksFile = new URL('../src/data/work-links.json', import.meta.url);
const workLinks = JSON.parse(await readFile(linksFile, 'utf8'));

function collectLinks(value, links = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectLinks(item, links);
  } else if (value && typeof value === 'object') {
    if (typeof value.label === 'string' && typeof value.href === 'string') {
      links.push(value);
    } else {
      for (const item of Object.values(value)) collectLinks(item, links);
    }
  }
  return links;
}

const links = collectLinks(workLinks);
if (links.length === 0) {
  console.error(`No Work page links found in ${fileURLToPath(linksFile)}`);
  process.exit(1);
}

async function checkLink({ label, href }) {
  let url;
  try {
    url = new URL(href);
  } catch {
    return { label, href, error: 'invalid URL' };
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return { label, href, error: `unsupported protocol "${url.protocol}"` };
  }

  try {
    const options = { signal: AbortSignal.timeout(12_000), redirect: 'follow' };
    let response = await fetch(url, { ...options, method: 'HEAD' });
    if ([403, 405, 501].includes(response.status)) {
      response = await fetch(url, { ...options, method: 'GET' });
      await response.body?.cancel();
    }
    if (!response.ok) {
      return { label, href, error: `HTTP ${response.status} ${response.statusText}`.trim() };
    }
    return { label, href, status: response.status };
  } catch (error) {
    const reason =
      error instanceof Error && error.cause instanceof Error
        ? `${error.message} (${error.cause.message})`
        : error instanceof Error
          ? error.message
          : String(error);
    return {
      label,
      href,
      error: reason,
    };
  }
}

const results = await Promise.all(links.map(checkLink));
const failures = results.filter((result) => result.error);

for (const result of results) {
  if (result.error) {
    console.error(`BROKEN ${result.label}: ${result.href} — ${result.error}`);
  } else {
    console.log(`OK ${result.label}: ${result.href} — HTTP ${result.status}`);
  }
}

if (failures.length > 0) {
  console.error(`\n${failures.length} of ${links.length} Work page links failed.`);
  process.exit(1);
}

console.log(`\nAll ${links.length} Work page links responded successfully.`);
