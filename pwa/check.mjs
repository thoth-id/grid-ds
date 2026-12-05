// Checks the PWA templates and the grid-pwa CLI: node pwa/check.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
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
