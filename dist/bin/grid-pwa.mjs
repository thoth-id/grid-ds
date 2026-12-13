#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TEMPLATES = join(dirname(fileURLToPath(import.meta.url)), '..', 'pwa');

// Same values as the bg token in tokens.json.
const THEMES = {
  light: { bg: '#ffffff', statusBar: 'default' },
  dark: { bg: '#0e0e0e', statusBar: 'black' },
};

const ICONS = [
  ['icon-192.png', 192, 'Android home screen and install prompt'],
  ['icon-512.png', 512, 'Splash screen and install dialog'],
  ['icon-512-maskable.png', 512, 'Same art with the logo inside the central 80%, edge to edge background'],
  ['icon.svg', 'any', 'Vector icon (optional but recommended)'],
  ['apple-touch-icon.png', 180, 'iOS home screen, opaque square'],
  ['badge-72.png', 72, 'Notification badge, white shape on transparent'],
];

const USAGE = `Usage: grid-pwa init --name "My Shop" [options]

Writes manifest.webmanifest and sw.js, then prints the <head> snippet and the icons to create.

Options:
  --name <text>         App name (required)
  --short-name <text>   Name under the home screen icon (default: first 12 characters of the name)
  --out <dir>           Folder to write to (default: public)
  --start-url <path>    Page opened from the icon (default: /)
  --scope <path>        Pages that belong to the app (default: /)
  --theme light|dark    Colours for the manifest and the status bar (default: light)
  --offline             Turn on the offline page in sw.js
  --force               Overwrite existing files
  -h, --help            Show this help`;

function parse(argv) {
  const flags = new Set(['force', 'offline', 'help']);
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a.startsWith('--')) {
      const [k, inline] = a.slice(2).split(/=(.*)/s);
      if (flags.has(k)) out[k] = true;
      else {
        const v = inline ?? argv[++i];
        if (v === undefined || v.startsWith('--')) fail(`Missing value for --${k}`);
        out[k] = v;
      }
    } else out._.push(a);
  }
  return out;
}

function fail(msg) {
  console.error(`grid-pwa: ${msg}`);
  process.exit(1);
}

const asJson = (v) => JSON.stringify(v).slice(1, -1);
const asHtml = (v) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function fill(text, vars, escape) {
  return text.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? escape(vars[k]) : m));
}

function init(o) {
  if (!o.name) fail('--name is required');
  const theme = o.theme || 'light';
  if (!THEMES[theme]) fail('--theme must be light or dark');
  const startUrl = o['start-url'] || '/';
  const vars = {
    name: o.name,
    short_name: o['short-name'] || o.name.slice(0, 12),
    start_url: startUrl,
    scope: o.scope || '/',
    background_color: THEMES[theme].bg,
    theme_color: THEMES[theme].bg,
    status_bar_style: THEMES[theme].statusBar,
  };
  const out = resolve(o.out || 'public');
  const files = {
    'manifest.webmanifest': fill(readFileSync(join(TEMPLATES, 'manifest.webmanifest'), 'utf8'), vars, asJson),
    'sw.js': readFileSync(join(TEMPLATES, 'sw.js'), 'utf8').replace('const OFFLINE = false;', `const OFFLINE = ${o.offline ? 'true' : 'false'};`),
  };
  const taken = Object.keys(files).filter((f) => existsSync(join(out, f)));
  if (taken.length && !o.force) fail(`${taken.join(' and ')} already exist${taken.length > 1 ? '' : 's'} in ${out}. Use --force to overwrite.`);

  mkdirSync(out, { recursive: true });
  for (const [f, text] of Object.entries(files)) {
    writeFileSync(join(out, f), text);
    console.log(`wrote ${join(o.out || 'public', f)}`);
  }

  const dir = join(o.out || 'public', 'icons');
  console.log('\nAdd this inside <head> (index.html, or app/layout.tsx in Next.js):\n');
  console.log(fill(readFileSync(join(TEMPLATES, 'head.html'), 'utf8'), vars, asHtml).trimEnd());
  console.log(`\nCreate these icons in ${dir}/ (this tool cannot resize images):\n`);
  for (const [f, size, note] of ICONS) console.log(`  ${f.padEnd(24)}${(size === 'any' ? 'any size' : `${size}x${size}`).padEnd(10)}${note}`);
  console.log(`\nFrom a square 1024x1024 PNG named icon.png, on macOS:\n`);
  for (const [f, size] of ICONS) if (typeof size === 'number' && f !== 'icon-512-maskable.png') console.log(`  sips -z ${size} ${size} icon.png --out ${dir}/${f}`);
  console.log(`\nFor icon-512-maskable.png, shrink the logo to about 80% of the canvas and keep the background full-bleed, then export 512x512.`);
  console.log(`Register the worker in your app with pwa.registerServiceWorker('/sw.js') from @thoth-dev/grid-ds, and serve over HTTPS (localhost is fine).`);
}

const args = parse(process.argv.slice(2));
const cmd = args._[0];
if (args.help || !cmd) console.log(USAGE);
else if (cmd === 'init') init(args);
else fail(`Unknown command "${cmd}". Run grid-pwa --help.`);
