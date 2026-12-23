"""On-demand visual check: renders a base ref and the current tree on this machine and compares them. No images are committed.

usage: python3 -I scripts/visual.py [--base main] [--comp A,B] [--theme light|dark] [--density compact|comfortable|default] [--only react|gpui]
Renders the base ref (default `main`) in a temporary git worktree and the current tree, each preview alone in headless Chrome and each
GPUI playground page (`playgrounds/gpui --page <name> --shot`), then writes the differences to harness/visual/diff/. The worktree is removed
afterwards. Exit code 1 means something differs or did not render: look at the diffs, a change you meant to make shows up there too.
- React: 900px wide and as tall as the `height=` card hint, in light, dark and comfortable light (`--theme` and `--density` pick one).
  Renders are made deterministic by: animations and transitions off, a fixed seed for Math.random, a fixed clock, `window.__GRID_STILL = true`
  before any script runs (demo hooks with live motion should check it and stay still), and Chrome's virtual time.
- GPUI: the page screenshot at the size the gallery gives it, same variants. Skipped when either tree has no playgrounds/gpui (`examples/gpui` before ADR 0022). The first run
  builds both trees (CARGO_TARGET_DIR is used if set, else harness/visual/cargo-target).
- An image fails when its size differs or more than 0.1% of its pixels differ by more than 16 in any channel. Pages that exist in one tree
  only are listed, and do not fail.
Output: harness/visual/{base,head}/ (bundles and pages), shots/{base,head}/<react|gpui>/<Name>/<theme>-<density>.png, diff/.
"""
import argparse, concurrent.futures, hashlib, html, json, os, re, shutil, struct, subprocess, sys, tempfile, time, urllib.request, zlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gallery import snake
from layout import ROOT

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
OUT = ROOT + '/harness/visual'
VENDOR = OUT + '/vendor'
WIDTH = 900
WORKERS = min(6, os.cpu_count() or 4)
VARIANTS = [('light', 'default'), ('dark', 'default'), ('light', 'comfortable')]
CHANNEL_THRESHOLD = 16
MAX_DIFF_RATIO = 0.001
STILL_CSS = '*{animation:none!important;transition:none!important;caret-color:transparent!important}'
# A seeded Math.random and a clock fixed at noon UTC on 2026-06-15, so previews that draw random data or show today's date look the same on every run.
PRELUDE = ('window.__GRID_STILL=true;(function(){var s=123456789;Math.random=function(){s=(s*1664525+1013904223)>>>0;return s/4294967296};'
           'var D=Date,T=D.UTC(2026,5,15,12);function F(a,b,c,d,e,f,g){return arguments.length?new(Function.prototype.bind.apply(D,[null].concat([].slice.call(arguments))))():new D(T)}'
           'F.prototype=D.prototype;F.now=function(){return T};F.UTC=D.UTC;F.parse=D.parse;window.Date=F})();'
           'window.__errors=[];var ce=console.error;console.error=function(){__errors.push([].map.call(arguments,String).join(" ").slice(0,300));ce.apply(console,arguments)};'
           'window.onerror=function(m){__errors.push(String(m))};')


def tree_previews(tree):
    """{name: folder holding preview.html} of a checkout: components first, then page templates and the playground pages (`examples/` before ADR 0022)."""
    found = {}
    for sub in ('packages/react/src/components', 'templates', 'examples', 'examples/react/pages', 'playgrounds/react/pages'):
        base = f'{tree}/{sub}'
        for n in sorted(os.listdir(base)) if os.path.isdir(base) else []:
            if os.path.isfile(f'{base}/{n}/preview.html'):
                found.setdefault(n, f'{base}/{n}')
    return found


def tokens_css(tree):
    t = json.load(open(tree + '/shared/tokens.json'))
    def val(tok, th):
        v = tok['value']; v = v if isinstance(v, str) else v.get(th, v['light'])
        mm = re.fullmatch(r'\{(.+)\}', v)
        return f'var(--gds-{mm.group(1)})' if mm else v
    css = []
    for th in ['light', 'dark']:
        sel = ':root, [data-gds-theme="light"]' if th == 'light' else '[data-gds-theme="dark"]'
        css.append(sel + '{' + ''.join(f'--gds-{c["name"]}:{val(c, th)};' for c in t['color']['tokens'] + t['shadow']['tokens']) + '}')
    css.append(':root{' + ''.join(f'--gds-{c["name"]}:{c["value"]};' for fam in ('spacing', 'radius', 'size') for c in t[fam]['tokens']) + ''.join(f'--gds-font-{k}:{v};' for k, v in t['type']['families'].items()) + '}')
    return '\n'.join(css)


