"""The API tables and the anatomy of the full playground pages, read from each app and written for the other.

The React ones are in playgrounds/react/docs/<Name>/index.tsx and the GPUI ones in playgrounds/gpui/src/docs/<name>/mod.rs.
Each app shows both, with its own package first. scripts/gallery.py writes the two generated files and checks them.
"""
import json, os, re, subprocess

from layout import ROOT

GPUI_DOCS = ROOT + '/playgrounds/gpui/src/docs'
TOKEN = re.compile(r'''\s+|//[^\n]*|r\#"(?P<raw>.*?)"\#|"(?P<text>(?:[^"\\]|\\.)*)"|(?P<name>[A-Za-z_]\w*(?:::\w+)*)|(?P<mark>[&\[\](){}:,;])''', re.S)
ESCAPES = {'n': '\n', 't': '\t', '\\': '\\', '"': '"', "'": "'"}


def react_pages():
    """{React name: {anatomy, api}} of every full React page. The pages share rows in TypeScript, so Node runs them."""
    r = subprocess.run(['node', 'scripts/page_api.mjs'], cwd=ROOT, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit('page_api.mjs failed:\n' + (r.stdout + r.stderr)[-3000:])
    return json.loads(r.stdout.strip().splitlines()[-1])


def unescape(text):
    text = re.sub(r'\\\n\s*', '', text)
    return re.sub(r'\\(.)', lambda m: ESCAPES[m[1]], text)


class Literal:
    """Reads one Rust literal: strings, Some and None, slices, `ApiPart { .. }`, `api(..)` and names of other consts."""

    def __init__(self, text, start, consts, path):
        self.text, self.at, self.consts, self.path = text, start, consts, path
        self.step()

    def step(self):
        while True:
            m = TOKEN.match(self.text, self.at)
            if not m:
                self.fail()
            self.at = m.end()
            if m.lastgroup:
                self.kind, self.token = m.lastgroup, m[m.lastgroup]
                return

    def fail(self):
        line = self.text.count('\n', 0, self.at) + 1
        raise SystemExit(f'{os.path.relpath(self.path, ROOT)}:{line}: page_api.py cannot read this literal')

    def take(self, mark):
        if self.kind != 'mark' or self.token != mark:
            self.fail()
        self.step()

    def items(self, end, read):
        out = []
        while (self.kind, self.token) != ('mark', end):
            out.append(read())
            if (self.kind, self.token) != ('mark', end):
                self.take(',')
        return out

    def field(self):
        name = self.token
        self.step()
        self.take(':')
        return name, self.value()

    def value(self):
        kind, token = self.kind, self.token
        if kind == 'raw' or kind == 'text':
            self.step()
            if kind == 'raw':
                return token
            try:
                return unescape(token)
            except KeyError:
                self.fail()
        if (kind, token) == ('mark', '&'):
            self.step()
            self.take('[')
            out = self.items(']', self.value)
            self.step()
            return out
        if kind != 'name':
            self.fail()
        self.step()
        if token == 'None':
            return None
        if self.kind == 'mark' and self.token == '(':
            self.step()
            out = self.items(')', self.value)
            self.step()
            if token == 'Some' and len(out) == 1:
                return out[0]
            if token == 'api' and len(out) == 4:
                return dict(zip(('name', 'types', 'def', 'text'), out))
            self.fail()
        if self.kind == 'mark' and self.token == '{':
            self.step()
            out = dict(self.items('}', self.field))
            self.step()
            return out
        if token not in self.consts:
            self.fail()
        return self.consts[token]()


def rust_consts(path, shared):
    """{name: function that reads it} of the consts of a file and the `*_rows` files it uses."""
    text = open(path).read()
    consts = dict(shared)
    for module, names in re.findall(r'^use super::(\w+_rows)::\{?([^;}]+)', text, re.M):
        consts.update({name: shared[f'{module}::{name}'] for name in re.findall(r'\w+', names)})
    for m in re.finditer(r'^(?:pub )?const ([A-Z_]+): [^=]+=', text, re.M):
        consts[m[1]] = lambda start=m.end(): Literal(text, start, consts, path).value()
    return consts


def gpui_pages():
    """{GPUI page: {anatomy, api}} of every full GPUI page."""
    shared = {}
    for file in sorted(os.listdir(GPUI_DOCS)):
        if file.endswith('_rows.rs'):
            module = file.removesuffix('.rs')
            shared.update({f'{module}::{name}': read for name, read in rust_consts(f'{GPUI_DOCS}/{file}', {}).items()})
    out = {}
    for page in sorted(os.listdir(GPUI_DOCS)):
        path = f'{GPUI_DOCS}/{page}/mod.rs'
        if not os.path.isfile(path):
            continue
        text = open(path).read()
        consts = rust_consts(path, shared)
        doc = text.index('pub const DOC: Doc')
        fields = {name: re.compile(rf'^    {name}: ', re.M).search(text, doc) for name in ('anatomy', 'api')}
        out[page] = {name: Literal(text, m.end(), consts, path).value() for name, m in fields.items()}
    return out


def react_ts(pages):
    """playgrounds/react/src/gpuiApi.ts. `pages` is {React name: {anatomy, api}}."""
    q = lambda value: json.dumps(value, ensure_ascii=False)
    out = []
    for name, page in pages:
        lines = [f'  {name}: {{']
        if page['anatomy']:
            lines.append(f'    anatomy: {q(page["anatomy"])},')
        lines.append('    api: [')
        for part in page['api']:
            lines += ['      {', f'        name: {q(part["name"])},']
            if part.get('note'):
                lines.append(f'        note: {q(part["note"])},')
            lines.append('        rows: [')
            for row in part['rows']:
                default = f'def: {q(row["def"])}, ' if row['def'] is not None else ''
                lines.append(f'          {{ {default}name: {q(row["name"])}, text: {q(row["text"])}, types: {q(row["types"])} }},')
            lines += ['        ]', '      },']
        out += lines + ['    ]', '  },']
    return ("import type { PackageApi } from './page'\n\n/** The API of the GPUI components, by React name. */\n"
            'export const GPUI_API: Record<string, PackageApi | undefined> = {\n' + '\n'.join(out) + '\n}\n')


def gpui_rs(pages):
    """playgrounds/gpui/src/react_api.rs. `pages` is {GPUI page: {anatomy, api}}."""
    q = lambda text: '"' + text.replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n').replace('\t', '\\t') + '"'
    option = lambda text: 'None' if text is None else f'Some({q(text)})'
    out = []
    for name, page in pages:
        lines = ['    ReactApi {', f'        anatomy: {option(page.get("anatomy"))},', '        api: &[']
        for part in page['api']:
            lines += ['            ApiPart {', f'                name: {q(part["name"])},', f'                note: {q(part.get("note") or "")},',
                      '                rows: &[']
            for row in part['rows']:
                types = ', '.join(q(kind) for kind in row['types'])
                lines.append(f'                    ApiRow {{ default: {option(row.get("def"))}, is_required: {str(bool(row.get("required"))).lower()}, '
                             f'name: {q(row["name"])}, text: {q(row["text"])}, types: &[{types}] }},')
            lines += ['                ],', '            },']
        out += lines + ['        ],', f'        page: {q(name)},', '    },']
    return ('use crate::docs::{ApiPart, ApiRow};\n\n/// The API of a React component, for the page of the same component in GPUI.\n'
            "pub struct ReactApi {\n    pub anatomy: Option<&'static str>,\n    pub api: &'static [ApiPart],\n    pub page: &'static str,\n}\n\n"
            'pub const REACT_API: &[ReactApi] = &[\n' + '\n'.join(out) + '\n];\n\n'
            "pub fn find(page: &str) -> Option<&'static ReactApi> {\n    REACT_API.iter().find(|api| api.page == page)\n}\n")
