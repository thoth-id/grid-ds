window.__tests = window.__tests || {};

window.__tests['all'] = async function () {
  var w = frame('GridProvider'), d = w.document, G = w.Grid, out = {};
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  var en = G.strings.en, pt = G.strings.ptBR, ek = Object.keys(en).sort(), pk = Object.keys(pt).sort();

  out.keys = ek.length;
  out.sameKeys = ek.join() === pk.join();
  out.missingInPt = ek.filter(function (k) { return !(k in pt); });
  out.missingInEn = pk.filter(function (k) { return !(k in en); });
  out.empty = ek.filter(function (k) { return !en[k] || !pt[k]; });
  function holes(s) { return (s.match(/\{\w+\}/g) || []).sort().join(); }
  out.placeholderMismatch = ek.filter(function (k) { return holes(en[k]) !== holes(pt[k]); });
  out.orphanOne = ek.filter(function (k) { return /\.one$/.test(k) && !(k.slice(0, -4) in en); });
  out.untranslated = ek.filter(function (k) { return en[k] === pt[k] && /[a-z]{4,}/.test(en[k]); });
  out.fmt = G.fmt('{n} of {total}, {x}', { n: 2, total: 5 });

  var cols = d.querySelectorAll('.col');
  var enCol = cols[0], ptCol = cols[1];
  out.enPlaceholder = enCol.querySelector('.gds-placeholder').textContent;
  out.ptPlaceholder = ptCol.querySelector('.gds-placeholder').textContent;
  out.ptDate = ptCol.querySelectorAll('.gds-value')[0].textContent;
  out.ptDrop = ptCol.querySelector('.gds-drop-text').textContent;
  out.ptNoFile = ptCol.querySelector('.gds-file-btn-name').textContent;
  out.ptEmpty = ptCol.querySelector('.gds-empty').textContent;
  out.ptCount = ptCol.querySelector('.gds-table-count').textContent;
  out.ptPagination = ptCol.querySelector('nav.gds-pagination').getAttribute('aria-label');
  out.ptPrev = ptCol.querySelector('nav.gds-pagination button').getAttribute('aria-label');

  [enCol, ptCol].forEach(function (c, i) {
    c.querySelectorAll('tbody .gds-check-input')[0].click();
  });
  await wait();
  out.enOne = enCol.querySelector('.gds-table-count').textContent;
  out.ptOne = ptCol.querySelector('.gds-table-count').textContent;

  var host = d.createElement('div');
  d.body.appendChild(host);
  var root = w.ReactDOM.createRoot(host);
  var h = w.React.createElement;
  root.render(h(G.GridProvider, { strings: Object.assign({}, pt, { 'dialog.close': 'Sair' }), locale: 'pt-BR' },
    h(G.Dialog, { open: true, title: 'Teste', onOpenChange: function () {} }, 'x'),
    h(G.Spinner, null),
    h(G.Pagination, { pageCount: 3, previousLabel: 'Voltar' })));
  await wait(100);
  out.overrideClose = d.querySelector('.gds-dialog-x').getAttribute('aria-label');
  out.spinner = d.querySelector('.gds-spinner[role=status]').getAttribute('aria-label');
  out.propWins = d.querySelectorAll('nav.gds-pagination')[2] ? d.querySelectorAll('nav.gds-pagination')[2].querySelector('button').getAttribute('aria-label') : d.querySelector('nav[aria-label="Paginação"] button[aria-label="Voltar"]') ? 'Voltar' : 'missing';
  root.unmount();
  host.remove();
  return out;
};

window.__tests['templates'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var out = {};
  function click(el) { ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (t) { el.dispatchEvent(new MouseEvent(t, { bubbles: true })); }); }
  function setVal(w, el, v) {
    var proto = el.tagName === 'SELECT' ? w.HTMLSelectElement.prototype : w.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  }

  var lw = frame('TemplateLogin'), ld = lw.document;
  out.loginAlert = !!ld.querySelector('.gds-alert');
  setVal(lw, ld.querySelector('input[type=email]'), '');
  click(ld.querySelector('button[type=submit]'));
  await wait(900);
  out.loginEmailError = (ld.querySelector('.gds-error') || {}).textContent;

  var tw = frame('TemplateTablePage'), td = tw.document;
  out.rows = td.querySelectorAll('tbody tr').length;
  click(td.querySelectorAll('tbody .gds-check-input')[0]);
  click(td.querySelectorAll('tbody .gds-check-input')[1]);
  await wait(50);
  out.bulk = (td.querySelector('[aria-label="Bulk actions"]') || {}).textContent;
  setVal(tw, td.querySelector('input[type=search]'), 'marina');
  await wait(50);
  out.filtered = td.querySelectorAll('tbody tr').length;
  setVal(tw, td.querySelector('input[type=search]'), 'zzz');
  await wait(50);
  out.empty = !!td.querySelector('.gds-empty-state');
  setVal(tw, td.querySelector('input[type=search]'), '');
  click(td.querySelector('.gds-pagination button[aria-current]').nextSibling);
  await wait(50);
  out.page2 = td.querySelector('.gds-pagination [aria-current=page]').textContent;
  click(td.querySelector('[role=switch]'));
  await wait(50);
  out.toggleEmpty = !!td.querySelector('.gds-empty-state');

  var sw = frame('TemplateSettings'), sd = sw.document;
  click(sd.querySelector('[role=switch]'));
  await wait(50);
  out.switchOff = sd.querySelector('[role=switch]').getAttribute('aria-checked');
  click(Array.prototype.find.call(sd.querySelectorAll('button'), function (b) { return b.textContent === 'Delete workspace'; }));
  await wait(80);
  out.dialog = !!sd.querySelector('[role=alertdialog]');
  sd.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await wait(80);
  out.dialogClosed = !sd.querySelector('[role=alertdialog]');

  var lp = frame('TemplateLanding').document;
  click(lp.querySelectorAll('.gds-acc-trigger')[1]);
  await wait(50);
  out.faq = lp.querySelectorAll('.gds-acc-trigger[aria-expanded=true]').length;
  out.plans = lp.querySelectorAll('.plan').length;

  var ad = frame('AppShell').document;
  out.shell = !!ad.querySelector('.gds-shell .gds-sidebar') && !!ad.querySelector('.gds-shell-content');
  out.header = !!frame('PageHeader').document.querySelector('.gds-pageheader-tabs [role=tab]');
  return out;
};

