import { spawn, spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const workspaceRoot = path.resolve(projectRoot, '../..');
const chromiumPath = process.env.CHROMIUM_PATH
  ?? spawnSync('which', ['chromium'], { encoding: 'utf8' }).stdout.trim();

if (!chromiumPath) {
  throw new Error('Chromium was not found. Set CHROMIUM_PATH to a Chromium executable.');
}

const routes = [
  { path: '/', page: 'page-home' },
  { path: '/about', page: 'page-about' },
  { path: '/work', page: 'page-work' },
  { path: '/volunteering', page: 'page-volunteering' },
  { path: '/notes', page: 'page-notes' },
  { path: '/album', page: 'page-album' },
  { path: '/contact', page: 'page-contact' },
  { path: '/__contrast-check-unknown-route', page: 'page-not-found' },
];
const themes = ['light', 'dark', 'pink'];
const controlSelector = [
  'button',
  'input:not([type="hidden"])',
  'textarea',
  'select',
  'a.button',
  '.album-preview-close',
].join(',');

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close((error) => error ? reject(error) : resolve(port));
    });
  });
}

async function waitForServer(url, child, output) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`Vite exited before becoming ready:\n${output()}`);
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // Vite is still starting.
    }
    await delay(250);
  }
  throw new Error(`Vite did not become ready:\n${output()}`);
}

async function stopProcess(child) {
  if (!child?.pid) return;
  const exited = new Promise((resolve) => child.once('exit', resolve));
  try {
    process.kill(-child.pid, 'SIGTERM');
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
  await Promise.race([exited, delay(1000)]);
  try {
    process.kill(-child.pid, 'SIGKILL');
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
  await Promise.race([exited, delay(1000)]);
}

class DevTools {
  constructor(socket) {
    this.socket = socket;
    this.nextId = 0;
    this.pending = new Map();
    socket.addEventListener('message', ({ data }) => {
      const message = JSON.parse(data);
      if (!message.id) return;
      const pending = this.pending.get(message.id);
      if (!pending) return;
      this.pending.delete(message.id);
      if (message.error) pending.reject(new Error(message.error.message));
      else pending.resolve(message.result);
    });
  }

  static async connect(url) {
    const socket = new WebSocket(url);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });
    return new DevTools(socket);
  }

  send(method, params = {}) {
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const { result, exceptionDetails } = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description ?? 'Browser evaluation failed');
    }
    return result.value;
  }

  close() {
    this.socket.close();
  }
}

const port = await getFreePort();
const baseUrl = `http://127.0.0.1:${port}/`;
const tempDir = await mkdtemp(path.join(os.tmpdir(), 'juhi-page-contrast-'));
let serverOutput = '';
let vite;
let chromium;
let devtools;
let failed = false;

function reportFailure(context, message) {
  failed = true;
  console.error(`FAIL ${context}: ${message}`);
}

async function waitForPage(pageId) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (await devtools.evaluate(
      `document.readyState === "complete" && !!document.querySelector('[data-testid="${pageId}"]')`,
    )) return;
    await delay(100);
  }
  throw new Error(`Page ${pageId} did not render.`);
}