def cached(url, ext=None):
    """Downloads `url` once into harness/visual/vendor and returns its path. Network timing then cannot change a render."""
    os.makedirs(VENDOR, exist_ok=True)
    name = hashlib.sha1(url.encode()).hexdigest()[:16] + (ext or os.path.splitext(url.split('?')[0])[1])
    path = f'{VENDOR}/{name}'
    if not os.path.isfile(path):
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/130 Safari/537.36'})
        with urllib.request.urlopen(req, timeout=30) as r: data = r.read()
        open(path, 'wb').write(data)
    return path


def localize_fonts(out):
    """Replaces the Google Fonts @imports of bundle.css with the stylesheets and font files cached locally."""
    css = open(out + '/bundle.css').read()
    def one(m):
        sheet = open(cached(m.group(1), '.css')).read()
        return re.sub(r'url\((https://[^)]+)\)', lambda f: f'url({os.path.relpath(cached(f.group(1), ".woff2"), out)})', sheet)
    open(out + '/bundle.css', 'w').write(re.sub(r"@import url\(['\"](https://fonts\.googleapis\.com/[^'\"]+)['\"]\);", one, css))


def prepare(tree, out):
    """Builds the bundle of a checkout with its own assemble.py, and its tokens, into `out`, so pages can link them relatively."""
    os.makedirs(out + '/pages', exist_ok=True)
    r = subprocess.run([sys.executable, '-I', f'{tree}/scripts/assemble.py', '--out', out], cwd=tree, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f'assemble.py failed in {tree}:\n{(r.stdout + r.stderr)[-2000:]}')
    localize_fonts(out)
    open(out + '/tokens.css', 'w').write(tokens_css(tree))


def preview_height(folder):
    return int(re.search(r'height=(\d+)', open(f'{folder}/preview.html').read()).group(1))


def write_page(folder, out, name, theme, density, tail=''):
    """Writes a standalone page for one preview, wrapped like check.py does, and returns its path. `tail` goes after the body."""
    src = open(f'{folder}/preview.html').read()
    style = re.sub(r'body\s*\{\s*margin:\s*0;\s*padding:\s*16px;?\s*\}', '', re.search(r'<style>(.*?)</style>', src, re.S).group(1))
    body = re.search(r'<body>(.*?)</body>', src, re.S).group(1)
    dens = '' if density == 'default' else f' data-gds-density="{density}"'
    react = ''.join(f'<script src="{os.path.relpath(cached(f"https://cdn.jsdelivr.net/npm/{p}@18.3.1/umd/{p}.production.min.js"), out + "/pages")}"></script>' for p in ('react', 'react-dom'))
    page = (f'<!doctype html><html lang="en" data-gds-theme="{theme}"{dens}><head><meta charset="utf-8"><title>{html.escape(name)}</title>'
            f'<link rel="stylesheet" href="../tokens.css"><link rel="stylesheet" href="../bundle.css">'
            f'<style>body{{margin:0;padding:16px;background:var(--gds-bg);color:var(--gds-ink);font-family:var(--gds-font-sans)}}{style}</style>'
            f'<script>{PRELUDE}</script>{react}<script src="../bundle.js"></script></head><body>{body}{tail}<style>{STILL_CSS}</style></body></html>')
    path = f'{out}/pages/{name}-{theme}-{density}.html'
    open(path, 'w').write(page)
    return path


def chrome(args, timeout=30, scale=1):
    os.makedirs(OUT, exist_ok=True)
    ud = tempfile.mkdtemp(prefix='grid-chrome-', dir=OUT)
    flags = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=8000',
             f'--force-device-scale-factor={scale}', '--font-render-hinting=none', f'--user-data-dir={ud}']
    try:
        for _ in range(2):
            try:
                return subprocess.run([CHROME, *flags, *args], capture_output=True, text=True, timeout=timeout).stdout
            except subprocess.TimeoutExpired:
                pass
        return ''
    finally:
        shutil.rmtree(ud, ignore_errors=True)


