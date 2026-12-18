"""Build the documentation site into harness/site/ (Python standard library only).

usage: python3 -I scripts/site.py
Needs packages/react/dist/grid.css and packages/react/dist/design/components/bundle.js (run assemble.py, package.py, design.py and npm.py first).
- One page per component and per template: its README next to its live preview in an iframe.
- Foundations (rules, densities, tokens), docs and the ADRs come from shared/, packages/react/dist/README.md and docs/.
- The previews load packages/react/dist/grid.css and the bundle like an app does; the theme and density toggles reach them with postMessage.
- Every link is relative, so the site works at a domain root, under a path and from a local file server.
"""
import html, json, os, re, shutil, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout import ROOT, COMPONENTS, TEMPLATES, component_dirs

OUT = ROOT + '/harness/site'
DOMAIN = 'grid-ds.thoth.dev.br'
REACT = ['https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js',
         'https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js']
GROUP_LABELS = {'Foundations': 'Provider'}
THEME_JS = ("var t,n;try{t=localStorage.getItem('gds-site-theme');n=localStorage.getItem('gds-site-density')}catch(e){}"
            "t=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');")
PREVIEW_JS = ('(function(){var d=document.documentElement;function a(t,n){d.setAttribute("data-gds-theme",t);'
              'if(n)d.setAttribute("data-gds-density",n);else d.removeAttribute("data-gds-density")}'
              + THEME_JS + 'a(t,n);addEventListener("message",function(e){var g=e.data&&e.data.gds;if(g)a(g.theme,g.density)});'
              'addEventListener("load",function(){if(parent===window||!window.ResizeObserver)return;new ResizeObserver(function(){parent.postMessage({gdsHeight:d.scrollHeight},"*")}).observe(d)})})();')

esc = html.escape


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def write(rel, text):
    path = f'{OUT}/{rel}'
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)


def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', re.sub(r'<[^>]+>', '', text).lower()).strip('-')


def inline(text, link):
    parts = re.split(r'(`+)(.+?)\1', text)
    out = []
    for i in range(0, len(parts), 3):
        seg = esc(parts[i], quote=False)
        seg = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', lambda m: f'<a href="{esc(link(html.unescape(m.group(2))))}">{m.group(1)}</a>', seg)
        seg = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', seg)
        seg = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<em>\1</em>', seg)
        out.append(seg)
        if i + 2 < len(parts):
            out.append(f'<code>{esc(parts[i + 2].strip(), quote=False)}</code>')
    return ''.join(out)


LIST_RE = re.compile(r'^(\s*)([-*]|\d+\.)\s+(.*)$')


def parse_list(lines, i, link):
    base = len(LIST_RE.match(lines[i]).group(1))
    ordered = LIST_RE.match(lines[i]).group(2)[0].isdigit()
    items = []
    while i < len(lines):
        m = LIST_RE.match(lines[i])
        if not m or len(m.group(1)) != base:
            break
        text, nested = [m.group(3)], ''
        i += 1
        while i < len(lines):
            line = lines[i]
            nxt = LIST_RE.match(line)
            if not line.strip():
                j = i
                while j < len(lines) and not lines[j].strip():
                    j += 1
                if j < len(lines) and len(lines[j]) - len(lines[j].lstrip()) > base:
                    i = j
                    continue
                break
            if nxt and len(nxt.group(1)) > base:
                nested, i = parse_list(lines, i, link)
            elif not nxt and len(line) - len(line.lstrip()) > base:
                text.append(line.strip())
                i += 1
            else:
                break
        items.append(f'<li>{inline(" ".join(text), link)}{nested}</li>')
    tag = 'ol' if ordered else 'ul'
    return f'<{tag}>{"".join(items)}</{tag}>', i


def table_cells(line):
    return [c.strip() for c in line.strip().strip('|').split('|')]


