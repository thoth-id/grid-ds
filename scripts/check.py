"""Render component previews in headless Chrome and report errors, test results and a screenshot.

usage: python3 -I scripts/check.py <suite|all> [--theme light|dark] [--comp A,B] [--test a,b] [--density compact|comfortable] [--width 900] [--tag name] [--react 18|19]
- Builds the whole bundle into harness/<suite>/.
- Previews: the ones that the tests of the suite open with frame('<Name>'), in the order the tests open them (a preview that animates only
  while on screen, like Meter, must be near the top), then any other preview whose name a test writes as a string, or the ones in --comp.
  `all` renders every preview and runs only the `all` test (every string has English and Portuguese).
- Tests live in packages/react/tests/<suite>.test.js, a suite named after what it covers. A file registers units with
  `window.__tests['name'] = async function () { return {...} }`; they run 600ms after render, one after the other, and their results are printed.
  Use them to click, type and dispatch pointer or keyboard events in the page.
- A `false` anywhere in a unit's result (objects only) fails the check unless the unit lists its path in
  `window.__expectFalse['name'] = ['a.b']`, a value that is false by design. A listed path that is not false fails too.
  A unit that compares with its own `is()` and throws on a mismatch sets `window.__expectFalse['name'] = null`.
  The mismatches are printed under `falses`.
"""
import argparse, html, json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from assemble import build
from layout import ROOT, previews, suites, test_file
from react import scripts as react_scripts

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
a = argparse.ArgumentParser()
a.add_argument('target', help='a test suite (a file in packages/react/tests) or all'); a.add_argument('--theme', default='light'); a.add_argument('--comp'); a.add_argument('--test')
a.add_argument('--density'); a.add_argument('--width', type=int, default=900); a.add_argument('--tag', help='output folder suffix, so parallel runs do not overwrite each other')
a.add_argument('--react', choices=['18', '19'], default='18', help='React version the previews load')
o = a.parse_args()
if o.target != 'all' and o.target not in suites():
    sys.exit(f'unknown suite {o.target}; use one of: all, ' + ', '.join(suites()))
out = f'{ROOT}/harness/{o.target}' + (f'-{o.tag}' if o.tag else '') + ('-r19' if o.react == '19' else '')
build(out)
react = react_scripts(out, o.react)
folders = previews()
test = ''.join(open(test_file(g)).read() + '\n' for g in (suites() if o.target == 'all' else [o.target]))
units = o.test.split(',') if o.test else ['all'] if o.target == 'all' else re.findall(r"window\.__tests\['(\w+)'\]", test)
if o.comp:
    comps = o.comp.split(',')
elif o.target == 'all':
    comps = sorted(folders)
else:
    opened = re.findall(r"frame\('(\w+)'\)", test)
    named = [n for n in re.findall(r"'(\w+)'", test) if n in folders]
    comps = list(dict.fromkeys(opened + named))
comps = [c for c in comps if c in folders]
t = json.load(open(ROOT + '/shared/tokens.json'))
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
    src = open(f'{folders[c]}/preview.html').read()
    style = re.sub(r'body\s*\{\s*margin:\s*0;\s*padding:\s*16px;?\s*\}', '', re.search(r'<style>(.*?)</style>', src, re.S).group(1))
    body = re.search(r'<body>(.*?)</body>', src, re.S).group(1)
    hgt = int(re.search(r'height=(\d+)', src).group(1))
    blocks.append((c, hgt, style, body)); total += hgt + 24
