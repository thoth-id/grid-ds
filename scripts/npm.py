"""Write dist/: the @thoth-dev/grid-ds package (ES module, typings, CSS, Tailwind files, docs for AI agents) from the same sources as assemble.py.

dist/README.md is written by hand; dist/design/ is the Claude Design export and stays out of the package (see `files`). Run package.py first: it also writes dist/grid.local.css and dist/fonts/."""
import json, os, re, shutil, sys, tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from assemble import build
from layout import ROOT, DESIGN, previews

OUT = ROOT + '/dist'
PKG = DESIGN + '/package'

GLOBAL_START = 'declare global {'
CLOSER = '})();'
LITERAL = re.compile(r'  window\.Grid = Object\.assign\(window\.Grid \|\| \{\}, \{\n(.*?)\n  \}\);\n', re.S)
HEAD = '(function () {\n  var React = window.React;\n  var ReactDOM = window.ReactDOM;\n'

package = {
    'name': '@thoth-dev/grid-ds',
    'version': '0.2.0',
    'private': True,
    'description': 'Grid design system: square, quiet React 18 components, tokens and a Tailwind theme.',
    'license': 'MIT',
    'repository': {'type': 'git', 'url': 'git+https://github.com/thoth-id/grid-ds.git', 'directory': 'dist'},
    'type': 'module',
    'main': './index.js',
    'types': './index.d.ts',
    'exports': {
        '.': {'types': './index.d.ts', 'import': './index.js'},
        './grid.css': './grid.css',
        './grid.local.css': './grid.local.css',
        './fonts/*': './fonts/*',
        './tokens.css': './tokens.css',
        './tailwind.css': './tailwind.css',
        './tailwind.preset.js': './tailwind.preset.cjs',
        './components.json': './components.json',
        './pwa/*': './pwa/*',
    },
    'bin': {'grid-pwa': './bin/grid-pwa.mjs'},
    'sideEffects': ['*.css'],
    'files': ['index.js', 'index.d.ts', 'grid.css', 'grid.local.css', 'fonts', 'tokens.css', 'tailwind.css', 'tailwind.preset.cjs', 'bin', 'pwa', 'docs', 'components.json', 'llms.txt', 'llms-full.txt', 'skill', 'README.md', 'LICENSE'],
    'peerDependencies': {'react': '>=18', 'react-dom': '>=18'},
}


SKILL = ROOT + '/agents/skill'
IMPORT = "import {{ {} }} from '@thoth-dev/grid-ds'"
TITLE = 'Grid'
SUMMARY = 'Grid is a quiet, square design system of React 18 components, design tokens and a Tailwind theme for product dashboards, mobile apps and marketing sites.'

CORE_RULES = [
    'Square by default: every control, card, popover and badge has no rounded corners. Only radio dots are round.',
    'Borders, not shadows: separate things with a 1px line. The only shadow is on floating layers (popovers, menus, dialogs).',
    'Neutral first: build screens from bg, surface, line and ink. The primary action is ink itself, not a brand colour.',
    'Colour means state: info, success, warning and danger appear only on badges, alerts, banners, validation and destructive actions, always next to a word or an icon, never as decoration. No gradients.',
    'Neighbours share borders: put related buttons or inputs in `Group` and card collections in `CardGrid`, so there is one line between them, not two.',
    'One `primary` Button per view; the rest are `secondary` or `ghost`; `danger` only for actions that cannot be undone.',
    'Type is IBM Plex Sans (IBM Plex Mono for codes and figures), sentence case, no all-caps labels. Icons are Material Symbols Sharp names, never emoji.',
    'Densities: set `data-gds-density` on `<html>`. `compact` for Product (dashboards, admin), `comfortable` for App (touch, 44px targets), none for Site (marketing). A density changes size and type scale, never colours or components.',
    'Themes: set `data-gds-theme="light"` or `"dark"` on `<html>`. Use tokens (and Tailwind token classes), never raw hex values.',
    'Wrap the app in `GridProvider` to set the language: `locale="pt-BR"` with `strings={strings.ptBR}` for Brazilian products. Texts you pass as props or children are yours to translate.',
    'Use the Brazilian fields (`Input.Mask` with `cpf`, `cnpj` or `cep`, and `Input.Tel`) and `createForm` with `Input` fields for forms instead of hand-built validation.',
    'Before building anything by hand, check components.json: most patterns (tables, sheets, date pickers) already exist, and the Template* docs show how to compose whole pages.',
    "Setup: `import '@thoth-dev/grid-ds/grid.css'` once (fonts, tokens and every component style), then `import { Button } from '@thoth-dev/grid-ds'`. React 18 or newer is a peer dependency.",
    'Tailwind: v4 imports `@thoth-dev/grid-ds/tailwind.css` after `grid.css`; v3 uses the `@thoth-dev/grid-ds/tailwind.preset.js` preset. Only `rounded-none` and `rounded-round` exist.',
]


