window.__tests = window.__tests || {};

window.__tests['notify'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  var out = {};
  var w = frame('NotificationCenter'), d = w.document, G = w.Grid, h = w.React.createElement;
  function key(el, k) { el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); }
  var now = new Date(2026, 11, 5, 14, 0);
  function seed() {
    return [
      { id: 'a', title: 'Pedido enviado', body: 'Chega quinta', time: new Date(2026, 11, 5, 13, 50), icon: 'local_shipping' },
      { id: 'b', title: 'Pagamento recusado', body: 'Cartão recusado', time: new Date(2026, 11, 5, 11, 0), icon: 'error', tone: 'danger' },
      { id: 'c', title: 'Novo comentário', body: 'Podemos antecipar?', time: new Date(2026, 11, 4, 18, 0), icon: 'chat_bubble' },
      { id: 'e', title: 'Relatório pronto', body: 'Disponível', time: new Date(2026, 10, 20, 9, 0), icon: 'description', read: true }
    ];
  }
  var host = d.createElement('div');
  d.body.appendChild(host);
  var root = w.ReactDOM.createRoot(host);
  var opened = [], extra = [];
  function App(props) {
    var s = w.React.useState(seed().concat(extra)), items = s[0], set = s[1];
    w.__push = function (it) { set(function (a) { return [it].concat(a); }); };
    function mark(fn) { set(function (a) { return a.map(fn); }); }
    return h(G.GridProvider, { locale: 'pt-BR', strings: G.strings.ptBR }, h(G.NotificationCenter, {
      items: items, now: now, onOpen: function (it) { opened.push(it.id); }, defaultOpen: props.defaultOpen,
      onRead: function (id) { mark(function (x) { return x.id === id ? Object.assign({}, x, { read: true }) : x; }); },
      onUnread: function (id) { mark(function (x) { return x.id === id ? Object.assign({}, x, { read: false }) : x; }); },
      onReadAll: function () { mark(function (x) { return Object.assign({}, x, { read: true }); }); }
    }));
  }
  var q = function (s) { return host.querySelector(s); };
  var qa = function (s) { return Array.prototype.slice.call(host.querySelectorAll(s)); };
  root.render(h(App));
  await wait(100);

  var bell = q('.gds-nc-bell');
  out.badge = bell.querySelector('.gds-nc-badge').textContent;
  out.bellLabel = bell.getAttribute('aria-label');
  out.closedAtStart = !q('.gds-nc');

  bell.focus(); bell.click(); await wait(100);
  out.popover = !!q('.gds-popover[role=dialog] .gds-nc');
  out.expanded = bell.getAttribute('aria-expanded');
  out.header = q('.gds-nc-count').textContent;
  out.groups = qa('.gds-nc-day').map(function (e) { return e.textContent; });
  out.times = qa('.gds-nc-time').map(function (e) { return e.textContent; });
  out.unreadMarkers = qa('.gds-nc-dot').length;
  out.focusOnFirst = d.activeElement && d.activeElement.classList.contains('gds-nc-main') && d.activeElement.textContent.indexOf('Pedido enviado') >= 0;

  key(d.activeElement, 'ArrowDown'); await wait();
  var second = d.activeElement.textContent.indexOf('Pagamento') >= 0;
  key(d.activeElement, 'ArrowDown'); key(d.activeElement, 'ArrowDown'); await wait();
  var last = d.activeElement.textContent.indexOf('Relatório') >= 0;
  key(d.activeElement, 'ArrowDown'); await wait();
  var stay = d.activeElement.textContent.indexOf('Relatório') >= 0;
  key(d.activeElement, 'Home'); await wait();
  var home = d.activeElement.textContent.indexOf('Pedido enviado') >= 0;
  key(d.activeElement, 'End'); await wait();
  var end = d.activeElement.textContent.indexOf('Relatório') >= 0;
  key(d.activeElement, 'ArrowUp'); await wait();
  var up = d.activeElement.textContent.indexOf('Novo comentário') >= 0;
  key(d.activeElement, 'ArrowRight'); await wait();
  var right = d.activeElement.classList.contains('gds-nc-toggle');
  key(d.activeElement, 'ArrowLeft'); await wait();
  var left = d.activeElement.classList.contains('gds-nc-main');
  out.keyboard = { second: second, last: last, stay: stay, home: home, end: end, up: up, right: right, left: left };
  out.tabStops = qa('.gds-nc-main[tabindex="0"]').length;

  qa('.gds-nc-main')[1].focus(); qa('.gds-nc-main')[1].click(); await wait(100);
  out.enterOpened = opened.slice();
  out.closedByOpen = !q('.gds-nc');
  out.focusAfterOpen = d.activeElement === bell;

  bell.click(); await wait(100);
  qa('.gds-nc-toggle')[0].click(); await wait(100);
  out.afterOne = { count: q('.gds-nc-count').textContent, badge: bell.querySelector('.gds-nc-badge').textContent, markers: qa('.gds-nc-dot').length, toggleLabel: qa('.gds-nc-toggle')[0].getAttribute('aria-label') };
  out.focusKeptOnToggle = d.activeElement.classList.contains('gds-nc-toggle');
  qa('.gds-nc-toggle')[0].click(); await wait(100);
  out.undo = q('.gds-nc-count').textContent;

  qa('.gds-seg-item')[1].click(); await wait();
  out.unreadFilter = qa('.gds-nc-name').map(function (e) { return e.textContent; });
  qa('.gds-nc-toggle')[0].click(); await wait(100);
  out.afterReadInFilter = qa('.gds-nc-name').length;
  out.focusAfterRemoval = d.activeElement && d.activeElement.classList.contains('gds-nc-main');

  q('.gds-nc-all').click(); await wait(100);
  out.allRead = { count: q('.gds-nc-count').textContent, markers: qa('.gds-nc-dot').length, badge: !!bell.querySelector('.gds-nc-badge'), disabled: q('.gds-nc-all').disabled, empty: !!q('.gds-empty-title') && q('.gds-empty-title').textContent, label: bell.getAttribute('aria-label') };
  qa('.gds-seg-item')[0].click(); await wait();
  out.filterAllBack = qa('.gds-nc-name').length;

  var inner = q('.gds-nc-main');
  inner.focus(); key(inner, 'Escape'); await wait(100);
  out.escapeClosed = !q('.gds-nc');
  out.escapeFocus = d.activeElement === bell;

  bell.click(); await wait(100);
  w.__push({ id: 'n1', title: 'Convite aceito', time: new Date(2026, 11, 5, 13, 59), icon: 'group' });
  await wait(100);
  out.live = q('.gds-nc-wrap [role=status]').textContent;
  out.liveItems = qa('.gds-nc-name').length;
  bell.click(); await wait(100);
  out.liveCleared = q('.gds-nc-wrap [role=status]').textContent === '';

  var frameEl = d.defaultView.frameElement, old = frameEl.style.width;
  frameEl.style.width = '420px'; await wait(300);
  bell.click(); await wait(300);
  out.narrow = { sheet: !!q('.gds-sheet .gds-nc') || !!q('.gds-mob-sheet .gds-nc'), popover: !!q('.gds-popover'), mobile: !!q('.gds-mob-sheet') };
  var sheet = q('.gds-sheet, .gds-mob-sheet');
  out.narrowBell = !!sheet;
  if (sheet) key(sheet, 'Escape');
  await wait(100);
  out.narrowClosed = !q('.gds-nc');
  out.narrowFocus = d.activeElement === bell;
  frameEl.style.width = old; await wait(100);

  root.unmount();
  host.remove();
  return out;
};