frames = ''.join(f'<iframe id="f-{c}" style="display:block;width:100%;height:{hgt}px;border:0;border-bottom:4px solid #f0f" srcdoc="{html.escape(page)}"></iframe>'
                 for c, hgt, page in [(c, hgt, f'<!doctype html><html data-gds-theme="{o.theme}"' + (f' data-gds-density="{o.density}"' if o.density else '') + f'><head><meta charset="utf-8"><link rel="stylesheet" href="tokens.css"><link rel="stylesheet" href="bundle.css"><style>body{{margin:0;padding:16px;background:var(--gds-bg);color:var(--gds-ink);font-family:var(--gds-font-sans)}}{st}</style><script>window.__errors=[];var ce=console.error;console.error=function(){{__errors.push([].map.call(arguments,String).join(" ").slice(0,300));ce.apply(console,arguments)}};window.onerror=function(m){{__errors.push(String(m))}};</script>{react}<script src="bundle.js"></script></head><body>{b}</body></html>') for c, hgt, st, b in blocks])
page = f'''<!doctype html><html><head><meta charset="utf-8"><base href="file://{out}/"></head><body style="margin:0;width:{o.width}px">{frames}
<pre id="__out"></pre><script>
window.frame = function (name) {{ return document.getElementById('f-' + name).contentWindow; }};
window.__tests = {{}};
window.__expectFalse = {{}};
{test}
window.addEventListener('load', function () {{ setTimeout(async function () {{
  var r = {{ errors: {{}} }};
  {json.dumps(comps)}.forEach(function (c) {{ var w = frame(c); r.errors[c] = (w.__errors || ['no __errors: page did not load']).slice(); if (!w.document.querySelector('body *:not(script)') || !w.document.body.innerText.trim() && !w.document.querySelector('svg,canvas,input')) r.errors[c].push('rendered nothing'); }});
  r.test = {{}};
  for (var u of {json.dumps(units)}) {{ try {{ r.test[u] = await window.__tests[u](); }} catch (e) {{ r.test[u] = 'THREW: ' + e.message; }} }}
  r.expectFalse = window.__expectFalse;
  document.getElementById('__out').textContent = JSON.stringify(r);
}}, 600); }});
</script></body></html>'''
open(out + f'/{o.theme}.html', 'w').write(page)
url = f'file://{out}/{o.theme}.html'
budget = 8000 + 6000 * len(units)
flags = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', f'--virtual-time-budget={budget}', f'--user-data-dir={out}/.chrome']
# Tests that click a download button would otherwise save into ~/Downloads, even in headless mode.
os.makedirs(f'{out}/.chrome/Default', exist_ok=True)
json.dump({'download': {'default_directory': f'{out}/.chrome/downloads', 'prompt_for_download': False}}, open(f'{out}/.chrome/Default/Preferences', 'w'))
dom = subprocess.run([CHROME, *flags, '--dump-dom', url], capture_output=True, text=True, timeout=300).stdout
mm = re.search(r'<pre id="__out">(.*?)</pre>', dom, re.S)
res = json.loads(html.unescape(mm.group(1))) if mm and mm.group(1) else {'errors': 'no result: page did not finish'}
def false_paths(value, path=''):
    if value is False:
        yield path
    elif isinstance(value, dict):
        for k, v in value.items():
            yield from false_paths(v, f'{path}.{k}' if path else k)
def unexpected_falses(res):
    found = []
    declared = res.get('expectFalse') or {}
    for unit, result in res['test'].items():
        if not isinstance(result, dict) or declared.get(unit, []) is None: continue
        got = list(false_paths(result))
        wanted = declared.get(unit, [])
        found += [f'{unit}.{p}: false, not declared in __expectFalse' for p in got if p not in wanted]
        found += [f'{unit}.{p}: declared false, got {json.dumps(result_at(result, p))}' for p in wanted if p not in got]
    return found
def result_at(value, path):
    for k in path.split('.'):
        value = value.get(k) if isinstance(value, dict) else None
    return value
if o.target != 'all' and isinstance(res.get('test'), dict): res['falses'] = unexpected_falses(res)
shot = f'{out}/{o.theme}.png'
subprocess.run([CHROME, *flags, f'--screenshot={shot}', f'--window-size={o.width},{min(total + 40, 6000)}', url], capture_output=True, timeout=300)
subprocess.run(['rm', '-rf', f'{out}/.chrome'])
print(json.dumps(res, indent=1)); print('screenshot:', shot)
