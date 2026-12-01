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
  { path: '/', page: 'page-home', navKey: 'home' },
  { path: '/about', page: 'page-about', navKey: 'about' },
  { path: '/work', page: 'page-work', navKey: 'work' },
  { path: '/volunteering', page: 'page-volunteering', navKey: 'volunteering' },
  { path: '/notes', page: 'page-notes', navKey: 'notes' },
  { path: '/album', page: 'page-album', navKey: 'album' },
  { path: '/contact', page: 'page-contact', navKey: 'contact' },
];
const themes = ['light', 'dark', 'pink'];
const viewports = [
  { name: 'desktop', width: 1280, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];
const tabbableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');
const navigationOnly = process.argv.includes('--navigation-only');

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
    if (child.exitCode !== null) {
      throw new Error(`Vite exited before becoming ready:\n${output()}`);
    }
    try {
      const response = await fetch(url);
      if (response.ok) return;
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
const tempDir = await mkdtemp(path.join(os.tmpdir(), 'juhi-keyboard-focus-'));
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
    const ready = await devtools.evaluate(
      `document.readyState === "complete" && !!document.querySelector('[data-testid="${pageId}"]')`,
    );
    if (ready) return;
    await delay(100);
  }
  throw new Error(`Page ${pageId} did not render.`);
}

async function pressKey(key, keyCode, modifiers = 0) {
  const code = key === 'Tab' ? 'Tab' : key === 'Escape' ? 'Escape' : 'Enter';
  await devtools.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key,
    code,
    windowsVirtualKeyCode: keyCode,
    modifiers,
  });
  await devtools.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key,
    code,
    windowsVirtualKeyCode: keyCode,
    modifiers,
  });
  await delay(35);
}

async function auditCurrentPageNavigation(route) {
  const navigationCurrentState = await devtools.evaluate(`(() => [...document.querySelectorAll('.nav [data-testid^="link-nav-"]')]
    .map((link) => ({
      testId: link.dataset.testid,
      ariaCurrent: link.getAttribute('aria-current'),
    })))()`);
  const currentNavigationLinks = navigationCurrentState.filter((link) => link.ariaCurrent === 'page');
  const expectedCurrentLink = `link-nav-${route.navKey}`;
  if (currentNavigationLinks.length !== 1 || currentNavigationLinks[0].testId !== expectedCurrentLink) {
    reportFailure(
      `${route.path} navigation`,
      `Expected only ${expectedCurrentLink} to expose aria-current="page"; found ${currentNavigationLinks.map((link) => link.testId).join(', ') || 'none'}.`,
    );
  } else if (navigationCurrentState.some((link) => link.testId !== expectedCurrentLink && link.ariaCurrent !== null)) {
    reportFailure(`${route.path} navigation`, 'A navigation link other than the current route claims a current-page state.');
  } else {
    console.log(`PASS ${route.path} navigation: only ${expectedCurrentLink} exposes aria-current="page".`);
  }
}

