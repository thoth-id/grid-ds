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
    h(G.Dialog, { open: true, onClose: function () {} },
      h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Teste')),
      h(G.Dialog.Content, null, 'x')),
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

window.__tests['appShellLayout'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  var w = frame('AppShell'), d = w.document, G = w.Grid, h = w.React.createElement, out = {};
  var fe = w.frameElement, width = fe.style.width;
  var host = d.createElement('div'), root = null;
  d.body.appendChild(host);
  function tree(withTabs, breakpoint, noAside) {
    return h(G.AppShell, { sections: [{ items: [{ label: 'Home', icon: 'home' }] }], breakpoint: breakpoint || 600, asideBreakpoint: 900, height: 300 },
      h(G.AppShell.Content, null, h('p', null, 'Page')),
      !noAside && h(G.AppShell.Aside, { label: 'Activity' }, h('p', null, 'Side')),
      withTabs && h(G.AppShell.TabBar, null, h(G.TabBar, { fixed: true, items: [{ value: 'a', label: 'A', icon: 'home' }, { value: 'b', label: 'B', icon: 'user' }], defaultValue: 'a' })));
  }
  // The iframe is the viewport of matchMedia, and a fresh root reads it on mount, so no resize event is needed.
  async function mountAt(px, node) {
    if (root) { root.unmount(); }
    fe.style.width = px + 'px';
    d.documentElement.offsetWidth;
    root = w.ReactDOM.createRoot(host);
    root.render(node);
    await wait(150);
  }
  function shell() { return host.querySelector('.gds-shell'); }
  function box(sel) { return host.querySelector(sel).getBoundingClientRect(); }

  await mountAt(1200, tree(true));
  var main = host.querySelector('main'), skip = shell().firstElementChild;
  out.skipFirst = skip.tagName === 'A' && skip.textContent === 'Skip to content' && skip.getAttribute('href') === '#' + main.id;
  out.skipHidden = skip.getBoundingClientRect().width <= 1;
  skip.click();
  await wait();
  out.skipFocus = d.activeElement === main && w.location.hash === '';
  skip.focus();
  out.skipShown = skip.getBoundingClientRect().width > 40;
  out.wide = !shell().classList.contains('is-narrow') && !shell().classList.contains('is-stacked');
  out.aside = host.querySelector('aside').getAttribute('aria-label') === 'Activity';
  out.beside = box('aside').left >= box('main').right - 1 && Math.abs(box('aside').width - 320) < 2;
  out.noTabs = getComputedStyle(host.querySelector('.gds-shell-tabs')).display === 'none' && !!host.querySelector('.gds-sidebar');

  await mountAt(800, tree(true));
  out.stacked = shell().classList.contains('is-stacked') && !shell().classList.contains('is-narrow');
  out.under = box('aside').top >= box('main').bottom - 1 && Math.abs(box('aside').width - box('.gds-shell-body').width) < 2;
  await mountAt(800, tree(true, 0, true));
  out.noAsideNotStacked = !shell().classList.contains('is-stacked') && getComputedStyle(host.querySelector('main')).overflowY === 'auto';

  await mountAt(500, tree(true));
  var bar = host.querySelector('.gds-mob-tabbar');
  out.narrow = shell().classList.contains('is-narrow');
  out.tabs = !!bar && getComputedStyle(bar).position === 'relative' && Math.abs(bar.getBoundingClientRect().bottom - box('.gds-shell').bottom) < 2;
  out.noMenu = getComputedStyle(host.querySelector('.gds-shell-menu')).display === 'none' && getComputedStyle(host.querySelector('.gds-shell-side')).display === 'none';

  await mountAt(500, tree(false));
  var menu = host.querySelector('.gds-shell-menu');
  out.menu = !!menu && !host.querySelector('.gds-mob-tabbar') && getComputedStyle(menu).display !== 'none';
  menu.click();
  await wait(150);
  out.sheetOpen = !!d.querySelector('[role=dialog]');
  root.render(tree(false, 300));
  await wait(500);
  out.sheetClosed = !d.querySelector('[role=dialog]') && !shell().classList.contains('is-narrow');
  await mountAt(1200, h(G.AppShell, { sections: [], height: 300 }));
  out.noSkipWithoutContent = !host.querySelector('.gds-shell-skip');

  root.unmount();
  host.remove();
  fe.style.width = width;
  return out;
};

