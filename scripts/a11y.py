"""Accessibility check of the component previews with axe-core in headless Chrome.

usage: python3 -I scripts/a11y.py [--comp A,B] [--json report.json]

Each preview is rendered alone (light and dark, default density), then axe-core runs on it in its static state.
Prints violations grouped by component. Exits 1 when any is serious or critical.
axe-core is loaded from jsDelivr at a pinned version.

Rules turned off, because they judge a whole page and a preview is only a fragment of one:
- page-has-heading-one, landmark-one-main, region: a preview has no main landmark or h1 of its own.
- landmark-unique, landmark-no-duplicate-banner, landmark-no-duplicate-contentinfo, landmark-banner-is-top-level,
  landmark-contentinfo-is-top-level, landmark-complementary-is-top-level, landmark-main-is-top-level:
  templates and AppShell show page landmarks nested in a demo frame, several times per preview.
- bypass: skip links belong to the real page.
"""
import argparse, concurrent.futures, html, json, os, re, shutil, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from visual import ROOT, OUT, cached, chrome, prepare, tree_previews, write_page, WORKERS

AXE = 'https://cdn.jsdelivr.net/npm/axe-core@4.10.2/axe.min.js'
IGNORED = ['page-has-heading-one', 'landmark-one-main', 'region', 'landmark-unique', 'landmark-no-duplicate-banner', 'landmark-no-duplicate-contentinfo',
           'landmark-banner-is-top-level', 'landmark-contentinfo-is-top-level', 'landmark-complementary-is-top-level', 'landmark-main-is-top-level', 'bypass']
THEMES = ['light', 'dark']
PREVIEWS = tree_previews(ROOT)
RUN_TEMPLATE = ('<script src="../AXE_PATH"></script><pre id="__axe" style="display:none"></pre><script>window.addEventListener("load",function(){setTimeout(function(){'
       'axe.run(document,{resultTypes:["violations"],rules:RULES}).then(function(r){document.getElementById("__axe").textContent=JSON.stringify(r.violations.map(function(v){'
       'return{id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(function(n){return{target:n.target.join(" "),summary:n.failureSummary}})}}))})'
       '.catch(function(e){document.getElementById("__axe").textContent=JSON.stringify("ERR "+e.message)})},600)});</script>'
       .replace('RULES', json.dumps({r: {'enabled': False} for r in IGNORED})))


def audit(job):
    name, theme = job
    page = write_page(PREVIEWS[name], OUT, name, theme, 'default', RUN_TEMPLATE.replace('AXE_PATH', os.path.relpath(cached(AXE), OUT)))
    dom = chrome(['--dump-dom', 'file://' + page])
    m = re.search(r'<pre id="__axe"[^>]*>(.*?)</pre>', dom, re.S)
    try: res = json.loads(html.unescape(m.group(1)))
    except (AttributeError, ValueError): res = 'no result: page did not finish'
    return name, theme, res


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--comp'); a.add_argument('--json', help='write the full report to this file')
    o = a.parse_args()
    only = o.comp.split(',') if o.comp else None
    names = [n for n in sorted(PREVIEWS) if not only or n in only]
    os.makedirs(OUT, exist_ok=True); prepare(ROOT, OUT)
    t0 = time.time()
    report, errors = {}, []
    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as ex:
        for name, theme, res in ex.map(audit, [(n, t) for n in names for t in THEMES]):
            if isinstance(res, str): errors.append(f'{name} ({theme}): {res}'); continue
            for v in res:
                e = report.setdefault(name, {}).setdefault(v['id'], {'impact': v['impact'], 'help': v['help'], 'themes': {}})
                e['themes'][theme] = [{'target': n['target'], 'summary': n['summary']} for n in v['nodes']]
    count = lambda e: sum(len(t) for t in e['themes'].values())
    by_rule = {}
    for name in sorted(report):
        print(name)
        for rid, e in sorted(report[name].items(), key=lambda kv: -count(kv[1])):
            themes = ','.join(f'{t}:{len(n)}' for t, n in e['themes'].items())
            print(f'  {rid} [{e["impact"]}] {themes}: {e["help"]}')
            seen = {n['target'] for t in e['themes'].values() for n in t}
            for tg in sorted(seen)[:3]: print(f'    {tg}')
            if len(seen) > 3: print(f'    ... {len(seen) - 3} more')
            r = by_rule.setdefault(rid, {'impact': e['impact'], 'help': e['help'], 'count': 0, 'components': set()})
            r['count'] += count(e); r['components'].add(name)
    for e in errors: print('ERROR', e)
    serious = sorted(n for n in report if any(e['impact'] in ('serious', 'critical') for e in report[n].values()))
    print('\ntop rules:')
    for rid, r in sorted(by_rule.items(), key=lambda kv: -kv[1]['count'])[:10]:
        print(f'  {rid} [{r["impact"]}] {r["count"]} nodes in {len(r["components"])} components: {r["help"]}')
    print(f'{len(names)} previews, {len(report)} with violations, {len(serious)} with serious or critical, {len(errors)} errors in {time.time() - t0:.0f}s')
    if o.json:
        json.dump({'axe': AXE, 'ignored': IGNORED, 'errors': errors, 'violations': report}, open(o.json, 'w'), indent=1)
    sys.exit(1 if serious or errors else 0)


if __name__ == '__main__':
    main()