def shoot_react(job):
    """job: (folder, out, name, theme, density, dest, width, scale). Returns (job, rendered)."""
    folder, out, name, theme, density, dest, width, scale = job
    page = write_page(folder, out, name, theme, density)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if os.path.exists(dest): os.remove(dest)
    chrome([f'--screenshot={dest}', f'--window-size={width},{preview_height(folder)}', 'file://' + page], scale=scale)
    return job, os.path.isfile(dest)


def gpui_app(tree):
    """(folder, crate name) of the GPUI app of a checkout, which had other names before ADR 0022."""
    old = tree + '/examples/gpui'
    return (old, 'grid-gallery-gpui') if os.path.isfile(old + '/Cargo.toml') else (tree + '/playgrounds/gpui', 'grid-playground-gpui')


def gpui_pages(tree):
    """Pages of the GPUI app of a checkout, from its generated catalog, or [] when it has none."""
    path = gpui_app(tree)[0] + '/src/catalog.rs'
    return re.findall(r'page: (?:Some\()?"(\w+)"', open(path).read()) if os.path.isfile(path) else []


def build_gpui(tree, dest):
    """Builds the gallery of a checkout and copies the binary to `dest` (the fonts are inside it)."""
    folder, crate = gpui_app(tree)
    env = dict(os.environ)
    target = env.setdefault('CARGO_TARGET_DIR', OUT + '/cargo-target')
    r = subprocess.run(['cargo', 'build', '--quiet', '--manifest-path', folder + '/Cargo.toml'], env=env, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f'cargo build failed in {folder}:\n{r.stderr[-2000:]}')
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    shutil.copyfile(f'{target}/debug/{crate}', dest)
    os.chmod(dest, 0o755)


def shoot_gpui(job):
    """job: (binary, page, theme, density, dest). Returns (job, rendered)."""
    binary, page, theme, density, dest = job
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if os.path.exists(dest): os.remove(dest)
    args = [binary, '--page', page, '--shot', dest] + (['--dark'] if theme == 'dark' else []) + ([] if density == 'default' else ['--density', density])
    subprocess.run(args, capture_output=True, text=True, timeout=60)
    return job, os.path.isfile(dest)


def read_png(path):
    """Decodes an 8-bit RGB or RGBA PNG (what Chrome writes) into (width, height, RGBA bytes)."""
    data = open(path, 'rb').read()
    assert data[:8] == b'\x89PNG\r\n\x1a\n', 'not a PNG'
    pos, idat = 8, []
    while pos < len(data):
        n, kind = struct.unpack('>I4s', data[pos:pos + 8])
        chunk = data[pos + 8:pos + 8 + n]
        if kind == b'IHDR': w, h, depth, ctype, _, _, interlace = struct.unpack('>IIBBBBB', chunk)
        elif kind == b'IDAT': idat.append(chunk)
        pos += 12 + n
    assert depth == 8 and ctype in (2, 6) and interlace == 0, f'unsupported PNG (depth {depth}, type {ctype})'
    bpp = 3 if ctype == 2 else 4
    raw, stride = zlib.decompress(b''.join(idat)), w * bpp
    rows, prev = [], bytearray(stride)
    for y in range(h):
        f = raw[y * (stride + 1)]
        cur = bytearray(raw[y * (stride + 1) + 1:(y + 1) * (stride + 1)])
        if f == 1:
            for i in range(bpp, stride): cur[i] = (cur[i] + cur[i - bpp]) & 255
        elif f == 2:
            cur = bytearray((a + b) & 255 for a, b in zip(cur, prev))
        elif f == 3:
            for i in range(stride): cur[i] = (cur[i] + (((cur[i - bpp] if i >= bpp else 0) + prev[i]) >> 1)) & 255
        elif f == 4:
            for i in range(stride):
                a = cur[i - bpp] if i >= bpp else 0; b = prev[i]; c = prev[i - bpp] if i >= bpp else 0
                pa, pb, pc = abs(b - c), abs(a - c), abs(a + b - 2 * c)
                cur[i] = (cur[i] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        rows.append(cur); prev = cur
    if bpp == 4: return w, h, b''.join(rows)
    px = bytearray(w * h * 4)
    for y, r in enumerate(rows):
        base = y * w * 4
        px[base:base + w * 4:4], px[base + 1:base + w * 4:4], px[base + 2:base + w * 4:4] = r[0::3], r[1::3], r[2::3]
        px[base + 3:base + w * 4:4] = b'\xff' * w
    return w, h, bytes(px)


def write_png(path, w, h, rgba):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    raw = b''.join(b'\x00' + rgba[y * w * 4:(y + 1) * w * 4] for y in range(h))
    def chunk(k, d): return struct.pack('>I', len(d)) + k + d + struct.pack('>I', zlib.crc32(k + d))
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 6)) + chunk(b'IEND', b''))