def markdown(src, link=lambda href: href):
    lines = src.replace('\r\n', '\n').split('\n')
    out, i = [], 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
        elif line.startswith('```'):
            code = []
            i += 1
            while i < len(lines) and not lines[i].startswith('```'):
                code.append(lines[i])
                i += 1
            i += 1
            lang = esc(line[3:].strip())
            out.append(f'<pre><code class="lang-{lang}">{esc(chr(10).join(code), quote=False)}</code></pre>')
        elif re.match(r'^#{1,6}\s', line):
            n = len(line) - len(line.lstrip('#'))
            body = inline(line[n:].strip(), link)
            out.append(f'<h{n} id="{slug(body)}">{body}</h{n}>')
            i += 1
        elif re.match(r'^(-{3,}|\*{3,})\s*$', line):
            out.append('<hr>')
            i += 1
        elif line.startswith('>'):
            quote = []
            while i < len(lines) and lines[i].startswith('>'):
                quote.append(lines[i][1:].lstrip())
                i += 1
            out.append(f'<blockquote>{markdown(chr(10).join(quote), link)}</blockquote>')
        elif '|' in line and i + 1 < len(lines) and re.match(r'^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$', lines[i + 1]):
            head = table_cells(line)
            i += 2
            rows = []
            while i < len(lines) and '|' in lines[i] and lines[i].strip():
                rows.append(table_cells(lines[i]))
                i += 1
            th = ''.join(f'<th>{inline(c, link)}</th>' for c in head)
            tr = ''.join('<tr>' + ''.join(f'<td>{inline(c, link)}</td>' for c in r) + '</tr>' for r in rows)
            out.append(f'<div class="table"><table><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>')
        elif LIST_RE.match(line):
            block, i = parse_list(lines, i, link)
            out.append(block)
        else:
            para = [line.strip()]
            i += 1
            while i < len(lines) and lines[i].strip() and not re.match(r'^(#{1,6}\s|```|>)', lines[i]) and not LIST_RE.match(lines[i]):
                if re.match(r"^(Do|Don't):", lines[i]):
                    break
                para.append(lines[i].strip())
                i += 1
            out.append(f'<p>{inline(" ".join(para), link)}</p>')
    return '\n'.join(out)


def title_of(md, fallback):
    m = re.match(r'#\s+(.+)', md)
    return re.sub(r'[`*]', '', m.group(1)).strip() if m else fallback


def adr_link(href):
    m = re.match(r'(\d{4})-[\w-]+\.md$', href)
    return f'adr-{m.group(1)}.html' if m else href


def card(src):
    m = re.match(r'\s*<!--\s*@dsCard\s+(.*?)-->', src)
    attrs = m.group(1) if m else ''
    group = re.search(r'group="([^"]*)"', attrs)
    height = re.search(r'height=(\d+)', attrs)
    return (group.group(1) if group else 'Other'), (int(height.group(1)) if height else 400)


def preview_page(src):
    src = re.sub(r'^\s*<!--.*?-->\s*', '', src, count=1, flags=re.S)
    inject = ('<meta name="viewport" content="width=device-width,initial-scale=1">'
              f'<link rel="icon" href="data:,"><link rel="stylesheet" href="../assets/grid.css"><script>{PREVIEW_JS}</script>'
              + ''.join(f'<script src="{u}"></script>' for u in REACT) + '<script src="../assets/bundle.js"></script>')
    if re.search(r'<meta charset="utf-8">', src, re.I):
        return re.sub(r'(<meta charset="utf-8">)', lambda m: m.group(1) + inject, src, count=1, flags=re.I)
    return src.replace('<head>', '<head><meta charset="utf-8">' + inject, 1)


def build_entries():
    comps, templates = [], []
    for name, d in component_dirs():
        # Variations without a preview (InputEmail, InputSwitch...) are documented on the page of Input or InputCheckbox.
        if not os.path.isfile(d + '/preview.html'):
            continue
        group, height = card(read(d + '/preview.html'))
        comps.append({'kind': 'components', 'name': name, 'dir': d, 'group': group, 'height': height})
    for name in sorted(os.listdir(TEMPLATES)):
        d = f'{TEMPLATES}/{name}'
        if os.path.isdir(d):
            group, height = card(read(d + '/preview.html'))
            templates.append({'kind': 'templates', 'name': name, 'dir': d, 'group': group, 'height': height})
    return comps, templates