async function auditRoute(route, theme, viewport) {
  await devtools.send('Emulation.setDeviceMetricsOverride', {
    width: viewport.width,
    height: viewport.height,
    deviceScaleFactor: 1,
    mobile: viewport.width < 600,
  });
  await devtools.send('Page.navigate', { url: `${baseUrl}${route.path.slice(1)}` });
  await waitForPage(route.page);
  await auditCurrentPageNavigation(route);
  await devtools.evaluate('document.fonts.ready');
  await devtools.evaluate(`localStorage.setItem('juhi-theme', '${theme}')`);
  await devtools.evaluate(`document.querySelector('.site-shell').dataset.theme = '${theme}'`);

  await devtools.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)');
  await pressKey('Tab', 9);
  const firstStop = await devtools.evaluate(`(() => {
    const element = document.activeElement;
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      testId: element.dataset.testid,
      text: element.textContent.trim(),
      visible: rect.width > 0 && rect.height > 0 && rect.top >= 0 && rect.bottom <= innerHeight
        && style.visibility !== 'hidden' && style.display !== 'none',
    };
  })()`);
  if (firstStop.testId !== 'link-skip-content') {
    reportFailure(`${route.path} ${theme} ${viewport.name}`, 'The first Tab stop is not the skip-to-content link.');
  } else if (!firstStop.visible) {
    reportFailure(`${route.path} ${theme} ${viewport.name}`, 'The skip link is not visible when focused.');
  }
  await pressKey('Enter', 13);
  const skipResult = await devtools.evaluate(`(() => {
    const main = document.querySelector('#main-content');
    const rect = main.getBoundingClientRect();
    return {
      focused: document.activeElement === main,
      top: rect.top,
      bottom: rect.bottom,
      inViewport: rect.height > 0 && rect.top < innerHeight && rect.bottom > 0,
      contentTop: main.firstElementChild?.getBoundingClientRect().top ?? null,
    };
  })()`);
  if (!skipResult.focused) {
    reportFailure(`${route.path} ${theme} ${viewport.name}`, 'Activating the skip link did not move focus to main content.');
  }
  if (!skipResult.inViewport) {
    reportFailure(`${route.path} ${theme} ${viewport.name}`, 'Activating the skip link did not bring main content into view.');
  }
  if (skipResult.contentTop !== null && skipResult.contentTop >= -2 && skipResult.contentTop < viewport.height) {
    console.log(`PASS ${route.path} ${theme} ${viewport.name}: skip link is first, visible, and moves focus and view to main content.`);
  } else {
    reportFailure(`${route.path} ${theme} ${viewport.name}`, 'Activating the skip link did not bring the page content to the start of the viewport.');
  }
  await devtools.send('Page.navigate', { url: `${baseUrl}${route.path.slice(1)}` });
  await waitForPage(route.page);

  const expected = await devtools.evaluate(`(() => {
    const visible = (element) => {
      const style = getComputedStyle(element);
      return style.display !== 'none'
        && style.visibility !== 'hidden'
        && element.tabIndex >= 0
        && (element.offsetWidth || element.offsetHeight || element.getClientRects().length);
    };
    return [...document.querySelectorAll(${JSON.stringify(tabbableSelector)})]
      .filter(visible)
      .map((element) => ({
        key: element.dataset.testid || element.id || element.getAttribute('aria-label')
          || element.textContent.trim().replace(/\\s+/g, ' ').slice(0, 48),
        tag: element.tagName.toLowerCase(),
      }));
  })()`);
  if (!expected.length) {
    reportFailure(`${route.path} ${theme} ${viewport.name}`, 'No keyboard controls were found.');
    return;
  }

  await devtools.evaluate('document.activeElement.blur()');
  const visited = [];
  for (let index = 0; index < expected.length; index += 1) {
    await pressKey('Tab', 9);
    const result = await devtools.evaluate(`(() => {
      const element = document.activeElement;
      if (!element || element === document.body || element === document.documentElement) return null;
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      const outlineWidth = parseFloat(style.outlineWidth) || 0;
      const outlineOffset = parseFloat(style.outlineOffset) || 0;
      const parseColor = (color) => {
        const channels = color.match(/[\\d.]+/g);
        if (!channels || channels.length < 3) return null;
        return channels.slice(0, 3).map(Number);
      };
      const luminance = (color) => {
        const channels = parseColor(color);
        if (!channels) return null;
        const linear = channels.map((channel) => {
          const value = channel / 255;
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
      };
      const contrast = (first, second) => {
        const a = luminance(first);
        const b = luminance(second);
        if (a === null || b === null) return 0;
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      };
      let surface = element.parentElement;
      while (surface && Number(getComputedStyle(surface).backgroundColor.match(/,\\s*([\\d.]+)\\s*\\)$/)?.[1] ?? 1) < 0.99) {
        surface = surface.parentElement;
      }
      const surfaceColor = surface ? getComputedStyle(surface).backgroundColor : getComputedStyle(document.body).backgroundColor;
      const outlineContrast = contrast(style.outlineColor, surfaceColor);
      const shadowColors = style.boxShadow.match(/rgba?\\([^)]*\\)|#[\\da-f]{3,8}/gi) || [];
      const haloContrast = Math.max(0, ...shadowColors.map((color) => contrast(color, surfaceColor)));
      const inset = Math.max(0, outlineWidth + outlineOffset);
      const ring = {
        left: rect.left - inset,
        top: rect.top - inset,
        right: rect.right + inset,
        bottom: rect.bottom + inset,
      };
      const clipping = [];
      for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
        const ancestorStyle = getComputedStyle(ancestor);
        const ancestorRect = ancestor.getBoundingClientRect();
        const clipsX = ['hidden', 'clip', 'auto', 'scroll'].includes(ancestorStyle.overflowX);
        const clipsY = ['hidden', 'clip', 'auto', 'scroll'].includes(ancestorStyle.overflowY);
        if ((clipsX && (ring.left < ancestorRect.left - 1 || ring.right > ancestorRect.right + 1))
          || (clipsY && (ring.top < ancestorRect.top - 1 || ring.bottom > ancestorRect.bottom + 1))) {
          clipping.push(ancestor.className?.baseVal || ancestor.className || ancestor.tagName.toLowerCase());
        }
      }
      const center = document.elementFromPoint(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      );
      const centerInViewport = rect.left + rect.width / 2 >= 0
        && rect.left + rect.width / 2 < innerWidth
        && rect.top + rect.height / 2 >= 0
        && rect.top + rect.height / 2 < innerHeight;
      const covered = centerInViewport
        && center !== element
        && !element.contains(center)
        && !center.contains(element);
      const outlineVisible = style.outlineStyle !== 'none'
        && style.outlineStyle !== 'hidden'
        && outlineWidth >= 2
        && style.outlineColor !== 'transparent'
        && style.outlineColor !== 'rgba(0, 0, 0, 0)';
      return {
        key: element.dataset.testid || element.id || element.getAttribute('aria-label')
          || element.textContent.trim().replace(/\\s+/g, ' ').slice(0, 48),
        tag: element.tagName.toLowerCase(),
        outline: { style: style.outlineStyle, width: style.outlineWidth, offset: style.outlineOffset },
        outlineVisible,
        outlineContrast,
        haloContrast,
        rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom },
        clipping,
        covered,
        cover: covered ? {
          tag: center.tagName.toLowerCase(),
          className: typeof center.className === 'string' ? center.className : '',
        } : null,
        inViewport: rect.width > 0 && rect.height > 0
          && rect.right > 0 && rect.bottom > 0 && rect.left < innerWidth && rect.top < innerHeight,
      };
    })()`);
    if (!result) {
      reportFailure(`${route.path} ${theme} ${viewport.name}`, `Tab ${index + 1} did not focus a control.`);
      break;
    }
    visited.push(result.key);
    const context = `${route.path} ${theme} ${viewport.name} control ${index + 1} (${result.key})`;
    if (result.key !== expected[index].key) {
      reportFailure(context, `Unexpected Tab order; expected "${expected[index].key}".`);
    }
    if (!result.outlineVisible) {
      reportFailure(context, `Missing visible outline (${result.outline.style}, ${result.outline.width}).`);
    }
    if (Math.max(result.outlineContrast, result.haloContrast) < 3) {
      reportFailure(
        context,
        `Focus treatment contrast is ${Math.max(result.outlineContrast, result.haloContrast).toFixed(2)}:1 against its surface; needs 3:1.`,
      );
    }
    if (result.clipping.length) {
      reportFailure(context, `Focus outline may be clipped by ${result.clipping.join(', ')}.`);
    }
    if (result.covered) {
      reportFailure(context, `The focused control is covered by ${result.cover.tag}.${result.cover.className}.`);
    }
    if (!result.inViewport) reportFailure(context, 'The focused control did not scroll into view.');
  }
  if (visited.length === expected.length) {
    console.log(`PASS ${route.path} ${theme} ${viewport.name}: ${visited.length} controls in Tab order.`);
  }
}

