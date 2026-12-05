window.__test = async function () {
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

  var bell = q('.g-nc-bell');
  out.badge = bell.querySelector('.g-nc-badge').textContent;
  out.bellLabel = bell.getAttribute('aria-label');
  out.closedAtStart = !q('.g-nc');

  bell.focus(); bell.click(); await wait(100);
  out.popover = !!q('.g-popover[role=dialog] .g-nc');
  out.expanded = bell.getAttribute('aria-expanded');
  out.header = q('.g-nc-count').textContent;
  out.groups = qa('.g-nc-day').map(function (e) { return e.textContent; });
  out.times = qa('.g-nc-time').map(function (e) { return e.textContent; });
  out.unreadMarkers = qa('.g-nc-dot').length;
  out.focusOnFirst = d.activeElement && d.activeElement.classList.contains('g-nc-main') && d.activeElement.textContent.indexOf('Pedido enviado') >= 0;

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
  var right = d.activeElement.classList.contains('g-nc-toggle');
  key(d.activeElement, 'ArrowLeft'); await wait();
  var left = d.activeElement.classList.contains('g-nc-main');
  out.keyboard = { second: second, last: last, stay: stay, home: home, end: end, up: up, right: right, left: left };
  out.tabStops = qa('.g-nc-main[tabindex="0"]').length;

  qa('.g-nc-main')[1].focus(); qa('.g-nc-main')[1].click(); await wait(100);
  out.enterOpened = opened.slice();
  out.closedByOpen = !q('.g-nc');
  out.focusAfterOpen = d.activeElement === bell;

  bell.click(); await wait(100);
  qa('.g-nc-toggle')[0].click(); await wait(100);
  out.afterOne = { count: q('.g-nc-count').textContent, badge: bell.querySelector('.g-nc-badge').textContent, markers: qa('.g-nc-dot').length, toggleLabel: qa('.g-nc-toggle')[0].getAttribute('aria-label') };
  out.focusKeptOnToggle = d.activeElement.classList.contains('g-nc-toggle');
  qa('.g-nc-toggle')[0].click(); await wait(100);
  out.undo = q('.g-nc-count').textContent;

  qa('.g-seg-item')[1].click(); await wait();
  out.unreadFilter = qa('.g-nc-name').map(function (e) { return e.textContent; });
  qa('.g-nc-toggle')[0].click(); await wait(100);
  out.afterReadInFilter = qa('.g-nc-name').length;
  out.focusAfterRemoval = d.activeElement && d.activeElement.classList.contains('g-nc-main');

  q('.g-nc-all').click(); await wait(100);
  out.allRead = { count: q('.g-nc-count').textContent, markers: qa('.g-nc-dot').length, badge: !!bell.querySelector('.g-nc-badge'), disabled: q('.g-nc-all').disabled, empty: !!q('.g-empty-title') && q('.g-empty-title').textContent, label: bell.getAttribute('aria-label') };
  qa('.g-seg-item')[0].click(); await wait();
  out.filterAllBack = qa('.g-nc-name').length;

  var inner = q('.g-nc-main');
  inner.focus(); key(inner, 'Escape'); await wait(100);
  out.escapeClosed = !q('.g-nc');
  out.escapeFocus = d.activeElement === bell;

  bell.click(); await wait(100);
  w.__push({ id: 'n1', title: 'Convite aceito', time: new Date(2026, 11, 5, 13, 59), icon: 'group' });
  await wait(100);
  out.live = q('.g-nc-wrap [role=status]').textContent;
  out.liveItems = qa('.g-nc-name').length;
  bell.click(); await wait(100);
  out.liveCleared = q('.g-nc-wrap [role=status]').textContent === '';

  var frameEl = d.defaultView.frameElement, old = frameEl.style.width;
  frameEl.style.width = '420px'; await wait(300);
  bell.click(); await wait(300);
  out.narrow = { sheet: !!q('.g-sheet .g-nc') || !!q('.g-mob-sheet .g-nc'), popover: !!q('.g-popover'), mobile: !!q('.g-mob-sheet') };
  var sheet = q('.g-sheet, .g-mob-sheet');
  out.narrowBell = !!sheet;
  if (sheet) key(sheet, 'Escape');
  await wait(100);
  out.narrowClosed = !q('.g-nc');
  out.narrowFocus = d.activeElement === bell;
  frameEl.style.width = old; await wait(100);

  root.unmount();
  host.remove();
  return out;
};