def sidebar(comps, templates, docs, foundations, current, root):
    def li(href, label, key):
        cur = ' aria-current="page"' if key == current else ''
        return f'<li><a href="{root}{href}"{cur}>{esc(label)}</a></li>'

    def block(title, items, key_of_open):
        opened = ' open' if any(k == current for _, _, k in items) or key_of_open else ''
        return (f'<details class="group"{opened}><summary>{esc(title)}</summary><ul>'
                + ''.join(li(h, l, k) for h, l, k in items) + '</ul></details>')

    groups = {}
    for e in comps:
        groups.setdefault(GROUP_LABELS.get(e['group'], e['group']), []).append((f'components/{e["name"]}.html', e['name'], f'components/{e["name"]}'))
    out = [f'<ul class="top">{li("index.html", "Home", "index")}</ul>']
    out.append(block('Docs', [(p['path'], p['title'], p['path'][:-5]) for p in docs], False))
    out.append(block('Foundations', [(p['path'], p['title'], p['path'][:-5]) for p in foundations], False))
    out.append(block('Templates', [(f'templates/{e["name"]}.html', e['name'], f'templates/{e["name"]}') for e in templates], False))
    out.append('<p class="nav-title">Components</p>')
    for g in sorted(groups):
        out.append(block(g, groups[g], False))
    return '<nav id="nav" aria-label="Documentation">' + ''.join(out) + '</nav>'