def exported_names(code):
    m = re.search(r'\nexport \{ (.*?) \};\n', code, re.S)
    return set(n.strip().split(' as ')[-1] for n in m.group(1).split(','))


def find_props(dts, name):
    """Return (source, member names) of `export interface <Name>Props`, or (None, [])."""
    m = re.search(r'^export interface ' + name + r'Props\b[^{]*\{', dts, re.M)
    if not m:
        return None, []
    i, depth = m.end(), 1
    while depth:
        c = dts[i]
        depth += (c == '{') - (c == '}')
        i += 1
    src = dts[m.start():i]
    body = src[src.index('{', len(f'export interface {name}Props')) + 1:-1]
    members, buf, d = [], '', 0
    for c in body:
        if c in '{([<':
            d += 1
        elif c in '})]>':
            d -= 1
        if c in ';\n,' and d == 0:
            members.append(buf)
            buf = ''
        else:
            buf += c
    members.append(buf)
    names = []
    for mem in members:
        mm = re.match(r"\s*(?:readonly\s+)?['\"]?([\w-]+)['\"]?\??\s*:", mem)
        if mm:
            names.append(mm.group(1))
    return src, names


def first_sentence(readme):
    paras = [p.strip() for p in readme.split('\n\n')]
    text = next(p for p in paras if p and not p.startswith('#'))
    text = ' '.join(text.split())
    m = re.search(r'[.!?](?=\s|$)', text)
    return text[:m.end()] if m else text


def write_docs(dts, code):
    exported = exported_names(code)
    docs = OUT + '/docs'
    shutil.rmtree(docs, ignore_errors=True)
    os.makedirs(docs + '/components')
    rules = open(ROOT + '/core/rules.md').read()
    variants = open(ROOT + '/core/densities.md').read()
    open(docs + '/README.md', 'w').write('# Grid design rules\n\n' + rules)
    open(docs + '/variants.md', 'w').write(variants)

    comps = []
    folders = previews()
    for name in sorted(folders):
        readme_path = f'{folders[name]}/README.md'
        if not os.path.isfile(readme_path):
            continue
        readme = open(readme_path).read()
        card = re.match(r'<!-- @dsCard group="([^"]+)"', open(f'{folders[name]}/preview.html').readline())
        group = card.group(1) if card else 'Other'
        imp = IMPORT.format(name) + ';' if name in exported else None
        props_src, props = find_props(dts, name)
        head = f'Group: {group}\n\n'
        if imp:
            head += f'Import: `{imp}`\n\n'
        elif name.startswith('Template'):
            head += 'Import: none. A page template is not exported; copy its structure and build it from the components it lists.\n\n'
        else:
            head += 'Import: none, these are CSS classes from `@thoth-dev/grid-ds/grid.css`.\n\n'
        if props_src:
            head += f'Props:\n\n```ts\n{props_src}\n```\n\n'
        body = readme.rstrip() + '\n'
        title, _, rest = body.partition('\n')
        open(f'{docs}/components/{name}.md', 'w').write(title + '\n\n' + head + rest.lstrip('\n'))
        comps.append({
            'name': name,
            'group': group,
            'summary': first_sentence(readme),
            'import': imp.rstrip(';') if imp else None,
            'props': props,
            'doc': f'docs/components/{name}.md',
        })
    comps.sort(key=lambda c: (c['group'], c['name']))
    index = {'package': package['name'], 'version': package['version'], 'rules': 'docs/README.md', 'components': comps}
    open(OUT + '/components.json', 'w').write(json.dumps(index, indent=2) + '\n')

    bullets = ''.join(f'- {r}\n' for r in CORE_RULES)
    out = f'# {TITLE}\n\n> {SUMMARY}\n\nRead the rules below before writing UI, then open the doc of each component you plan to use. components.json has the same index as data.\n\n## Core rules\n\n{bullets}\n## Docs\n\n'
    out += '- [Design rules](docs/README.md): principles, colour, type, spacing, "Choosing a component", icons, motion, language.\n'
    out += '- [Variants](docs/variants.md): Product, App and Site densities.\n'
    out += '- [components.json](components.json): machine-readable index of every component (name, group, import, props, doc).\n'
    groups = {}
    for c in comps:
        groups.setdefault(c['group'], []).append(c)
    for g, items in groups.items():
        out += f'\n## {g}\n\n'
        for c in items:
            out += f"- [{c['name']}]({c['doc']}): {c['summary']}\n"
    open(OUT + '/llms.txt', 'w').write(out)

    full = f'# {TITLE}\n\n> {SUMMARY}\n\n## Core rules\n\n{bullets}\n'
    full += '# Design rules\n\n' + rules.rstrip() + '\n\n# Variants\n\n' + variants.split('\n', 2)[2].rstrip() + '\n'
    for c in comps:
        doc = open(f"{OUT}/{c['doc']}").read().rstrip()
        full += '\n' + re.sub(r'^# ', '# Component: ', doc, count=1) + '\n'
    open(OUT + '/llms-full.txt', 'w').write(full)
    return comps