window.__tests['accordion'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  var w = frame('Accordion'), d = w.document;
  var panels = d.querySelectorAll('.gds-acc-panel');
  var out = { openFirst: panels[0].inert === false, closedRest: panels[1].inert === true && panels[2].inert === true };
  d.querySelectorAll('.gds-acc-trigger')[1].click();
  await wait();
  out.toggled = panels[0].inert === true && panels[1].inert === false;
  return out;
};

window.__tests['hiddenAttr'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  var w = frame('Pad'), d = w.document, G = w.Grid, h = w.React.createElement;
  var host = d.createElement('div');
  d.body.appendChild(host);
  var root = w.ReactDOM.createRoot(host);
  root.render(h('div', null,
    h('div', { className: 'gds-padgrid', hidden: true, id: 'a' }),
    h('div', { className: 'gds-acc-panel', hidden: true, id: 'b' }),
    h(G.Button, { hidden: true, id: 'c' }, 'x'),
    h('form', { className: 'gds-form', hidden: true, id: 'd' })));
  await wait();
  var out = {};
  ['a', 'b', 'c', 'd'].forEach(function (k) { out[k] = w.getComputedStyle(host.querySelector('#' + k)).display; });
  out.ok = ['a', 'b', 'c', 'd'].every(function (k) { return out[k] === 'none'; });
  root.unmount();
  host.remove();
  return out;
};

window.__tests['minSizes'] = async function () {
  var w = frame('InputCheckbox'), d = w.document, out = {};
  ['compact', 'default', 'comfortable'].forEach(function (dens) {
    if (dens === 'default') d.documentElement.removeAttribute('data-gds-density'); else d.documentElement.setAttribute('data-gds-density', dens);
    var sw = d.querySelector('.gds-switch'), k = d.createElement('kbd');
    k.className = 'gds-kbd';
    k.textContent = 'K';
    d.body.appendChild(k);
    var cs = w.getComputedStyle(sw, '::after'), hit = parseFloat(cs.height);
    out[dens] = { hit: hit, kbd: parseFloat(w.getComputedStyle(k).fontSize) };
    k.remove();
  });
  d.documentElement.removeAttribute('data-gds-density');
  out.ok = ['compact', 'default', 'comfortable'].every(function (k) { return out[k].hit >= 24 && out[k].kbd >= 12; });
  return out;
};

window.__tests['alertRole'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  var w = frame('Alert'), d = w.document, G = w.Grid, h = w.React.createElement;
  var host = d.createElement('div');
  d.body.appendChild(host);
  var root = w.ReactDOM.createRoot(host);
  root.render(h('div', null,
    h(G.Alert, { tone: 'danger', title: 'A' }),
    h(G.Alert, { tone: 'neutral', title: 'B' }),
    h(G.Alert, { tone: 'danger', role: 'status', title: 'C' }),
    h(G.Alert, { tone: 'danger', role: null, title: 'D' })));
  await wait();
  var els = host.querySelectorAll('.gds-alert');
  var out = { roles: Array.prototype.map.call(els, function (e) { return e.getAttribute('role'); }) };
  out.ok = JSON.stringify(out.roles) === JSON.stringify(['alert', 'status', 'status', null]);
  root.unmount();
  host.remove();
  return out;
};

window.__tests['icon'] = async function () {
  var w = frame('GridProvider'), G = w.Grid, d = w.document, out = {};
  var host = d.createElement('div');
  d.body.appendChild(host);
  w.ReactDOM.createRoot(host).render(w.React.createElement(G.Icon, { name: 'caret', size: 20, className: 'x-icon' }));
  await new Promise(function (r) { setTimeout(r, 100); });
  var el = host.querySelector('.gds-icon.x-icon');
  out.exported = typeof G.Icon === 'function';
  out.renders = !!el && el.textContent === 'arrow_drop_down' && el.style.fontSize === '20px' && el.getAttribute('aria-hidden') === 'true';
  out.names = Array.isArray(G.iconNames) && G.iconNames.indexOf('caret') >= 0 && G.iconNames.indexOf('sports_esports') >= 0 && G.iconNames.indexOf('add') >= 0;
  out.unique = G.iconNames.length === new Set(G.iconNames).size;
  return out;
};
