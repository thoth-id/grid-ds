"""Build bundle.js, bundle.css and index.d.ts from src/base.* plus src/parts/<name>.{js,css,d.ts}.

A part's .js runs inside the bundle's closure, so it can use h, cx, Icon, Field, useControlled and the other helpers.
It declares what it adds to window.Grid on its first line: `// @exports Meter, Knob`.
"""
import argparse, glob, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = ROOT + '/src'


def exports_of(js):
    m = re.match(r'\s*// @exports ([^\n]*)', js)
    return [n.strip() for n in m.group(1).split(',') if n.strip()] if m else []


def build(parts, out):
    names = sorted(os.path.basename(p)[:-3] for p in glob.glob(SRC + '/parts/*.js')) if parts is None else parts
    js = open(SRC + '/base.js').read()
    css = open(SRC + '/base.css').read()
    dts = open(SRC + '/base.d.ts').read()
    head, body = js.split('\n', 1)
    meta = json.loads(head[len('/* @ds-bundle: '):-len(' */')])
    marker = '  window.Grid = Object.assign(window.Grid || {}, {\n'
    assert body.count(marker) == 1
    code, extra, types, keys = '', [], '', []
    for n in names:
        pj = open(f'{SRC}/parts/{n}.js').read()
        ex = exports_of(pj)
        code += f'  // part: {n}\n' + ''.join('  ' + l if l.strip() else l for l in pj.splitlines(True)) + '\n'
        extra += ex
        if os.path.exists(f'{SRC}/parts/{n}.css'):
            css += f'\n/* part: {n} */\n' + open(f'{SRC}/parts/{n}.css').read()
        if os.path.exists(f'{SRC}/parts/{n}.d.ts'):
            types += open(f'{SRC}/parts/{n}.d.ts').read().rstrip() + '\n\n'
            keys += ex
    known = {c['name'] for c in meta['components']}
    meta['components'] += [{'name': e} for e in extra if e[0].isupper() and e not in known]
    body = body.replace(marker, code + marker + ('    ' + ''.join(f'{e}: {e}, ' for e in extra).rstrip() + '\n' if extra else ''))
    js = '/* @ds-bundle: ' + json.dumps(meta, separators=(',', ':')) + ' */\n' + body
    gmark = 'declare global {\n  interface Window {\n    Grid: {\n'
    assert dts.count(gmark) == 1
    dts = dts.replace(gmark, types + gmark + ('      ' + ' '.join(f'{k}: typeof {k};' for k in keys) + '\n' if keys else ''))
    os.makedirs(out, exist_ok=True)
    open(out + '/bundle.js', 'w').write(js)
    open(out + '/bundle.css', 'w').write(css)
    open(out + '/index.d.ts', 'w').write(dts)
    return extra


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--parts', help='comma list; default all parts')
    a.add_argument('--out', default=ROOT + '/project/components')
    o = a.parse_args()
    print(build(o.parts.split(',') if o.parts else None, o.out))
