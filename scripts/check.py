"""Render a part's component previews in headless Chrome and report errors, test results and a screenshot.

usage: python3 -I scripts/check.py <part> [--theme light|dark] [--comp A,B] [--density compact|comfortable] [--width 900] [--tag name]
- Builds base + that part only into harness/<part>/.
- Previews: components/<Name>/preview.html for each export (or --comp, or a `// @previews A, B` line in the part).
- Optional src/tests/<part>.js may define `window.__test = async function () { return {...} }`; it runs 600ms after
  render and its result is printed. Use it to click, type and dispatch pointer or keyboard events in the page.
"""
import argparse, html, json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from assemble import build, ROOT, SRC

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
P = ROOT + '/project'
a = argparse.ArgumentParser()
a.add_argument('part'); a.add_argument('--theme', default='light'); a.add_argument('--comp')
a.add_argument('--density'); a.add_argument('--width', type=int, default=900); a.add_argument('--tag', help='output folder suffix, so parallel runs do not overwrite each other')
o = a.parse_args()
out = f'{ROOT}/harness/{o.part}' + (f'-{o.tag}' if o.tag else '')
exports = build(None, out) if o.part == 'all' else build([o.part], out) if os.path.exists(f'{SRC}/parts/{o.part}.js') else build([], out)
pj = open(f'{SRC}/parts/{o.part}.js').read() if os.path.exists(f'{SRC}/parts/{o.part}.js') else ''
m = re.search(r'// @previews ([^\n]*)', pj)
comps = o.comp.split(',') if o.comp else [n.strip() for n in m.group(1).split(',')] if m else exports
comps = sorted(d for d in os.listdir(P + '/components') if d != 'Cover') if o.part == 'all' and not o.comp else comps
comps = [c for c in comps if os.path.isfile(f'{P}/components/{c}/preview.html')]
t = json.load(open(P + '/tokens.json'))
def val(tok, th):
    v = tok['value']; v = v if isinstance(v, str) else v.get(th, v['light'])
    mm = re.fullmatch(r'\{(.+)\}', v)
    return f'var(--gds-{mm.group(1)})' if mm else v
css = []
for th in ['light', 'dark']:
    sel = ':root, [data-gds-theme="light"]' if th == 'light' else '[data-gds-theme="dark"]'
    css.append(sel + '{' + ''.join(f'--gds-{c["name"]}:{val(c, th)};' for c in t['color']['tokens'] + t['shadow']['tokens']) + '}')
css.append(':root{' + ''.join(f'--gds-{c["name"]}:{c["value"]};' for fam in ('spacing', 'radius', 'size') for c in t[fam]['tokens']) + ''.join(f'--gds-font-{k}:{v};' for k, v in t['type']['families'].items()) + '}')
open(out + '/tokens.css', 'w').write('\n'.join(css))
blocks, total = [], 0
for c in comps:
    src = open(f'{P}/components/{c}/preview.html').read()
    style = re.search(r'<style>(.*?)</style>', src, re.S).group(1).replace('body{margin:0;padding:16px}', '')
    body = re.search(r'<body>(.*?)</body>', src, re.S).group(1)
    hgt = int(re.search(r'height=(\d+)', src).group(1))
    blocks.append((c, hgt, style, body)); total += hgt + 24
frames = ''.join(f'<iframe id="f-{c}" style="display:block;width:100%;height:{hgt}px;border:0;border-bottom:4px solid #f0f" srcdoc="{html.escape(page)}"></iframe>'
                 for c, hgt, page in [(c, hgt, f'<!doctype html><html data-gds-theme="{o.theme}"' + (f' data-gds-density="{o.density}"' if o.density else '') + f'><head><meta charset="utf-8"><link rel="stylesheet" href="tokens.css"><link rel="stylesheet" href="bundle.css"><style>body{{margin:0;padding:16px;background:var(--gds-bg);color:var(--gds-ink);font-family:var(--gds-font-sans)}}{st}</style><script>window.__errors=[];var ce=console.error;console.error=function(){{__errors.push([].map.call(arguments,String).join(" ").slice(0,300));ce.apply(console,arguments)}};window.onerror=function(m){{__errors.push(String(m))}};</script><script src="https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js"></script><script src="https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js"></script><script src="bundle.js"></script></head><body>{b}</body></html>') for c, hgt, st, b in blocks])
test = open(f'{SRC}/tests/{o.part}.js').read() if os.path.exists(f'{SRC}/tests/{o.part}.js') else ''
page = f'''<!doctype html><html><head><meta charset="utf-8"><base href="file://{out}/"></head><body style="margin:0;width:{o.width}px">{frames}
<pre id="__out"></pre><script>
window.frame = function (name) {{ return document.getElementById('f-' + name).contentWindow; }};
{test}
window.addEventListener('load', function () {{ setTimeout(async function () {{
  var r = {{ errors: {{}} }};
  {json.dumps(comps)}.forEach(function (c) {{ var w = frame(c); r.errors[c] = (w.__errors || ['no __errors: page did not load']).slice(); if (!w.document.querySelector('body *:not(script)') || !w.document.body.innerText.trim() && !w.document.querySelector('svg,canvas,input')) r.errors[c].push('rendered nothing'); }});
  if (window.__test) {{ try {{ r.test = await window.__test(); }} catch (e) {{ r.test = 'THREW: ' + e.message; }} }}
  document.getElementById('__out').textContent = JSON.stringify(r);
}}, 600); }});
</script></body></html>'''
open(out + f'/{o.theme}.html', 'w').write(page)
url = f'file://{out}/{o.theme}.html'
flags = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=8000', f'--user-data-dir={out}/.chrome']
dom = subprocess.run([CHROME, *flags, '--dump-dom', url], capture_output=True, text=True, timeout=120).stdout
mm = re.search(r'<pre id="__out">(.*?)</pre>', dom, re.S)
res = json.loads(html.unescape(mm.group(1))) if mm and mm.group(1) else {'errors': 'no result: page did not finish'}
shot = f'{out}/{o.theme}.png'
subprocess.run([CHROME, *flags, f'--screenshot={shot}', f'--window-size={o.width},{min(total + 40, 6000)}', url], capture_output=True, timeout=120)
subprocess.run(['rm', '-rf', f'{out}/.chrome'])
print(json.dumps(res, indent=1)); print('screenshot:', shot)
