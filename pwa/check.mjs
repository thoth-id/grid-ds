// Checks the PWA templates and the grid-pwa CLI: node pwa/check.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import vm from 'node:vm';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const cli = join(here, 'grid-pwa.mjs');
const tokens = JSON.parse(readFileSync(join(here, '..', 'project', 'tokens.json'), 'utf8'));
const bg = tokens.color.tokens.find((t) => t.name === 'bg').value;

const template = JSON.parse(readFileSync(join(here, 'manifest.webmanifest'), 'utf8'));
for (const k of ['name', 'short_name', 'start_url', 'scope', 'display', 'background_color', 'theme_color', 'icons']) assert.ok(template[k], `template misses ${k}`);
assert.equal(template.display, 'standalone');
const sizes = template.icons.map((i) => `${i.sizes}:${i.purpose}`);
for (const s of ['192x192:any', '512x512:any', '512x512:maskable', 'any:any']) assert.ok(sizes.includes(s), `template misses icon ${s}`);

const handlers = {};
const shown = [];
const opened = [];
const sw = {
  location: { origin: 'https://app.test' },
  registration: { scope: 'https://app.test/shop/', showNotification: (title, o) => { shown.push({ title, ...o }); return Promise.resolve(); } },
  clients: { matchAll: () => Promise.resolve([]), openWindow: (u) => { opened.push(u); return Promise.resolve(); }, claim: () => Promise.resolve() },
  skipWaiting() {},
  addEventListener: (type, fn) => { handlers[type] = fn; },
};
vm.runInNewContext(readFileSync(join(here, 'sw.js'), 'utf8'), { self: sw, URL, Response, caches: {}, fetch: () => {} });
const push = (json, text = '') => {
  let p;
  handlers.push({ data: { json: () => JSON.parse(json), text: () => text }, waitUntil: (x) => { p = x; } });
  return p;
};
await push('null', 'null');
await push('"hi"', 'hi');
await push('{"title":"T","url":"https://evil.test/x"}');
assert.equal(shown[0].title, 'Notification');
assert.equal(shown[1].body, 'hi');
assert.equal(shown[0].data.url, 'https://app.test/');
assert.equal(shown[2].data.url, 'https://app.test/');
assert.equal(shown[0].icon, 'https://app.test/shop/icons/icon-192.png');
assert.equal(shown[0].badge, 'https://app.test/shop/icons/badge-72.png');
let click;
handlers.notificationclick({ notification: { close() {}, data: { url: 'https://evil.test/x' } }, waitUntil: (x) => { click = x; } });
await click;
assert.deepEqual(opened, ['https://app.test/']);

const dir = mkdtempSync(join(tmpdir(), 'grid-pwa-'));
try {
  const run = (...a) => spawnSync('node', [cli, ...a], { encoding: 'utf8' });
  const out = join(dir, 'public');
  const ok = run('init', '--name', 'Minha "Loja"', '--short-name', 'Loja', '--out', out, '--theme', 'dark');
  assert.equal(ok.status, 0, ok.stderr);
  const m = JSON.parse(readFileSync(join(out, 'manifest.webmanifest'), 'utf8'));
  assert.equal(m.name, 'Minha "Loja"');
  assert.equal(m.short_name, 'Loja');
  assert.equal(m.start_url, '/');
  assert.equal(m.background_color, bg.dark);
  assert.ok(!readFileSync(join(out, 'manifest.webmanifest'), 'utf8').includes('{{'));
  assert.ok(existsSync(join(out, 'sw.js')));
  assert.match(ok.stdout, /rel="manifest"/);
  assert.match(ok.stdout, /sips -z 192 192/);
  assert.match(ok.stdout, /apple-touch-icon\.png/);
  execFileSync('node', ['--check', join(out, 'sw.js')]);

  const again = run('init', '--name', 'X', '--out', out);
  assert.equal(again.status, 1);
  assert.match(again.stderr, /--force/);
  assert.equal(JSON.parse(readFileSync(join(out, 'manifest.webmanifest'), 'utf8')).name, 'Minha "Loja"');

  const forced = run('init', '--name', 'Nova', '--out', out, '--force', '--offline', '--start-url', '/app');
  assert.equal(forced.status, 0, forced.stderr);
  assert.equal(JSON.parse(readFileSync(join(out, 'manifest.webmanifest'), 'utf8')).start_url, '/app');
  assert.match(readFileSync(join(out, 'sw.js'), 'utf8'), /const OFFLINE = true;/);
  assert.equal(run('init', '--out', out).status, 1);

  const light = run('init', '--name', 'L', '--out', join(dir, 'l'));
  assert.equal(JSON.parse(readFileSync(join(dir, 'l', 'manifest.webmanifest'), 'utf8')).background_color, bg.light);
  assert.equal(light.status, 0);
  console.log('pwa templates and CLI ok');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