async function auditPage(route, theme, extraContext = '') {
  await devtools.evaluate(`(() => {
    localStorage.setItem('juhi-theme', '${theme}');
    document.documentElement.dataset.theme = '${theme}';
    document.querySelector('.site-shell').dataset.theme = '${theme}';
  })()`);

  const results = await devtools.evaluate(`(() => {
    const textRoot = document.querySelector('.site-shell');
    const visible = (element) => {
      const style = getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
      for (let parent = element; parent; parent = parent.parentElement) {
        if (parent.getAttribute('aria-hidden') === 'true') return false;
      }
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };
    const parseColor = (value) => {
      const match = value.match(/rgba?\\(([^)]+)\\)/);
      if (!match) return null;
      const channels = match[1].split(/[\\s,\\/]+/).filter(Boolean).map(Number);
      if (channels.length < 3 || channels.some(Number.isNaN)) return null;
      return [channels[0], channels[1], channels[2], channels[3] ?? 1];
    };
    const composite = (foreground, background) => {
      const alpha = foreground[3];
      return [
        foreground[0] * alpha + background[0] * (1 - alpha),
        foreground[1] * alpha + background[1] * (1 - alpha),
        foreground[2] * alpha + background[2] * (1 - alpha),
        1,
      ];
    };
    const backgroundAt = (element) => {
      const chain = [];
      for (let node = element; node; node = node.parentElement) chain.unshift(node);
      let color = parseColor(getComputedStyle(document.documentElement).backgroundColor) ?? [255, 255, 255, 1];
      for (const node of chain) {
        const background = parseColor(getComputedStyle(node).backgroundColor);
        if (background) color = composite(background, color);
      }
      return color;
    };
    const luminance = (color) => {
      const linear = color.slice(0, 3).map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
    };
    const contrast = (first, second) => {
      const a = luminance(first);
      const b = luminance(second);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    };
    const describe = (element) => element.dataset.testid
      || element.id
      || element.getAttribute('aria-label')
      || element.className?.baseVal
      || (typeof element.className === 'string' ? element.className : '')
      || element.tagName.toLowerCase();
    const text = [];
    let textChecked = 0;
    for (const element of textRoot.querySelectorAll('*')) {
      if (!visible(element)) continue;
      const directText = [...element.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent.trim())
        .filter(Boolean)
        .join(' ');
      if (!directText) continue;
      const style = getComputedStyle(element);
      const foreground = parseColor(style.color);
      const background = backgroundAt(element);
      if (!foreground) continue;
      textChecked += 1;
      const ratio = contrast(foreground, background);
      const fontSize = parseFloat(style.fontSize);
      const fontWeight = Number.parseInt(style.fontWeight, 10) || 400;
      const isLargeText = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const requiredRatio = isLargeText ? 3 : 4.5;
      if (ratio < requiredRatio) {
        text.push({ element: describe(element), sample: directText.slice(0, 60), ratio, requiredRatio });
      }
    }
    const controls = [];
    const candidates = [
      ...document.querySelectorAll('.topbar button, .topbar select, .topbar a.button, .topbar .talk-link, [data-testid="${route.page}"] ${controlSelector}, dialog[open] ${controlSelector}'),
    ].filter((element, index, items) => items.indexOf(element) === index && visible(element));
    for (const element of candidates) {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      const borderWidth = Math.max(
        parseFloat(style.borderTopWidth) || 0,
        parseFloat(style.borderRightWidth) || 0,
        parseFloat(style.borderBottomWidth) || 0,
        parseFloat(style.borderLeftWidth) || 0,
      );
      const border = parseColor(style.borderTopColor);
      const fill = backgroundAt(element);
      const outside = element.parentElement ? backgroundAt(element.parentElement) : fill;
      const borderOutside = border && borderWidth > 0 ? contrast(border, outside) : 0;
      const borderInside = border && borderWidth > 0 ? contrast(border, fill) : 0;
      const fillOutside = contrast(fill, outside);
      const ratio = Math.max(Math.min(borderOutside, borderInside), fillOutside);
      if (ratio < 3) {
        controls.push({ element: describe(element), ratio, borderWidth, tag: element.tagName.toLowerCase() });
      }
      if (rect.width === 0 || rect.height === 0) continue;
    }
    return {
      textChecked,
      textFailures: text,
      controlCount: candidates.length,
      controlFailures: controls,
    };
  })()`);

  const context = `${route.path} ${theme}${extraContext}`;
  if (results.textChecked === 0) reportFailure(context, 'No visible text samples were available to inspect.');
  for (const item of results.textFailures) {
    reportFailure(context, `${item.element} text "${item.sample}" is ${item.ratio.toFixed(2)}:1; needs ${item.requiredRatio}:1.`);
  }
  for (const item of results.controlFailures) {
    reportFailure(context, `${item.element} ${item.tag} boundary is ${item.ratio.toFixed(2)}:1; needs 3:1.`);
  }
  console.log(
    `${results.textFailures.length || results.controlFailures.length ? 'CHECK' : 'PASS'} ${context}: ${results.textChecked} text samples, ${results.controlCount} controls inspected.`,
  );
}

