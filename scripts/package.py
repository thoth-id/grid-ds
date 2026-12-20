"""Write packages/react/dist/design/package/: tokens.css, grid.css (tokens + component styles), tailwind.css (v4) and tailwind.preset.js (v3). Run assemble.py first.

Also writes the self-hosted variant straight into packages/react/dist/ (the npm package): grid.local.css and fonts/. It stays out of packages/react/dist/design/, which has no use for the font files."""
import json, os, re, shutil, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout import ROOT, DESIGN

OUT = DESIGN + '/package'
t = json.load(open(ROOT + '/shared/tokens.json'))


def val(v, th):
    v = v if isinstance(v, str) else v.get(th, v['light'])
    m = re.fullmatch(r'\{(.+)\}', v)
    return f'var(--gds-{m.group(1)})' if m else v


colors = t['color']['tokens'] + t['shadow']['tokens']
styles = [s for g in t['type']['groups'] for s in g['styles']]
lines = ['/* Grid tokens. Set data-gds-theme="light" or "dark" on <html>; light is the default. */', ':root,', '[data-gds-theme="light"] {']
lines += [f'  --gds-{c["name"]}: {val(c["value"], "light")};' for c in colors] + ['}', '', '[data-gds-theme="dark"] {']
lines += [f'  --gds-{c["name"]}: {val(c["value"], "dark")};' for c in colors] + ['}', '', ':root {']
lines += [f'  --gds-{c["name"]}: {c["value"]};' for fam in ('spacing', 'radius', 'size') for c in t[fam]['tokens']]
lines += [f'  --gds-font-{k}: {v};' for k, v in t['type']['families'].items()] + ['}', '']
tokens = '\n'.join(lines)
os.makedirs(OUT, exist_ok=True)
open(OUT + '/tokens.css', 'w').write(tokens)

bundle = open(DESIGN + '/components/bundle.css').read()
imports = re.findall(r'@import url\([^)]*\);\n', bundle)
imports = [re.sub(r"&icon_names=[^&'\"]+", '', i) for i in imports]
rest = re.sub(r'@import url\([^)]*\);\n', '', bundle)
open(OUT + '/grid.css', 'w').write(''.join(imports) + '\n' + tokens + '\n' + rest)

# Same styles with the fonts served from fonts/ instead of Google, for strict CSP and offline apps.
NPM = ROOT + '/packages/react/dist'
os.makedirs(NPM, exist_ok=True)
open(NPM + '/grid.local.css', 'w').write(open(ROOT + '/shared/fonts/fonts.css').read() + '\n' + tokens + '\n' + rest)
shutil.rmtree(NPM + '/fonts', ignore_errors=True)
shutil.copytree(ROOT + '/shared/fonts', NPM + '/fonts', ignore=shutil.ignore_patterns('fonts.css', 'README.md', '*.ttf'))

tw = ['/* Tailwind v4: @import "tailwindcss"; then @import "./grid.css"; then @import "./tailwind.css"; */', '@theme inline {',
      '  --color-*: initial;', '  --color-transparent: transparent;', '  --color-current: currentColor;']
tw += [f'  --color-{c["name"]}: var(--gds-{c["name"]});' for c in t['color']['tokens']]
tw += ['  --radius-*: initial;', '  --radius-none: 0px;', '  --radius-round: 9999px;',
       '  --shadow-*: initial;', '  --shadow-popover: var(--gds-shadow-pop);',
       f'  --font-sans: {t["type"]["families"]["sans"]};', f'  --font-mono: {t["type"]["families"]["mono"]};', '  --spacing: 4px;', '  --text-*: initial;']
for s in styles:
    tw.append(f'  --text-{s["name"]}: {s["fontSize"]};')
    tw.append(f'  --text-{s["name"]}--line-height: {s["lineHeight"]};')
    tw.append(f'  --text-{s["name"]}--font-weight: {s["fontWeight"]};')
    if s.get('letterSpacing'):
        tw.append(f'  --text-{s["name"]}--letter-spacing: {s["letterSpacing"]};')
tw += [f'  --height-{c["name"]}: var(--gds-{c["name"]});' for c in t['size']['tokens']] + ['}', '']
open(OUT + '/tailwind.css', 'w').write('\n'.join(tw))

preset = {
    'colors': dict([('transparent', 'transparent'), ('current', 'currentColor')] + [(c['name'], f'var(--gds-{c["name"]})') for c in t['color']['tokens']]),
    'borderRadius': {'none': '0px', 'DEFAULT': '0px', 'round': '9999px'},
    'boxShadow': {'none': 'none', 'pop': 'var(--gds-shadow-pop)'},
    'fontFamily': {'sans': ['var(--gds-font-sans)'], 'mono': ['var(--gds-font-mono)']},
    'fontSize': {s['name']: [s['fontSize'], {k: v for k, v in (('lineHeight', s['lineHeight']), ('fontWeight', str(s['fontWeight'])), ('letterSpacing', s.get('letterSpacing'))) if v}] for s in styles},
}
heights = {c['name']: f'var(--gds-{c["name"]})' for c in t['size']['tokens']}
preset['extend'] = {'height': heights, 'minHeight': heights}
js = ('/** Tailwind v3 preset for Grid. Load grid.css (or tokens.css) in your global stylesheet. */\n'
      '/** @type {import(\'tailwindcss\').Config} */\nmodule.exports = {\n  theme: ' + json.dumps(preset, indent=2).replace('\n', '\n  ') + ',\n};\n')
open(OUT + '/tailwind.preset.js', 'w').write(js)
print(sorted(os.listdir(OUT)))