def write_skill():
    dest = OUT + '/skill'
    shutil.rmtree(dest, ignore_errors=True)
    shutil.copytree(SKILL, dest, ignore=shutil.ignore_patterns('__pycache__', '.DS_Store'))


def main():
    tmp = tempfile.mkdtemp()
    try:
        build(tmp)
        js = open(tmp + '/bundle.js').read()
        dts = open(tmp + '/index.d.ts').read()
    finally:
        shutil.rmtree(tmp)

    meta, body = js.split('\n', 1)
    assert body.startswith(HEAD) and body.rstrip().endswith(CLOSER)
    body = body[len(HEAD):body.rstrip().rindex(CLOSER)]
    m = LITERAL.search(body)
    assert m, 'window.Grid block not found'
    pairs = [p.strip().split(': ') for p in m.group(1).split(',') if p.strip()]
    body = body[:m.start()] + body[m.end():]
    names = ', '.join(k if k == v else f'{v} as {k}' for k, v in sorted(pairs))

    code = "'use client';\nimport * as React from 'react';\nimport * as ReactDOM from 'react-dom';\n\n" + body.rstrip() + f'\n\nexport {{ {names} }};\n'

    i = dts.index(GLOBAL_START)
    types = dts[:i].rstrip() + '\n'

    os.makedirs(OUT, exist_ok=True)
    open(OUT + '/index.js', 'w').write(code)
    open(OUT + '/index.d.ts', 'w').write(types)
    open(OUT + '/package.json', 'w').write(json.dumps(package, indent=2) + '\n')
    for f in ('grid.css', 'tokens.css', 'tailwind.css'):
        shutil.copy(f'{PKG}/{f}', f'{OUT}/{f}')
    # The preset is CommonJS, so it needs .cjs inside a type: module package.
    shutil.copy(PKG + '/tailwind.preset.js', OUT + '/tailwind.preset.cjs')
    # PWA templates and the grid-pwa CLI live in pwa/ at the repo root.
    os.makedirs(OUT + '/pwa', exist_ok=True)
    os.makedirs(OUT + '/bin', exist_ok=True)
    for f in ('sw.js', 'manifest.webmanifest', 'head.html'):
        shutil.copy(f'{ROOT}/pwa/{f}', f'{OUT}/pwa/{f}')
    shutil.copy(ROOT + '/pwa/grid-pwa.mjs', OUT + '/bin/grid-pwa.mjs')
    shutil.copy(ROOT + '/LICENSE', OUT + '/LICENSE')
    os.chmod(OUT + '/bin/grid-pwa.mjs', 0o755)
    comps = write_docs(types, code)
    write_skill()
    print(sorted(os.listdir(OUT)), len(pairs), 'exports', len(comps), 'component docs')


if __name__ == '__main__':
    main()
