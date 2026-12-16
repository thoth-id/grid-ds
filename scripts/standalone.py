"""Load only the built packages/react/dist/grid.css and packages/react/dist/index.js, the way an app does, and check the computed styles.

usage: python3 -I scripts/standalone.py
scripts/check.py injects its own tokens.css, so a broken packages/core/base.css (a lost font import, missing density defaults) passes there.
Here nothing is injected: Button, Input and Card are rendered in light and dark in each density and the page asserts
the font family and that the font loads, the control height per density and the colour tokens.
Needs the network: base.css imports IBM Plex from Google Fonts.
"""
import functools, html, http.server, json, os, re, shutil, subprocess, sys, tempfile, threading

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout import ROOT

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

PAGE = '''<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="grid.css">
<script type="importmap">{"imports":{"react":"data:text/javascript,SHIM","react-dom":"data:text/javascript,const D=window.ReactDOM;export default D;export const createPortal=D.createPortal;"}}</script>
<script src="https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
</head><body><div id="root"></div><pre id="__out"></pre>
<script>window.onerror = function (m) { document.getElementById('__out').textContent = JSON.stringify({error: String(m)}); };</script>
<script type="module">
import * as G from './index.js';
var h = React.createElement, out = {fonts: {}, cases: {}, error: null};
var tick = function () { return new Promise(function (r) { setTimeout(r, 50); }); };
try {
  ReactDOM.createRoot(document.getElementById('root')).render(h('div', null,
    h(G.Button, {variant: 'primary'}, 'Save'),
    h(G.Input, {placeholder: 'Name', 'aria-label': 'Name'}),
    h(G.Card, null, h(G.Card.Header, null, h(G.Card.Title, null, 'Monthly usage')), h(G.Card.Content, null, 'Body'))));
  await tick();
  var root = document.documentElement, q = function (s) { return document.querySelector(s); };
  var parts = {button: '.gds-btn', input: '.gds-input', card: '.gds-card'};
  var tokenFont = getComputedStyle(root).getPropertyValue('--gds-font-sans').trim();
  out.fonts.token = tokenFont;
  var fam = {};
  Object.keys(parts).forEach(function (k) { var el = q(parts[k]); fam[k] = el ? getComputedStyle(el).fontFamily : 'missing element'; });
  out.fonts.families = fam;
  out.fonts.loaded = false;
  try { await Promise.race([document.fonts.load('400 14px "IBM Plex Sans"'), new Promise(function (r) { setTimeout(r, 15000); })]); } catch (e) {}
  out.fonts.loaded = document.fonts.check('400 14px "IBM Plex Sans"') && Array.from(document.fonts).some(function (f) { return f.family.replace(/"/g, '') === 'IBM Plex Sans' && f.status === 'loaded'; });
  for (var theme of ['light', 'dark']) for (var dens of ['default', 'compact', 'comfortable']) {
    root.setAttribute('data-gds-theme', theme);
    if (dens === 'default') root.removeAttribute('data-gds-density'); else root.setAttribute('data-gds-density', dens);
    await tick();
    var cs = getComputedStyle(root), r = {};
    r.h = cs.getPropertyValue('--gds-h').trim();
    r.btnHeight = q('.gds-btn').getBoundingClientRect().height;
    ['ink', 'bg', 'line'].forEach(function (n) { r[n] = cs.getPropertyValue('--gds-' + n).trim(); });
    out.cases[theme + '/' + dens] = r;
  }
} catch (e) { out.error = String(e && e.stack || e); }
document.getElementById('__out').textContent = JSON.stringify(out);
</script></body></html>'''


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass


def heights():
    t = json.load(open(ROOT + '/shared/tokens.json'))
    size = {c['name']: float(c['value'][:-2]) for c in t['size']['tokens']}
    return {'default': size['control-md'], 'compact': size['control-sm'], 'comfortable': size['control-lg']}


def run():
    for f in ('grid.css', 'index.js'):
        if not os.path.exists(f'{ROOT}/packages/react/dist/{f}'): return False, f'packages/react/dist/{f} is missing; run scripts/assemble.py, package.py and npm.py first'
    tmp = tempfile.mkdtemp(prefix='gds-standalone-')
    try:
        for f in ('grid.css', 'index.js'): os.symlink(f'{ROOT}/packages/react/dist/{f}', f'{tmp}/{f}')
        names = sorted(set(re.findall(r'\bReact\.(\w+)', open(f'{ROOT}/packages/react/dist/index.js').read())))
        shim = 'const R=window.React;export default R;export const ' + ','.join(f'{n}=R.{n}' for n in names) + ';'
        open(tmp + '/index.html', 'w').write(PAGE.replace('SHIM', shim))
        handler = functools.partial(QuietHandler, directory=tmp)
        srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        flags = ['--headless=new', '--disable-gpu', '--virtual-time-budget=30000', f'--user-data-dir={tmp}/.chrome']
        dom = subprocess.run([CHROME, *flags, '--dump-dom', f'http://127.0.0.1:{srv.server_port}/index.html'], capture_output=True, text=True, timeout=120).stdout
        srv.shutdown()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    m = re.search(r'<pre id="__out">(.*?)</pre>', dom, re.S)
    if not m or not m.group(1): return False, 'no result: the page did not finish (is the network up? React comes from jsDelivr)'
    r = json.loads(html.unescape(m.group(1)))
    if r['error']: return False, 'page threw: ' + r['error'][:500]
    bad = []
    for k, v in r['fonts']['families'].items():
        if not v.replace('"', '').startswith('IBM Plex Sans'): bad.append(f'{k} font-family is {v}, expected IBM Plex Sans first')
    if not r['fonts']['loaded']:
        bad.append('IBM Plex Sans did not load (base.css imports it from fonts.googleapis.com: lost @import, or no network)')
    want, cases = heights(), r['cases']
    for key, c in cases.items():
        dens = key.split('/')[1]
        if not c['h']: bad.append(f'{key}: --gds-h is empty')
        if abs(c['btnHeight'] - want[dens]) > 0.5: bad.append(f'{key}: button height {c["btnHeight"]}px, expected {want[dens]:g}px')
        for n in ('ink', 'bg', 'line'):
            if not c[n]: bad.append(f'{key}: --gds-{n} is empty')
    for dens in want:
        for n in ('ink', 'bg', 'line'):
            if cases[f'light/{dens}'][n] and cases[f'light/{dens}'][n] == cases[f'dark/{dens}'][n]: bad.append(f'{dens}: --gds-{n} is the same in light and dark')
    hs = {d: cases[f'light/{d}']['h'] for d in want}
    if len(set(hs.values())) != 3: bad.append(f'--gds-h does not differ per density: {hs}')
    return not bad, '; '.join(bad) if bad else f'{len(cases)} theme and density combinations, IBM Plex Sans loaded'


if __name__ == '__main__':
    ok, msg = run()
    print(f'{"ok  " if ok else "FAIL"} standalone: {msg}')
    sys.exit(0 if ok else 1)