try {
  vite = spawn('pnpm', ['--filter', '@workspace/juhi-portfolio', 'run', 'dev'], {
    cwd: workspaceRoot,
    env: { ...process.env, PORT: String(port), BASE_PATH: '/' },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: true,
  });
  vite.stdout.setEncoding('utf8').on('data', (chunk) => { serverOutput += chunk; });
  vite.stderr.setEncoding('utf8').on('data', (chunk) => { serverOutput += chunk; });
  await waitForServer(baseUrl, vite, () => serverOutput);

  chromium = spawn(chromiumPath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-background-networking',
    '--remote-debugging-port=0',
    `--user-data-dir=${path.join(tempDir, 'profile')}`,
    'about:blank',
  ], { stdio: 'ignore', detached: true });

  const activePortFile = path.join(tempDir, 'profile', 'DevToolsActivePort');
  let debuggingPort;
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      [debuggingPort] = (await readFile(activePortFile, 'utf8')).split('\n');
      break;
    } catch {
      if (chromium.exitCode !== null) throw new Error('Chromium exited before starting DevTools.');
      await delay(100);
    }
  }
  if (!debuggingPort) throw new Error('Chromium DevTools did not start.');

  let targets;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const response = await fetch(`http://127.0.0.1:${debuggingPort}/json/list`);
    targets = await response.json();
    if (targets.some((target) => target.type === 'page')) break;
    await delay(100);
  }
  const page = targets.find((target) => target.type === 'page');
  if (!page) throw new Error('Chromium did not create a page target.');

  devtools = await DevTools.connect(page.webSocketDebuggerUrl);
  await devtools.send('Page.enable');
  await devtools.send('Runtime.enable');
  await devtools.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  await devtools.send('Page.navigate', { url: baseUrl });
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (await devtools.evaluate('document.readyState === "complete"')) break;
    await delay(100);
  }
  await devtools.evaluate("localStorage.setItem('juhi-readable', 'false')");

  for (const route of routes) {
    for (const theme of themes) {
      await devtools.evaluate(`localStorage.setItem('juhi-theme', '${theme}')`);
      await devtools.send('Page.navigate', { url: `${baseUrl}${route.path.slice(1)}` });
      await waitForPage(route.page);
      await devtools.evaluate('document.fonts.ready');
      await auditPage(route, theme);
      if (route.page === 'page-not-found') {
        const fallback = await devtools.evaluate(`(() => {
          const page = document.querySelector('[data-testid="page-not-found"]');
          const homeLink = page?.querySelector('[data-testid="link-not-found-home"]');
          return {
            message: page?.querySelector('h2')?.textContent.trim() ?? '',
            explanation: page?.querySelector('p')?.textContent.trim() ?? '',
            homeLabel: homeLink?.textContent.trim() ?? '',
            homePath: homeLink ? new URL(homeLink.href).pathname : '',
          };
        })()`);
        const context = `${route.path} ${theme}`;
        if (
          fallback.message !== 'This page wandered off.'
          || fallback.explanation !== 'There is no notebook entry here yet. The rest of the portfolio is still close by.'
        ) {
          reportFailure(context, 'The fallback message or explanation is missing or has changed unexpectedly.');
        }
        if (fallback.homeLabel !== 'Back home' || fallback.homePath !== '/') {
          reportFailure(context, 'The Back home link is missing or does not point to the home page.');
        }
      }

      if (route.path === '/album') {
        const opened = await devtools.evaluate(`(() => {
          const button = document.querySelector('[data-testid="page-album"] .album-card-actions button');
          if (!button) return false;
          button.click();
          return true;
        })()`);
        if (!opened) {
          reportFailure(`/album ${theme} preview`, 'No Preview button was available.');
        } else {
          await delay(50);
          await auditPage(route, theme, ' preview');
        }
      }
    }
  }
} finally {
  devtools?.close();
  await stopProcess(chromium);
  await stopProcess(vite);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      await rm(tempDir, { recursive: true, force: true });
      break;
    } catch (error) {
      if (error.code !== 'EBUSY' || attempt === 4) throw error;
      await delay(100);
    }
  }
}

if (failed) process.exit(1);
console.log('All portfolio page text meets size-based WCAG AA contrast and control boundaries meet 3:1 in every theme.');