window.__tests['appShellHeaderLine'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  var w = frame('AppShell'), d = w.document, G = w.Grid, h = w.React.createElement, out = {};
  var html = d.documentElement, density = html.getAttribute('data-gds-density');
  var host = d.createElement('div'), root = w.ReactDOM.createRoot(host);
  d.body.appendChild(host);
  var densities = [['compact', 'compact'], ['default', null], ['comfortable', 'comfortable']];
  for (var i = 0; i < densities.length; i++) {
    for (var k = 0; k < 2; k++) {
      if (densities[i][1]) { html.setAttribute('data-gds-density', densities[i][1]); } else { html.removeAttribute('data-gds-density'); }
      root.render(h(G.AppShell, { sections: [{ items: [{ label: 'Home', icon: 'home' }] }], breadcrumb: [{ label: 'Home' }, { label: 'Page' }], height: 300 },
        h(G.AppShell.Header, null, 'Acme'),
        k === 0 && h(G.AppShell.Search, null, h(G.InputSearch, { label: 'Search' })),
        h(G.AppShell.Content, null, h('p', null, 'Page'))));
      await wait(150);
      var head = host.querySelector('.gds-sidebar-head').getBoundingClientRect(), bar = host.querySelector('.gds-shell-bar').getBoundingClientRect();
      out[densities[i][0] + (k === 0 ? 'Search' : 'NoSearch')] = { head: head.height, bar: bar.height, sameBottom: head.bottom === bar.bottom };
    }
  }
  if (density) { html.setAttribute('data-gds-density', density); } else { html.removeAttribute('data-gds-density'); }
  root.unmount();
  host.remove();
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
    h(G.Alert, { tone: 'danger' }, h(G.Alert.Title, null, 'A')),
    h(G.Alert, { tone: 'neutral' }, h(G.Alert.Title, null, 'B')),
    h(G.Alert, { tone: 'danger', role: 'status' }, h(G.Alert.Title, null, 'C')),
    h(G.Alert, { tone: 'danger', role: null }, h(G.Alert.Title, null, 'D'))));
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

window.__tests['cardParts'] = async function () {
  var w = frame('Card'), d = w.document, G = w.Grid, h = w.React.createElement, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { throw new Error('cardParts: ' + name); } }
  var host = d.createElement('div');
  d.body.appendChild(host);
  var root = w.ReactDOM.createRoot(host);
  root.render(h(G.Card, { headingLevel: 2 },
    h(G.Card.Footer, null, 'foot'),
    h(G.Card.Content, null, 'body'),
    h(G.Card.Header, null,
      h(G.Card.Actions, null, h('button', { id: 'card-act' }, 'Act')),
      h(G.Card.Description, null, 'desc'),
      h(G.Card.Title, null, 'Title'))));
  await new Promise(function (r) { setTimeout(r, 100); });
  var card = host.querySelector('.gds-card');
  var tags = Array.prototype.map.call(card.children, function (el) { return el.className; });
  expect('sectionsFollowWrittenOrder', tags.join() === 'gds-card-foot,gds-card-body,gds-card-head');
  var head = card.querySelector('.gds-card-head');
  expect('titleAndDescriptionShareColumn', head.firstChild.querySelector('.gds-card-desc') && head.firstChild.querySelector('.gds-card-title'));
  expect('actionsAfterColumn', head.lastChild.id === 'card-act');
  expect('headingLevel', card.querySelector('h2.gds-card-title').textContent === 'Title');
  root.unmount();
  host.remove();
  return out;
};

window.__tests['partsInFragments'] = async function () {
  var w = frame('Alert'), d = w.document, G = w.Grid, h = w.React.createElement, F = w.React.Fragment, out = {};
  function expect(name, ok) { out[name] = !!ok; if (!ok) { throw new Error('partsInFragments: ' + name); } }
  var host = d.createElement('div');
  d.body.appendChild(host);
  var root = w.ReactDOM.createRoot(host);
  var on = true;
  root.render(h('div', null,
    h(G.Alert, { tone: 'info' },
      on && h(F, null, h(G.Alert.Title, null, 'T'), h(G.Alert.Actions, null, h('button', null, 'Go'))),
      h(G.Alert.Content, null, 'Body')),
    h(G.Banner, null,
      on && h(F, null, h(G.Banner.Title, null, 'T'), h(G.Banner.Actions, null, h('button', null, 'Go'))),
      h(G.Banner.Content, null, 'Body')),
    h(G.PageHeader, null,
      on && h(F, null, h(G.PageHeader.Title, null, 'T'), h(G.PageHeader.Actions, null, h('button', null, 'Go'))),
      h(G.PageHeader.Description, null, 'Body')),
    h(G.Card, null,
      h(G.Card.Header, null,
        on && h(F, null, h(G.Card.Title, null, 'T'), h(G.Card.Actions, null, h('button', null, 'Go'))),
        h(G.Card.Description, null, 'Body')))));
  await new Promise(function (r) { setTimeout(r, 100); });
  var alert = host.querySelector('.gds-alert'), banner = host.querySelector('.gds-banner');
  var page = host.querySelector('.gds-pageheader-row'), head = host.querySelector('.gds-card-head');
  expect('alertActionsAtEnd', alert.lastChild.className === 'gds-alert-action');
  expect('alertTextInBody', alert.querySelector('.gds-alert-body').children.length === 2);
  expect('bannerActionsAtEnd', banner.lastChild.className === 'gds-banner-action' && banner.querySelector('.gds-banner-text .gds-banner-title'));
  expect('pageHeaderActionsAtEnd', page.lastChild.className === 'gds-pageheader-actions' && page.firstChild.children.length === 2);
  expect('cardActionsAtEnd', head.lastChild.tagName === 'BUTTON' && head.firstChild.children.length === 2);
  root.unmount();
  host.remove();
  return out;
};
