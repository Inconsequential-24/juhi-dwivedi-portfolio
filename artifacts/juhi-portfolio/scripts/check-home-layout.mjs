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

async function waitForServer(url, process, output) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (process.exitCode !== null) {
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
    globalThis.process.kill(-child.pid, 'SIGTERM');
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
  await Promise.race([exited, delay(1000)]);
  try {
    globalThis.process.kill(-child.pid, 'SIGKILL');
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
const tempDir = await mkdtemp(path.join(os.tmpdir(), 'juhi-home-layout-'));
let serverOutput = '';
let vite;
let chromium;
let devtools;
let failed = false;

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

  for (const viewport of [{ width: 1024, height: 576 }, { width: 390, height: 844 }]) {
    await devtools.send('Emulation.setDeviceMetricsOverride', {
      width: viewport.width,
      height: viewport.height,
      deviceScaleFactor: 1,
      mobile: viewport.width < 600,
    });
    await devtools.send('Page.navigate', { url: baseUrl });

    let ready = false;
    for (let attempt = 0; attempt < 80; attempt += 1) {
      ready = await devtools.evaluate(
        `document.readyState === "complete" && !!document.querySelector('[data-testid="page-home"]')`,
      );
      if (ready) break;
      await delay(100);
    }
    if (!ready) throw new Error(`Homepage did not render at ${viewport.width} × ${viewport.height}.`);
    await devtools.evaluate('document.fonts.ready');

    const report = await devtools.evaluate(`(() => {
      const rect = (element) => {
        const box = element.getBoundingClientRect();
        return { left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height };
      };
      const title = document.querySelector('.hero-name');
      const question = document.querySelector('[data-testid="link-home-question"]');
      const socials = [...document.querySelectorAll('.hero .socials a')];
      const mascot = document.querySelector('.hero-art');
      const footer = document.querySelector('.footer');
      const targets = [
        ['title', title],
        ['question link', question],
        ...socials.map((link, index) => ['profile link ' + (index + 1), link]),
        ['mascot', mascot],
      ];
      const overlaps = [];
      for (let first = 0; first < targets.length; first += 1) {
        const [firstName, firstElement] = targets[first];
        const firstRect = rect(firstElement);
        if (!firstRect.width || !firstRect.height) overlaps.push(firstName + ' is not visible');
        for (let second = first + 1; second < targets.length; second += 1) {
          const [secondName, secondElement] = targets[second];
          const secondRect = rect(secondElement);
          const intersectionWidth = Math.min(firstRect.right, secondRect.right) - Math.max(firstRect.left, secondRect.left);
          const intersectionHeight = Math.min(firstRect.bottom, secondRect.bottom) - Math.max(firstRect.top, secondRect.top);
          if (intersectionWidth > 1 && intersectionHeight > 1) {
            overlaps.push(firstName + ' overlaps ' + secondName);
          }
        }
      }
      const footerRect = rect(footer);
      return {
        overlaps,
        profileCount: socials.length,
        viewport: { width: innerWidth, height: innerHeight },
        footer: footerRect,
        documentHeight: document.documentElement.scrollHeight,
      };
    })()`);

    const label = `${viewport.width} × ${viewport.height}`;
    if (report.profileCount === 0) {
      failed = true;
      console.error(`FAIL ${label}: no public profile links were rendered.`);
    }
    if (report.overlaps.length) {
      failed = true;
      for (const issue of report.overlaps) console.error(`FAIL ${label}: ${issue}.`);
    }
    if (viewport.width === 1024) {
      if (report.footer.top < 0 || report.footer.bottom > viewport.height + 1
        || report.documentHeight > viewport.height + 1) {
        failed = true;
        console.error(
          `FAIL ${label}: footer is not fully in view (top ${Math.round(report.footer.top)}px, `
          + `bottom ${Math.round(report.footer.bottom)}px, document ${report.documentHeight}px).`,
        );
      } else {
        console.log(`PASS ${label}: hero elements do not overlap; footer is fully in view.`);
      }
    } else if (!report.overlaps.length && report.profileCount > 0) {
      console.log(`PASS ${label}: title, question, profile links, and mascot are visible without overlap.`);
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