window.__tests['toast-dismiss'] = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 60); }); };
  var w = frame('Toaster'), d = w.document, G = w.Grid, out = {};
  var calls = { api: 0, timeout: 0, user: 0, pushed: 0 };
  function titles() { return Array.prototype.map.call(d.querySelectorAll('.gds-toast-title'), function (n) { return n.textContent; }); }
  await wait(100);

  var a = G.toast({ title: 'api', duration: Infinity, onDismiss: function () { calls.api++; } });
  await wait();
  out.returnsId = typeof a === 'number' && titles().indexOf('api') >= 0;
  out.hasDismiss = typeof G.toast.dismiss === 'function';
  G.toast.dismiss(a);
  await wait();
  out.apiClosed = titles().indexOf('api') < 0 && calls.api === 1;
  G.toast.dismiss(a);
  G.toast.dismiss(99999);
  await wait();
  out.secondDismissNoop = calls.api === 1;

  G.toast({ title: 'timeout', duration: 80, onDismiss: function () { calls.timeout++; } });
  await wait(200);
  out.timeoutClosed = titles().indexOf('timeout') < 0 && calls.timeout === 1;

  G.toast({ title: 'user', duration: Infinity, onDismiss: function () { calls.user++; } });
  await wait();
  var box = Array.prototype.filter.call(d.querySelectorAll('.gds-toast'), function (n) { return n.textContent.indexOf('user') >= 0; })[0];
  box.querySelector('button[aria-label]:last-child').click();
  await wait();
  out.userClosed = titles().indexOf('user') < 0 && calls.user === 1;

  var first = G.toast({ title: 'first', duration: Infinity, onDismiss: function () { calls.pushed++; } });
  G.toast({ title: 'p2', duration: Infinity });
  G.toast({ title: 'p3', duration: Infinity });
  G.toast({ title: 'p4', duration: Infinity });
  await wait();
  out.pushedOut = titles().indexOf('first') < 0 && calls.pushed === 1;
  out.maxThree = d.querySelectorAll('.gds-toast').length === 3;
  G.toast.dismiss(first);
  await wait();
  out.pushedOnce = calls.pushed === 1;
  return out;
};
