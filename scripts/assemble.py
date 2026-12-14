"""Build bundle.js, bundle.css and index.d.ts from core/base.css, react/shared and react/components.

Every .js runs inside the bundle's closure, so it can use h, cx, Icon, Field, useControlled and the other helpers.
A file declares what it adds to window.Grid on its first line: `// @exports Meter, Knob` (`Name: expression` to export another name).
A .css file whose first line is `/* @last */` is pasted after all the others: use it for rules like `.gds-toolbar>*+*` that must
win over the rules of the components they contain. `/* @after Input */` pastes the file right after that component's CSS, for a component
that overrides rules of another (`.gds-combo-input` over `.gds-input`).
"""
import argparse, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout import ROOT, DESIGN, SHARED, sources

HEAD = ('(function () {\n  var React = window.React;\n  var ReactDOM = window.ReactDOM;\n  var h = React.createElement;\n'
        '  var useState = React.useState, useRef = React.useRef, useEffect = React.useEffect, useId = React.useId;\n\n')
TAIL = '  window.Grid = Object.assign(window.Grid || {}, {\n%s\n  });\n})();\n'
GLOBAL = 'declare global {\n  interface Window {\n    Grid: {\n%s\n    };\n  }\n}\n'
NOT_LISTED = {'GridProvider'}
LAST = '/* @last */'


def exports_of(js):
    """[(public name, expression)] from the first line."""
    m = re.match(r'\s*// @exports ([^\n]*)', js)
    pairs = []
    for e in (m.group(1).split(',') if m else []):
        e = e.strip()
        if e:
            name, _, expr = e.partition(':')
            pairs.append((name.strip(), expr.strip() or name.strip()))
    return pairs


def top_level_vars(js):
    """{name: initializer text} of the `var` statements at column 0."""
    found = {}
    for m in re.finditer(r'^var ([^\n]*(?:\n(?![A-Za-z/])[^\n]*)*)', js, re.M):
        text, depth, start, parts, quote = m.group(1), 0, 0, [], None
        for i, c in enumerate(text):
            if quote:
                if c == quote and text[i - 1] != '\\': quote = None
            elif c in '\'"`': quote = c
            elif c in '([{': depth += 1
            elif c in ')]}': depth -= 1
            elif c == ',' and depth == 0: parts.append(text[start:i]); start = i + 1
        parts.append(text[start:])
        for p in parts:
            name, _, init = p.partition('=')
            if name.strip().isidentifier(): found[name.strip()] = init
    return found


def check_order(files):
    """A top-level `var` initializer must not read a var that a later file declares."""
    owner = {}
    for i, (_, js) in enumerate(files):
        for n in top_level_vars(js): owner.setdefault(n, i)
    for i, (label, js) in enumerate(files):
        for n, init in top_level_vars(js).items():
            init = re.sub(r"'(?:[^'\\\\]|\\\\.)*'|\"(?:[^\"\\\\]|\\\\.)*\"", "''", init)
            for other, j in owner.items():
                if j > i and re.search(r'(?<![\w$.])' + re.escape(other) + r'\b', init):
                    raise SystemExit(f'{label}: var {n} reads {other}, declared in a later file')


def icon_names():
    """Short names of react/shared/icon.js, then the sorted `&icon_names=` list of core/base.css."""
    short = re.findall(r'(\w+): \'', re.search(r'var ICONS = \{(.*?)\};', open(SHARED + '/icon.js').read(), re.S).group(1))
    font = re.search(r'&icon_names=([^&"]+)', open(ROOT + '/core/base.css').read()).group(1).split(',')
    return short, [n for n in font if n not in short]


def fill_icon_names(text, ts):
    short, font = icon_names()
    names = font if not ts else short + font
    lit = ' | '.join(f"'{n}'" for n in names) + ' | ' if ts else ', '.join(f"'{n}'" for n in font)
    return text.replace('/* @icon-names */', lit)


def build(out):
    files = [(label, fill_icon_names(open(path).read(), False) if label == 'react/shared/icon.js' else open(path).read()) for label, path in sources('.js')]
    check_order(files)
    code, pairs, meta = '', [], []
    for label, js in files:
        ex = exports_of(js)
        pairs += ex
        if label.startswith('react/components/'):
            meta += [n for n, _ in ex if n[0].isupper() and n not in NOT_LISTED]
        body = js.split('\n', 1)[1] if ex else js
        code += f'  // {label}\n' + ''.join('  ' + l if l.strip() else l for l in body.rstrip().splitlines(True)) + '\n\n'
    header = '/* @ds-bundle: ' + json.dumps({'format': 4, 'namespace': 'Grid', 'components': [{'name': n} for n in meta]}, separators=(',', ':')) + ' */\n'
    lits = '    ' + ', '.join(f'{k}: {v}' for k, v in pairs)
    bundle = header + HEAD + code + TAIL % lits

    sheets = [(label, open(path).read()) for label, path in sources('.css')]
    ordered = [s for s in sheets if not s[1].startswith(LAST)] + [s for s in sheets if s[1].startswith(LAST)]
    for s in list(ordered):
        m = re.match(r'/\* @after (\w+) \*/', s[1])
        if m:
            ordered.remove(s)
            at = next((i for i, o in enumerate(ordered) if o[0].endswith(f'/{m.group(1)}/{m.group(1)}.css')), None)
            if at is None:
                raise SystemExit(f'{s[0]}: @after {m.group(1)} not found')
            ordered.insert(at + 1, s)
    css = open(ROOT + '/core/base.css').read()
    for label, text in ordered:
        css += f'\n/* {label} */\n' + text

    dts = "import type * as React from 'react';\n\n" + '\n'.join((fill_icon_names(open(p).read(), True) if label == 'react/shared/icon.d.ts' else open(p).read()).rstrip() + '\n' for label, p in sources('.d.ts'))
    names = [k for k, _ in pairs if re.search(r'declare (?:function|const) ' + re.escape(k) + r'\b', dts)]
    assert names == [k for k, _ in pairs], 'exports without a declaration: ' + ', '.join(set(k for k, _ in pairs) - set(names))
    dts += '\n' + GLOBAL % '\n'.join(f'      {k}: typeof {k};' for k in names)

    os.makedirs(out, exist_ok=True)
    open(out + '/bundle.js', 'w').write(bundle)
    open(out + '/bundle.css', 'w').write(css)
    open(out + '/index.d.ts', 'w').write(dts)
    return [k for k, _ in pairs]


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--out', default=DESIGN + '/components')
    o = a.parse_args()
    print(build(o.out))