def compare(job):
    """Returns (key, status, ratio): status is ok, differs or size."""
    key, base, new, diff = job
    if open(base, 'rb').read() == open(new, 'rb').read(): return key, 'ok', 0.0
    bw, bh, bp = read_png(base); nw, nh, np_ = read_png(new)
    if (bw, bh) != (nw, nh): return key, f'size {bw}x{bh} -> {nw}x{nh}', 1.0
    changed, out = 0, bytearray(len(bp))
    for i in range(0, len(bp), 4):
        if bp[i:i + 4] == np_[i:i + 4]:
            out[i:i + 4] = bytes((255 - (255 - bp[i]) // 5, 255 - (255 - bp[i + 1]) // 5, 255 - (255 - bp[i + 2]) // 5, 255))
        else:
            d = max(abs(bp[i] - np_[i]), abs(bp[i + 1] - np_[i + 1]), abs(bp[i + 2] - np_[i + 2]))
            if d > CHANNEL_THRESHOLD:
                changed += 1; out[i:i + 4] = b'\xff\x00\x00\xff'
            else:
                out[i:i + 4] = bytes((255 - (255 - bp[i]) // 5, 255 - (255 - bp[i + 1]) // 5, 255 - (255 - bp[i + 2]) // 5, 255))
    ratio = changed / (bw * bh)
    if ratio > MAX_DIFF_RATIO:
        write_png(diff, bw, bh, bytes(out)); return key, 'differs', ratio
    return key, 'ok', ratio


def render_tree(label, tree, react, gpui, variants, width_scale=(WIDTH, 1)):
    """Renders `react` ({name: folder}) and `gpui` (pages) of a checkout into harness/visual/shots/<label>. Returns the keys that did not render."""
    out = f'{OUT}/{label}'
    shots = f'{OUT}/shots/{label}'
    failed = []
    jobs = [(react[n], out, n, th, d, f'{shots}/react/{n}/{th}-{d}.png', width_scale[0], width_scale[1]) for n in react for th, d in variants]
    if jobs:
        prepare(tree, out)
        with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as ex:
            failed += [f'react/{j[2]}/{j[3]}-{j[4]}' for j, ok in ex.map(shoot_react, jobs) if not ok]
    if gpui:
        binary = f'{out}/gallery-gpui'
        build_gpui(tree, binary)
        gjobs = [(binary, p, th, d, f'{shots}/gpui/{p}/{th}-{d}.png') for p in gpui for th, d in variants]
        with concurrent.futures.ThreadPoolExecutor(max_workers=min(WORKERS, 4)) as ex:
            failed += [f'gpui/{j[1]}/{j[2]}-{j[3]}' for j, ok in ex.map(shoot_gpui, gjobs) if not ok]
    return failed


def main():
    a = argparse.ArgumentParser(description='Renders a base ref and the current tree and compares them.')
    a.add_argument('--base', default='main', help='git ref to compare with (default main)')
    a.add_argument('--comp', help='component names, A,B')
    a.add_argument('--theme', choices=['light', 'dark'])
    a.add_argument('--density', choices=['default', 'compact', 'comfortable'])
    a.add_argument('--only', choices=['react', 'gpui'], help='skip the other renderer')
    o = a.parse_args()
    variants = [(o.theme or 'light', o.density or 'default')] if o.theme or o.density else VARIANTS
    if subprocess.run(['git', 'rev-parse', '--verify', '--quiet', o.base + '^{commit}'], cwd=ROOT, capture_output=True).returncode:
        sys.exit(f'unknown git ref {o.base}')
    only = o.comp.split(',') if o.comp else None
    os.makedirs(OUT, exist_ok=True)
    shutil.rmtree(OUT + '/diff', ignore_errors=True); shutil.rmtree(OUT + '/shots', ignore_errors=True)
    t0 = time.time()
    work = tempfile.mkdtemp(prefix='grid-base-', dir=OUT)
    tree = work + '/tree'
    subprocess.run(['git', 'worktree', 'add', '--detach', '--quiet', tree, o.base], cwd=ROOT, check=True)
    try:
        os.symlink(ROOT + '/node_modules', tree + '/node_modules')
        react = {'base': tree_previews(tree), 'head': tree_previews(ROOT)}
        pages = {'base': gpui_pages(tree), 'head': gpui_pages(ROOT)}
        listed = ({k: set(v) for k, v in react.items()}, {k: set(v) for k, v in pages.items()})
        if only:
            keep = {snake(n) for n in only}
            react = {k: {n: f for n, f in v.items() if n in only} for k, v in react.items()}
            pages = {k: [p for p in v if p in keep] for k, v in pages.items()}
        if o.only == 'gpui': react = {'base': {}, 'head': {}}
        if o.only == 'react' or not (pages['base'] and pages['head']): pages = {'base': [], 'head': []}
        shared_react = {k: {n: f for n, f in v.items() if n in react['base'] and n in react['head']} for k, v in react.items()}
        shared_pages = [p for p in pages['head'] if p in pages['base']]
        failed = []
        for label, t in (('base', tree), ('head', ROOT)):
            failed += [f'{label} {k}' for k in render_tree(label, t, shared_react[label], shared_pages, variants)]
    finally:
        subprocess.run(['git', 'worktree', 'remove', '--force', tree], cwd=ROOT, capture_output=True)
        shutil.rmtree(work, ignore_errors=True)
        subprocess.run(['git', 'worktree', 'prune'], cwd=ROOT, capture_output=True)
    jobs = []
    for kind, names in (('react', list(shared_react['head'])), ('gpui', shared_pages)):
        for n in names:
            for th, d in variants:
                k = f'{kind}/{n}/{th}-{d}'
                if not any(k in f for f in failed):
                    jobs.append((k, f'{OUT}/shots/base/{k}.png', f'{OUT}/shots/head/{k}.png', f'{OUT}/diff/{kind}-{n}-{th}-{d}.png'))
    bad = []
    with concurrent.futures.ProcessPoolExecutor(max_workers=WORKERS) as ex:
        for k, status, ratio in ex.map(compare, jobs):
            if status != 'ok': bad.append((k, status, ratio))
    for k, status, ratio in bad:
        print(f'DIFF {k}: ' + (f'{ratio * 100:.2f}% pixels differ (harness/visual/diff/{k.replace("/", "-", 1).replace("/", "-")}.png)' if status == 'differs' else status))
    (r_all, g_all), scope = listed, set(only or [])
    new = [f'react {n}' for n in sorted(r_all['head'] - r_all['base']) if not only or n in scope]
    gone = [f'react {n}' for n in sorted(r_all['base'] - r_all['head']) if not only or n in scope]
    if not only:
        new += [f'gpui {n}' for n in sorted(g_all['head'] - g_all['base'])] if g_all['base'] else []
        gone += [f'gpui {n}' for n in sorted(g_all['base'] - g_all['head'])]
    for x in new: print(f'NEW  {x} (not in {o.base})')
    for x in gone: print(f'GONE {x} (not in the current tree)')
    for k in failed: print(f'FAIL {k}: no screenshot')
    skipped = '' if pages['head'] or o.only == 'react' else ', GPUI skipped (a tree has no GPUI app)'
    print(f'{len(jobs)} compared against {o.base}, {len(bad)} differ, {len(new)} new, {len(gone)} gone, {len(failed)} not rendered{skipped} in {time.time() - t0:.0f}s')
    sys.exit(1 if bad or failed else 0)


if __name__ == '__main__':
    main()
