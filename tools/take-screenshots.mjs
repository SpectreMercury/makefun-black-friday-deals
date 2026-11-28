// Takes the entry's screenshots: real renders of app/ in headless Chrome, driven over the DevTools
// protocol so the phone view gets a true 390-pixel viewport. Node 22, no packages.
//
//   node serve.ts --port 8123 &        (the site)
//   node tools/take-screenshots.mjs    (writes screenshots/*.jpg from shots.json)

import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const site = process.env.SITE ?? 'http://localhost:8123/';
const chromePath = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const debugPort = 9333;
const maxBytes = 250 * 1024; // the gate takes at most 256 KiB a screenshot

const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const profile = mkdtempSync(join(tmpdir(), 'receipts-shots-'));
const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function openPageSocket() {
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json();
      const page = targets.find((target) => target.type === 'page');
      if (page) {
        const socket = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((done, fail) => { socket.onopen = done; socket.onerror = fail; });
        return socket;
      }
    } catch {}
    await sleep(200);
  }
  throw new Error('Chrome did not start');
}

function makeSender(socket) {
  let nextId = 0;
  const waiting = new Map();
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id && waiting.has(message.id)) {
      waiting.get(message.id)(message.result ?? message.error);
      waiting.delete(message.id);
    }
  };
  return (method, params = {}) => new Promise((done) => {
    const id = ++nextId;
    waiting.set(id, done);
    socket.send(JSON.stringify({ id, method, params }));
  });
}

async function capture(send, shot) {
  const { width, height } = shot.viewport;
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send('Page.navigate', { url: 'about:blank' });
  await send('Page.navigate', { url: site + shot.path });
  await sleep(1500);
  for (let quality = 80; quality >= 30; quality -= 6) {
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality });
    const bytes = Buffer.from(data, 'base64');
    if (bytes.length <= maxBytes) {
      writeFileSync(join(root, 'screenshots', shot.file), bytes);
      console.log(`${shot.file}  ${width}x${height}  quality ${quality}  ${bytes.length} bytes`);
      return;
    }
  }
  throw new Error(`${shot.file} does not fit in ${maxBytes} bytes`);
}

try {
  mkdirSync(join(root, 'screenshots'), { recursive: true });
  const socket = await openPageSocket();
  const send = makeSender(socket);
  await send('Page.enable');
  for (const shot of shots) await capture(send, shot);
  socket.close();
} finally {
  chrome.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}