def page(title, body, nav, root, wide=False):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)} - Grid</title>
<script>{THEME_JS}document.documentElement.setAttribute('data-gds-theme',t);</script>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="{root}assets/grid.css">
<link rel="stylesheet" href="{root}assets/site.css">
</head>
<body>
<header class="bar">
<button class="menu" type="button" aria-controls="nav" aria-expanded="false">Menu</button>
<a class="brand" href="{root}index.html">Grid</a>
<span class="spacer"></span>
<label>Theme <select id="theme" aria-label="Theme"><option value="light">Light</option><option value="dark">Dark</option></select></label>
<label>Density <select id="density" aria-label="Density"><option value="">Default</option><option value="comfortable">Comfortable</option><option value="compact">Compact</option></select></label>
</header>
<div class="shell">
{nav}
<main><article class="doc">
{body}
</article></main>
</div>
<script src="{root}assets/site.js"></script>
</body>
</html>
'''


def frame(name, kind, height):
    src = f'../previews/{name}.html'
    return (f'<div class="preview"><div class="preview-bar"><span>Live preview</span><a href="{src}">Open alone</a></div>'
            f'<iframe class="frame" src="{src}" title="{esc(name)} preview" style="height:{height}px" loading="lazy"></iframe></div>')


def entry_page(e):
    readme = e['dir'] + '/README.md'
    md = read(readme) if os.path.isfile(readme) else f'# {e["name"]}\n'
    body = markdown(md, adr_link)
    if e['height']:
        body = body.replace('</h1>', '</h1>\n' + frame(e['name'], e['kind'], e['height']), 1)
    return body


def tokens_body():
    t = json.load(open(ROOT + '/shared/tokens.json'))
    colors = {c['name']: c['value'] for c in t['color']['tokens']}

    def resolve(v, theme):
        v = v if isinstance(v, str) else v[theme]
        m = re.fullmatch(r'\{(.+)\}', v)
        return resolve(colors[m.group(1)], theme) if m else v

    def swatch(v):
        return f'<span class="swatch" style="background:{esc(v)}"></span>'

    out = ['<h1>Tokens</h1>', '<p>Every value is a CSS variable with the <code>--gds-</code> prefix, set by <code>grid.css</code>. Set <code>data-gds-theme</code> on <code>&lt;html&gt;</code> for the theme.</p>',
           '<h2>Color</h2><div class="table"><table><thead><tr><th>Name</th><th>Light</th><th>Dark</th><th>Use</th></tr></thead><tbody>']
    for c in t['color']['tokens']:
        lt, dk = resolve(c['value'], 'light'), resolve(c['value'], 'dark')
        out.append(f'<tr><td><code>{esc(c["name"])}</code></td><td>{swatch(lt)}<code>{esc(lt)}</code></td><td>{swatch(dk)}<code>{esc(dk)}</code></td><td>{esc(c["usage"])}</td></tr>')
    out.append('</tbody></table></div><h2>Type</h2>')
    fam = t['type']['families']
    for g in t['type']['groups']:
        out.append(f'<h3>{esc(g["name"])}</h3><div class="table"><table><thead><tr><th>Name</th><th>Sample</th><th>Size and weight</th><th>Use</th></tr></thead><tbody>')
        for s in g['styles']:
            style = (f'font-family:{fam[g["family"]]};font-size:{s["fontSize"]};line-height:{s["lineHeight"]};font-weight:{s["fontWeight"]};'
                     f'letter-spacing:{s.get("letterSpacing", "normal")}')
            out.append(f'<tr><td><code>{esc(s["name"])}</code></td><td><span style="{esc(style)}">{esc(s["sample"])}</span></td>'
                       f'<td>{esc(s["fontSize"])} / {esc(s["lineHeight"])}, {s["fontWeight"]}</td><td>{esc(s["usage"])}</td></tr>')
        out.append('</tbody></table></div>')
    for key, title in (('spacing', 'Spacing'), ('size', 'Size'), ('radius', 'Radius'), ('shadow', 'Shadow')):
        out.append(f'<h2>{title}</h2><div class="table"><table><thead><tr><th>Name</th><th>Value</th><th>Use</th></tr></thead><tbody>')
        for c in t[key]['tokens']:
            v = c['value'] if isinstance(c['value'], str) else f'light: {c["value"]["light"]}; dark: {c["value"]["dark"]}'
            bar = f'<span class="bar-sample" style="width:{esc(c["value"])}"></span>' if key == 'spacing' else ''
            out.append(f'<tr><td><code>{esc(c["name"])}</code></td><td>{bar}<code>{esc(v)}</code></td><td>{esc(c["usage"])}</td></tr>')
        out.append('</tbody></table></div>')
    return ''.join(out)


def home_body(comps, templates, docs, foundations):
    readme = read(ROOT + '/README.md')
    intro = re.search(r'^# Grid\s+(.+?)\n\n', readme, re.S).group(1).replace('\n', ' ')
    install = re.search(r'```\w*\n(pnpm add [^\n]+)\n```', read(ROOT + '/packages/react/dist/README.md')).group(1)
    rules = read(ROOT + '/shared/rules.md')
    principles = re.search(r'## Principles\n\n(.+?)\n\n##', rules, re.S).group(1)
    links = [('Docs', docs[0]['path'], 'Install, import and use the package.'),
             ('Foundations', foundations[0]['path'], 'Design rules, densities and tokens.'),
             ('Components', 'components/' + comps[0]['name'] + '.html', f'{len(comps)} components, each with a live preview.'),
             ('Templates', 'templates/' + templates[0]['name'] + '.html', f'{len(templates)} full pages: login, dashboard, checkout and more.')]
    cards = ''.join(f'<a class="tile" href="{h}"><strong>{t}</strong><span>{d}</span></a>' for t, h, d in links)
    return (f'<h1>Grid</h1><p class="lead">{inline(intro, lambda h: h)}</p>'
            f'<h2>Install</h2><pre><code>{esc(install)}</code></pre><p>Then import <code>@thoth-dev/grid-ds/grid.css</code> and the components. See <a href="{docs[0]["path"]}">Usage</a>.</p>'
            f'<div class="tiles">{cards}</div><h2>Principles</h2>{markdown(principles)}'
            '<p>The theme and density controls in the bar apply to every preview on the site. The source is on '
            '<a href="https://github.com/thoth-id/grid-ds">GitHub</a>.</p>')


def main():
    for need in ('/packages/react/dist/grid.css', '/packages/react/dist/design/components/bundle.js'):
        if not os.path.isfile(ROOT + need):
            sys.exit(f'missing {need[1:]}: run scripts/assemble.py, package.py, design.py and npm.py first')
    shutil.rmtree(OUT, ignore_errors=True)
    os.makedirs(OUT + '/assets')
    shutil.copy(ROOT + '/packages/react/dist/grid.css', OUT + '/assets/grid.css')
    shutil.copy(ROOT + '/packages/react/dist/design/components/bundle.js', OUT + '/assets/bundle.js')
    write('assets/site.css', SITE_CSS)
    write('assets/site.js', SITE_JS)
    write('CNAME', DOMAIN + '\n')
    write('.nojekyll', '')

    comps, templates = build_entries()
    docs = [{'path': 'docs/usage.html', 'title': 'Usage', 'md': read(ROOT + '/packages/react/dist/README.md'), 'link': lambda h: h},
            {'path': 'docs/adding-a-component.html', 'title': 'Adding a component', 'md': read(ROOT + '/docs/adding-a-component.md'), 'link': adr_link}]
    adr_dir = ROOT + '/docs/adr'
    for f in sorted(os.listdir(adr_dir)):
        m = re.match(r'(\d{4})-.+\.md$', f)
        if m:
            md = read(f'{adr_dir}/{f}')
            docs.append({'path': f'docs/adr-{m.group(1)}.html', 'title': 'ADR ' + title_of(md, f), 'md': md, 'link': adr_link})
    foundations = [{'path': 'foundations/rules.html', 'title': 'Design rules', 'md': read(ROOT + '/shared/rules.md')},
                   {'path': 'foundations/densities.html', 'title': 'Densities', 'md': read(ROOT + '/shared/densities.md')},
                   {'path': 'foundations/tokens.html', 'title': 'Tokens', 'body': tokens_body()}]

    def nav(key, root):
        return sidebar(comps, templates, docs, foundations, key, root)

    write('index.html', page('Grid', home_body(comps, templates, docs, foundations), nav('index', ''), ''))
    for p in docs + foundations:
        body = p['body'] if 'body' in p else markdown(p['md'], p.get('link', lambda h: h))
        write(p['path'], page(p['title'], body, nav(p['path'][:-5], '../'), '../'))
    for e in comps + templates:
        key = f'{e["kind"]}/{e["name"]}'
        write(f'{key}.html', page(e['name'], entry_page(e), nav(key, '../'), '../'))
        if e['height']:
            write(f'previews/{e["name"]}.html', preview_page(read(e['dir'] + '/preview.html')))
    pages = sum(1 for _, _, fs in os.walk(OUT) for f in fs if f.endswith('.html'))
    print(f'harness/site: {pages} html files ({len(comps)} components, {len(templates)} templates)')


SITE_CSS = r'''
*,*::before,*::after{box-sizing:border-box}
body{margin:0}
a{color:var(--gds-ink);text-underline-offset:2px}
.bar{position:sticky;top:0;z-index:10;display:flex;align-items:center;gap:16px;height:48px;padding:0 16px;background:var(--gds-bg);border-bottom:1px solid var(--gds-line)}
.brand{font-size:16px;font-weight:600;text-decoration:none}
.spacer{flex:1}
.bar label{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--gds-ink-muted)}
.bar select,.menu{height:28px;padding:0 8px;font:inherit;font-size:13px;color:var(--gds-ink);background:var(--gds-bg);border:1px solid var(--gds-line-strong);border-radius:0}
.menu{display:none;cursor:pointer}
.bar select:focus-visible,.menu:focus-visible,a:focus-visible,summary:focus-visible{outline:2px solid var(--gds-focus);outline-offset:1px}
.shell{display:grid;grid-template-columns:260px minmax(0,1fr);min-height:calc(100vh - 48px)}
#nav{position:sticky;top:48px;align-self:start;height:calc(100vh - 48px);overflow-y:auto;padding:12px 0;border-right:1px solid var(--gds-line);background:var(--gds-surface)}
#nav ul{list-style:none;margin:0;padding:0}
#nav a{display:block;padding:4px 16px;font-size:13px;line-height:20px;text-decoration:none;color:var(--gds-ink-muted)}
#nav a:hover{background:var(--gds-surface-hover);color:var(--gds-ink)}
#nav a[aria-current]{color:var(--gds-ink);font-weight:500;background:var(--gds-surface-pressed)}
#nav .top{margin-bottom:8px}
#nav .nav-title{margin:16px 16px 4px;font-size:12px;color:var(--gds-ink-subtle)}
#nav summary{padding:6px 16px;font-size:13px;font-weight:600;cursor:pointer}
main{min-width:0;padding:32px 16px 64px}
.doc{max-width:900px;margin:0 auto}
.doc h1{margin:0 0 16px;font-size:28px;line-height:34px;font-weight:600;letter-spacing:-.28px}
.doc h2{margin:32px 0 8px;font-size:20px;line-height:28px;font-weight:600}
.doc h3{margin:24px 0 8px;font-size:16px;line-height:24px;font-weight:600}
.doc h4{margin:16px 0 4px;font-size:14px;font-weight:600}
.doc p,.doc li{font-size:15px;line-height:24px}
.doc p{margin:0 0 12px}
.doc ul,.doc ol{margin:0 0 12px;padding-left:24px}
.doc .lead{font-size:18px;line-height:28px;color:var(--gds-ink-muted)}
.doc code{font-family:var(--gds-font-mono);font-size:.9em;padding:1px 4px;background:var(--gds-surface);border:1px solid var(--gds-line)}
.doc pre{margin:0 0 16px;padding:12px 16px;overflow-x:auto;background:var(--gds-surface);border:1px solid var(--gds-line)}
.doc pre code{padding:0;border:0;background:none;font-size:13px;line-height:20px}
.doc blockquote{margin:0 0 12px;padding-left:16px;border-left:2px solid var(--gds-line-strong);color:var(--gds-ink-muted)}
.doc hr{border:0;border-top:1px solid var(--gds-line);margin:24px 0}
.table{margin:0 0 16px;overflow-x:auto;border:1px solid var(--gds-line)}
.table table{width:100%;border-collapse:collapse;font-size:13px;line-height:20px}
.table th,.table td{padding:6px 12px;text-align:left;vertical-align:top;border-bottom:1px solid var(--gds-line)}
.table th{background:var(--gds-surface);font-weight:600;white-space:nowrap}
.table tr:last-child td{border-bottom:0}
.swatch{display:inline-block;width:16px;height:16px;margin-right:8px;vertical-align:middle;border:1px solid var(--gds-line-strong)}
.bar-sample{display:block;height:8px;margin-bottom:4px;background:var(--gds-ink)}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin:24px 0;border:1px solid var(--gds-line);border-right:0;border-bottom:0}
.tile{display:flex;flex-direction:column;gap:4px;padding:16px;text-decoration:none;border-right:1px solid var(--gds-line);border-bottom:1px solid var(--gds-line)}
.tile:hover{background:var(--gds-surface-hover)}
.tile span{font-size:13px;line-height:20px;color:var(--gds-ink-muted)}
.preview{margin:0 0 24px;border:1px solid var(--gds-line)}
.preview-bar{display:flex;justify-content:space-between;padding:6px 12px;font-size:12px;line-height:16px;color:var(--gds-ink-muted);background:var(--gds-surface);border-bottom:1px solid var(--gds-line)}
.preview-bar a{color:var(--gds-ink-muted)}
.frame{display:block;width:100%;border:0;background:var(--gds-bg)}
@media (max-width:800px){
.menu{display:block}
.bar{gap:8px;padding:0 8px;overflow-x:auto}
.bar label{font-size:0}
.bar label select{font-size:13px}
.shell{display:block}
#nav{position:fixed;z-index:9;top:48px;left:0;width:min(300px,85vw);transform:translateX(-100%);transition:transform 120ms}
body.nav-open #nav{transform:none}
.doc h1{font-size:24px;line-height:30px}
}
'''.strip() + '\n'

SITE_JS = r'''
(function () {
  var root = document.documentElement;
  var theme = document.getElementById('theme');
  var density = document.getElementById('density');
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function push() {
    var msg = { gds: { theme: theme.value, density: density.value } };
    [].forEach.call(document.querySelectorAll('iframe.frame'), function (f) {
      if (f.contentWindow) f.contentWindow.postMessage(msg, '*');
    });
  }
  function stored(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  theme.value = root.getAttribute('data-gds-theme');
  density.value = stored('gds-site-density') || '';
  theme.addEventListener('change', function () { root.setAttribute('data-gds-theme', theme.value); store('gds-site-theme', theme.value); push(); });
  density.addEventListener('change', function () { store('gds-site-density', density.value); push(); });
  [].forEach.call(document.querySelectorAll('iframe.frame'), function (f) { f.addEventListener('load', push); });
  window.addEventListener('message', function (e) {
    var h = e.data && e.data.gdsHeight;
    [].forEach.call(document.querySelectorAll('iframe.frame'), function (f) {
      if (f.contentWindow === e.source && h > f.offsetHeight + 1) f.style.height = Math.min(h, 4000) + 'px';
    });
  });
  var menu = document.querySelector('.menu');
  menu.addEventListener('click', function () {
    var open = document.body.classList.toggle('nav-open');
    menu.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  var cur = document.querySelector('#nav [aria-current]');
  if (cur) cur.scrollIntoView({ block: 'center' });
})();
'''.strip() + '\n'

if __name__ == '__main__':
    main()
