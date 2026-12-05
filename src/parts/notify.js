// @exports NotificationBell, NotificationCenter
  var NOTIFY_KEYS = ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'];

  function notifyCount(n) { return n > 99 ? '99+' : String(n); }

  function notifyPlural(t, key, n, one, other) {
    return gridFmt(n === 1 ? t(key + '.one', one) : t(key, other), { n: n });
  }

  function notifyDate(v) {
    if (v == null) return null;
    var d = v instanceof Date ? v : new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }

  function notifyAgo(d, now, locale) {
    var rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    var s = (d.getTime() - now.getTime()) / 1000, a = Math.abs(s), sign = s < 0 ? -1 : 1;
    function span(div) { return sign * Math.max(1, Math.floor(a / div)); }
    if (a < 45) return rtf.format(0, 'second');
    if (a < 3600) return rtf.format(span(60), 'minute');
    if (a < 86400) return rtf.format(span(3600), 'hour');
    if (a < 7 * 86400) return rtf.format(span(86400), 'day');
    return d.toLocaleDateString(locale, d.getFullYear() === now.getFullYear() ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function notifyGroups(items, now, locale, t) {
    var groups = [];
    items.forEach(function (it) {
      var d = notifyDate(it.time), key = d ? toISO(d) : '';
      var last = groups[groups.length - 1];
      if (!last || last.key !== key) {
        var label = '';
        if (d) {
          label = sameDay(d, now) ? t('notify.today', 'Today')
            : sameDay(d, addDays(now, -1)) ? t('notify.yesterday', 'Yesterday')
            : d.toLocaleDateString(locale, d.getFullYear() === now.getFullYear() ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' });
        }
        last = { key: key, label: label, items: [] };
        groups.push(last);
      }
      last.items.push(it);
    });
    return groups;
  }

  function notifyNarrow() {
    var mq = useRef(null);
    if (!mq.current && typeof window !== 'undefined' && window.matchMedia) mq.current = window.matchMedia('(max-width: 639px)');
    var rerender = useState(0)[1];
    useEffect(function () {
      var q = mq.current;
      if (!q) return;
      function on() { rerender(function (n) { return n + 1; }); }
      q.addEventListener('change', on);
      return function () { q.removeEventListener('change', on); };
    }, []);
    return !!mq.current && mq.current.matches;
  }

  function NotificationBell(p) {
    var t = useT();
    var n = p.count || 0;
    var label = p.label || (n > 0
      ? notifyPlural(t, 'notify.bell.unread', n, 'Notifications, {n} unread', 'Notifications, {n} unread')
      : t('notify.title', 'Notifications'));
    var rest = omit(p, ['count', 'label', 'className']);
    return h(Button, Object.assign({ variant: 'ghost' }, rest, { className: cx('g-btn--icon g-nc-bell', p.className), 'aria-label': label }),
      h(Icon, { name: 'notifications' }),
      n > 0 && h('span', { className: 'g-nc-badge', 'aria-hidden': true }, notifyCount(n)));
  }

  function NotificationCenter(p) {
    var t = useT(), locale = useLocale(p.locale);
    var items = p.items || [];
    var os = useControlled(p.open, !!p.defaultOpen), open = os[0], setOpenRaw = os[1];
    var fs = useControlled(p.filter, p.defaultFilter || 'all'), filter = fs[0], setFilterRaw = fs[1];
    var as = useState(null), activeId = as[0], setActiveId = as[1];
    var ls = useState(''), live = ls[0], setLive = ls[1];
    var narrow = notifyNarrow();
    var wrap = useRef(null), box = useRef(null), sentinel = useRef(null);
    var known = useRef(null), refocus = useRef(null), backToBell = useRef(false), auto = useId();
    var now = p.now != null ? new Date(p.now) : new Date();
    var unread = p.unreadCount != null ? p.unreadCount : items.filter(function (it) { return !it.read; }).length;
    var shown = filter === 'unread' ? items.filter(function (it) { return !it.read; }) : items;
    var tabId = shown.some(function (it) { return it.id === activeId; }) ? activeId : shown[0] && shown[0].id;
    var title = p.label || t('notify.title', 'Notifications');
    var Mobile = narrow && typeof window !== 'undefined' && window.Grid && window.Grid.BottomSheet;

    function setOpen(v, returnFocus) {
      setOpenRaw(v);
      if (!v && returnFocus) backToBell.current = true;
      if (!v) setLive('');
      if (p.onOpenChange) p.onOpenChange(v);
    }
    function setFilter(v) { setFilterRaw(v); if (p.onFilterChange) p.onFilterChange(v); }
    function keep(id, i) {
      refocus.current = { id: id, i: i };
      setTimeout(function () { refocus.current = null; }, 300);
    }

    useDismiss(wrap, open && !narrow, function () { setOpen(false, false); });

    useEffect(function () {
      if (!open && backToBell.current) {
        backToBell.current = false;
        var b = wrap.current && wrap.current.querySelector('.g-nc-bell');
        if (b) b.focus();
      }
    }, [open]);

    useEffect(function () {
      if (!open || narrow || !box.current) return;
      (box.current.querySelector('.g-nc-main') || box.current).focus({ preventScroll: true });
    }, [open, narrow]);

    useEffect(function () {
      var ids = items.map(function (it) { return it.id; });
      if (known.current && open) {
        var fresh = ids.filter(function (id) { return known.current.indexOf(id) < 0; }).length;
        if (fresh) setLive(notifyPlural(t, 'notify.new', fresh, '1 new notification', '{n} new notifications'));
      }
      known.current = ids;
      var r = refocus.current;
      if (r && open && box.current) {
        refocus.current = null;
        var el = r.id != null && box.current.querySelector('.g-nc-toggle[data-id="' + r.id + '"]');
        if (!el) {
          var m = box.current.querySelectorAll('.g-nc-main');
          el = m[Math.min(r.i, m.length - 1)] || box.current.querySelector('.g-seg-item[aria-checked=true]');
        }
        if (el) el.focus({ preventScroll: true });
      }
    }, [p.items]);

    useEffect(function () {
      if (!open || !p.infinite || !p.onLoadMore || p.loading || !sentinel.current || typeof IntersectionObserver === 'undefined') return;
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) p.onLoadMore(); });
      io.observe(sentinel.current);
      return function () { io.disconnect(); };
    }, [open, p.infinite, p.onLoadMore, p.loading, shown.length]);

    function openItem(it) {
      if (p.onOpen) p.onOpen(it);
      if (p.closeOnOpen !== false) setOpen(false, true);
    }
    function toggle(it, i) {
      keep(it.id, i);
      if (it.read) { if (p.onUnread) p.onUnread(it.id); }
      else if (p.onRead) p.onRead(it.id);
    }
    function markAll() { keep(null, 0); if (p.onReadAll) p.onReadAll(); }

    function onKey(e) {
      if (NOTIFY_KEYS.indexOf(e.key) < 0) return;
      var li = e.target.closest && e.target.closest('.g-nc-item');
      if (!li) return;
      var mains = Array.prototype.slice.call(box.current.querySelectorAll('.g-nc-main'));
      var i = mains.indexOf(li.querySelector('.g-nc-main')), to = null;
      if (e.key === 'ArrowDown') to = mains[Math.min(i + 1, mains.length - 1)];
      else if (e.key === 'ArrowUp') to = mains[Math.max(i - 1, 0)];
      else if (e.key === 'Home') to = mains[0];
      else if (e.key === 'End') to = mains[mains.length - 1];
      else if (e.key === 'ArrowRight' && e.target.classList.contains('g-nc-main')) to = li.querySelector('.g-nc-toggle');
      else if (e.key === 'ArrowLeft' && e.target.classList.contains('g-nc-toggle')) to = li.querySelector('.g-nc-main');
      if (!to) return;
      e.preventDefault();
      to.focus();
    }

    function row(it, i, first) {
      var d = notifyDate(it.time), tab = it.id === tabId ? 0 : -1;
      return h('li', { key: it.id, className: cx('g-nc-item', !it.read && 'is-unread', it.tone && 'is-' + it.tone) },
        h('button', {
          type: 'button', className: 'g-nc-main', tabIndex: tab, 'data-autofocus': first ? true : undefined,
          onFocus: function () { setActiveId(it.id); }, onClick: function () { openItem(it); }
        },
          h('span', { className: 'g-nc-icon', 'aria-hidden': true }, h(Icon, { name: it.icon || 'notifications', size: 18 })),
          h('span', { className: 'g-nc-text' },
            h('span', { className: 'g-nc-name' }, !it.read && h('span', { className: 'g-sr' }, t('notify.unreadItem', 'Unread') + ': '), it.title),
            it.body && h('span', { className: 'g-nc-desc' }, it.body),
            d && h('time', { className: 'g-nc-time', dateTime: d.toISOString(), title: d.toLocaleString(locale) }, notifyAgo(d, now, locale))),
          !it.read && h('span', { className: 'g-nc-dot', 'aria-hidden': true })),
        h('button', {
          type: 'button', className: 'g-btn g-btn--ghost g-btn--sm g-btn--icon g-nc-toggle', tabIndex: tab, 'data-id': it.id,
          'aria-label': it.read ? t('notify.markUnread', 'Mark as unread') : t('notify.markRead', 'Mark as read'),
          title: it.read ? t('notify.markUnread', 'Mark as unread') : t('notify.markRead', 'Mark as read'),
          onClick: function () { toggle(it, i); }
        }, h(Icon, { name: it.read ? 'mail' : 'done' })));
    }

    function content(kind) {
      var groups = notifyGroups(shown, now, locale, t), idx = 0;
      return h('div', { ref: box, className: cx('g-nc', 'is-' + kind), tabIndex: -1, onKeyDown: onKey },
        h('div', { className: 'g-nc-top' },
          h('div', { className: 'g-nc-head' },
            kind === 'pop' && h('h2', { className: 'g-nc-h' }, title),
            h('span', { className: 'g-nc-count' }, notifyPlural(t, 'notify.unread', unread, '1 unread', '{n} unread')),
            h(Button, { variant: 'ghost', size: 'sm', icon: 'done_all', className: 'g-nc-all', disabled: unread === 0, onClick: markAll }, t('notify.markAll', 'Mark all as read'))),
          h('div', { className: 'g-nc-filter' },
            h(SegmentedControl, {
              label: t('notify.filter.label', 'Filter notifications'), value: filter, onChange: setFilter,
              items: [{ value: 'all', label: t('notify.filter.all', 'All') }, { value: 'unread', label: t('notify.filter.unread', 'Unread') }]
            }))),
        h('div', { className: 'g-nc-scroll g-scroll', 'aria-busy': p.loading || undefined },
          shown.length === 0 && !p.loading && h(EmptyState, filter === 'unread'
            ? { className: 'g-nc-empty', icon: 'notifications', title: t('notify.emptyUnread.title', 'No unread notifications'), description: t('notify.emptyUnread.desc', 'Switch to All to see earlier ones.') }
            : { className: 'g-nc-empty', icon: 'notifications', title: t('notify.empty.title', 'You are all caught up'), description: t('notify.empty.desc', 'New notifications will show up here.') }),
          groups.map(function (g, gi) {
            var hid = auto + 'g' + gi;
            return h('section', { key: g.key || 'none', className: 'g-nc-group', 'aria-labelledby': g.label ? hid : undefined, 'aria-label': g.label ? undefined : title },
              g.label && h('h3', { id: hid, className: 'g-nc-day' }, g.label),
              h('ul', { className: 'g-nc-list' }, g.items.map(function (it) { var n = idx++; return row(it, n, n === 0); })));
          }),
          p.loading && h('div', { className: 'g-nc-loading' }, h(Spinner, { size: 'sm', label: null }), h('span', null, t('notify.loading', 'Loading notifications'))),
          p.onLoadMore && !p.loading && (p.infinite
            ? h('div', { ref: sentinel, className: 'g-nc-sentinel', 'aria-hidden': true })
            : h('div', { className: 'g-nc-more' }, h(Button, { variant: 'ghost', size: 'sm', onClick: p.onLoadMore }, t('notify.loadMore', 'Load more'))))));
    }

    var bell = h(NotificationBell, {
      count: unread, onClick: function () { setOpen(!open, false); }, 'aria-expanded': open, 'aria-haspopup': 'dialog', 'aria-controls': open && !narrow ? auto : undefined
    });
    var layer = null;
    if (open && !narrow) {
      layer = h('div', {
        id: auto, role: 'dialog', 'aria-label': title, className: 'g-pop g-popover g-nc-pop' + (p.align === 'start' ? '' : ' is-end'), style: p.width ? { width: p.width } : undefined,
        onKeyDown: function (e) { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false, true); } }
      }, content('pop'));
    } else if (open && Mobile) {
      layer = h(Mobile, { open: true, title: title, snapPoints: ['85%'], onOpenChange: function (v) { setOpen(v, true); } }, content('mob'));
    } else if (open) {
      layer = h(Sheet, { open: true, side: 'right', title: title, onOpenChange: function (v) { setOpen(v, true); } }, content('sheet'));
    }

    return h('div', { className: cx('g-pop-wrap g-inline g-nc-wrap', p.className), ref: wrap },
      bell,
      h('div', { className: 'g-sr', role: 'status', 'aria-live': 'polite' }, live),
      layer);
  }