async function auditAlbumPreview(theme) {
  await devtools.send('Page.navigate', { url: `${baseUrl}album` });
  await waitForPage('page-album');
  await devtools.evaluate('document.activeElement.blur()');
  const controls = await devtools.evaluate(`(() => [...document.querySelectorAll(${JSON.stringify(tabbableSelector)})]
    .filter((element) => {
      const style = getComputedStyle(element);
      return style.display !== 'none' && style.visibility !== 'hidden' && element.tabIndex >= 0
        && (element.offsetWidth || element.offsetHeight || element.getClientRects().length);
    })
    .map((element) => element.dataset.testid || element.id || element.getAttribute('aria-label')
      || element.textContent.trim().replace(/\\s+/g, ' ').slice(0, 48)))()`);
  const targetIndex = controls.findIndex((key) => key === 'Preview');
  if (targetIndex < 0) {
    reportFailure(`/album ${theme} preview`, 'No Preview button was found.');
    return;
  }
  for (let index = 0; index <= targetIndex; index += 1) await pressKey('Tab', 9);
  await devtools.evaluate('document.activeElement.click()');
  await delay(180);
  const opened = await devtools.evaluate(`(() => {
    const dialog = document.querySelector('.album-preview-dialog');
    const active = document.activeElement;
    const style = getComputedStyle(active);
    return {
      open: dialog.open,
      activeLabel: active.getAttribute('aria-label') || active.textContent.trim(),
      outlineStyle: style.outlineStyle,
      outlineWidth: parseFloat(style.outlineWidth) || 0,
      outlineOffset: parseFloat(style.outlineOffset) || 0,
      dialogContainsFocus: dialog.contains(active),
      activeTag: active.tagName.toLowerCase(),
      activeTestId: active.dataset.testid || '',
    };
  })()`);
  if (!opened.open) {
    reportFailure(
      `/album ${theme} preview`,
      `Enter did not open the preview dialog (focused ${opened.activeTag}: ${opened.activeLabel}).`,
    );
    return;
  }
  if (!opened.dialogContainsFocus) {
    reportFailure(`/album ${theme} preview`, 'Focus did not move into the preview dialog.');
  }
  if (opened.outlineStyle === 'none' || opened.outlineWidth < 2) {
    reportFailure(`/album ${theme} preview`, 'The initial dialog control has no visible focus outline.');
  }
  await pressKey('Escape', 27);
  const restored = await devtools.evaluate(`(() => ({
    open: document.querySelector('.album-preview-dialog').open,
    focusedPreview: document.activeElement.matches('.album-card-actions button'),
  }))()`);
  if (restored.open) reportFailure(`/album ${theme} preview`, 'Escape did not close the preview dialog.');
  if (!restored.focusedPreview) {
    reportFailure(`/album ${theme} preview`, 'Closing the dialog did not restore focus to its Preview button.');
  } else {
    console.log(`PASS /album ${theme} preview: dialog opens, receives focus, and restores focus on close.`);
  }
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

  if (navigationOnly) {
    for (const route of routes) {
      await devtools.send('Page.navigate', { url: `${baseUrl}${route.path.slice(1)}` });
      await waitForPage(route.page);
      await auditCurrentPageNavigation(route);
    }
  } else {
    for (const viewport of viewports) {
      for (const route of routes) {
        for (const theme of themes) {
          await devtools.evaluate(`localStorage.setItem('juhi-theme', '${theme}')`);
          await auditRoute(route, theme, viewport);
        }
      }
    }

    for (const theme of themes) {
      await devtools.evaluate(`localStorage.setItem('juhi-theme', '${theme}')`);
      await auditAlbumPreview(theme);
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
      if (!['EBUSY', 'ENOTEMPTY', 'EPERM'].includes(error.code) || attempt === 4) throw error;
      await delay(200);
    }
  }
}

if (failed) process.exitCode = 1;
