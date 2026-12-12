// @exports AlertDialog, HoverCard, Stat, Timeline, ChatThread, ChatMessage, ChatComposer, CodeBlock, Banner

  function AlertDialog(p) {
    var t = useT();
    var vs = useControlled(p.open, !!p.defaultOpen), open = vs[0], setOpen = vs[1];
    var bs = useState(false), busy = bs[0], setBusy = bs[1];
    var es = useState(null), err = es[0], setErr = es[1];
    var busyRef = useRef(false), auto = useId();

    function change(v) {
      if (busyRef.current && !v) return;
      setOpen(v);
      if (!v) setErr(null);
      if (p.onOpenChange) p.onOpenChange(v);
    }
    function fail(e) {
      busyRef.current = false; setBusy(false);
      setErr((e && e.message) || t('extras.alertDialog.error', 'Something went wrong. Try again.'));
    }
    function run() {
      var r;
      setErr(null);
      try { r = p.onAction ? p.onAction() : undefined; } catch (e) { fail(e); return; }
      if (r && typeof r.then === 'function') {
        busyRef.current = true; setBusy(true);
        r.then(function () { busyRef.current = false; setBusy(false); change(false); }, fail);
      } else change(false);
    }
    useEffect(function () {
      var c = err && document.getElementById(auto + 'c');
      if (c) c.focus();
    }, [err]);

    return h(Dialog, {
      alert: true, open: open, onOpenChange: change, trigger: p.trigger, title: p.title, description: p.description, width: p.width,
      footer: h(React.Fragment, null,
        h(Button, { id: auto + 'c', 'data-autofocus': true, disabled: busy, onClick: function () { change(false); } }, p.cancelLabel || t('extras.alertDialog.cancel', 'Cancel')),
        h(Button, { variant: p.destructive ? 'danger' : 'primary', loading: busy, onClick: run }, p.actionLabel || t('extras.alertDialog.confirm', 'Confirm')))
    }, p.children, err && h(Alert, { tone: 'danger', className: 'gds-ad-error' }, err));
  }

  function HoverCard(p) {
    var vs = useControlled(p.open, !!p.defaultOpen), open = vs[0], setOpen = vs[1];
    var wrap = useRef(null), timer = useRef(0), auto = useId();
    useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    function set(v) { setOpen(v); if (p.onOpenChange) p.onOpenChange(v); }
    function later(v, ms) {
      clearTimeout(timer.current);
      timer.current = setTimeout(function () { set(v); }, ms);
    }
    var openDelay = p.openDelay == null ? 700 : p.openDelay, closeDelay = p.closeDelay == null ? 300 : p.closeDelay;
    function mouse(e, v) { if (e.pointerType !== 'touch') later(v, v ? openDelay : closeDelay); }
    return h('span', {
      ref: wrap, className: 'gds-pop-wrap gds-inline',
      onPointerEnter: function (e) { mouse(e, true); },
      onPointerLeave: function (e) { mouse(e, false); },
      onFocus: function () { later(true, openDelay); },
      onBlur: function (e) { if (!wrap.current.contains(e.relatedTarget)) later(false, closeDelay); },
      onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.stopPropagation(); clearTimeout(timer.current); set(false); } }
    },
      React.cloneElement(p.trigger, { 'aria-describedby': open ? auto : undefined }),
      open && h('div', {
        id: auto, className: cx('gds-pop gds-hovercard', p.align === 'end' && 'is-end', p.className),
        style: p.width ? { width: p.width } : undefined
      }, p.children));
  }

  var STAT_ICON = { up: 'arrow_upward', down: 'arrow_downward', flat: 'remove' };

  function Stat(p) {
    var t = useT();
    var trend = p.trend || 'flat', good = p.good || 'up';
    var tone = p.tone || (trend === 'flat' ? 'neutral' : trend === good ? 'success' : 'danger');
    var dir = trend === 'up' ? t('extras.stat.up', 'Up') : trend === 'down' ? t('extras.stat.down', 'Down') : t('extras.stat.flat', 'No change');
    return h('div', { className: cx('gds-card gds-stat', p.className) },
      h('p', { className: 'gds-stat-label' }, p.label),
      h('div', { className: 'gds-stat-value' }, p.value),
      (p.delta || p.caption) && h('div', { className: 'gds-stat-meta' },
        p.delta && h(Badge, { tone: tone }, h(Icon, { name: STAT_ICON[trend], size: 12 }), h('span', { className: 'gds-sr' }, dir + ' '), p.delta),
        p.caption && h('span', { className: 'gds-stat-caption' }, p.caption)),
      p.sparkline && h('div', { className: 'gds-stat-spark' }, p.sparkline));
  }

  function Timeline(p) {
    var t = useT();
    var items = p.items || [];
    var es = useState(false), expanded = es[0], setExpanded = es[1];
    var cut = p.limit && items.length > p.limit && !expanded;
    var shown = cut ? items.slice(0, p.limit) : items;
    var label = { success: t('extras.timeline.status.success', 'Completed'), warning: t('extras.timeline.status.warning', 'Needs attention'), danger: t('extras.timeline.status.danger', 'Failed'), current: t('extras.timeline.status.current', 'Current') };
    return h('div', { className: cx('gds-tl', p.compact && 'is-compact', p.className) },
      h('ol', { className: 'gds-tl-list', 'aria-label': p.label }, shown.map(function (it, i) {
        return h('li', { key: it.id == null ? i : it.id, className: cx('gds-tl-item', it.status && 'is-' + it.status) },
          h('span', { className: 'gds-tl-mark', 'aria-hidden': true }, it.icon && h(Icon, { name: it.icon, size: 12 })),
          h('div', { className: 'gds-tl-body' },
            h('div', { className: 'gds-tl-head' },
              h('strong', { className: 'gds-tl-title' }, it.title),
              it.status && label[it.status] && h('span', { className: 'gds-sr' }, ' (' + label[it.status] + ')'),
              it.time && h('time', { className: 'gds-tl-time', dateTime: it.dateTime }, it.time)),
            it.description && h('div', { className: 'gds-tl-desc' }, it.description)));
      })),
      p.limit && items.length > p.limit && h(Button, {
        variant: 'ghost', size: 'sm', className: 'gds-tl-more', 'aria-expanded': expanded,
        onClick: function () { setExpanded(!expanded); }
      }, expanded ? t('extras.timeline.showLess', 'Show less') : t('extras.timeline.showMore', 'Show more')));
  }

  var CHAT_STATE = { sent: 'check', delivered: 'done_all', read: 'done_all' };

  function chatTime(d, locale) { return d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }); }

  function ChatMessage(p) {
    var t = useT(), locale = useLocale(p.locale);
    var d = p.time == null ? null : new Date(p.time);
    var stateLabel = { sent: t('extras.chat.sent', 'Sent'), delivered: t('extras.chat.delivered', 'Delivered'), read: t('extras.chat.read', 'Read') };
    return h('div', { className: cx('gds-chat-msg', p.own && 'is-own', p.grouped && 'is-grouped', p.className) },
      !p.grouped && h('div', { className: 'gds-chat-meta' },
        !p.own && p.author && h('strong', { className: 'gds-chat-author' }, p.author),
        d && h('time', { className: 'gds-chat-time', dateTime: d.toISOString() }, chatTime(d, locale))),
      h('div', { className: 'gds-chat-bubble' },
        p.children && h('div', { className: 'gds-chat-text' }, p.children),
        p.attachments && p.attachments.length > 0 && h('ul', { className: 'gds-chat-files' }, p.attachments.map(function (a, i) {
          var inner = [h(Icon, { key: 'i', name: 'description' }), h('span', { key: 'n', className: 'gds-chat-file-name' }, a.name), a.size && h('span', { key: 's', className: 'gds-chat-file-size' }, a.size)];
          return h('li', { key: i }, a.href ? h('a', { className: 'gds-chat-file', href: a.href, download: a.name }, inner) : h('span', { className: 'gds-chat-file' }, inner));
        })),
        p.own && p.status && h('span', { className: cx('gds-chat-state', 'is-' + p.status), role: 'img', 'aria-label': stateLabel[p.status] }, h(Icon, { name: CHAT_STATE[p.status], size: 14 }))));
  }

  function ChatThread(p) {
    var t = useT(), locale = useLocale(p.locale);
    var msgs = p.messages || [];
    var box = useRef(null), seen = useRef(null), near = useRef(true);
    var as = useState(''), said = as[0], setSaid = as[1];
    var last = msgs[msgs.length - 1];
    var lastId = last && last.id;

    React.useLayoutEffect(function () {
      var el = box.current;
      if (el && (near.current || (last && last.own))) el.scrollTop = el.scrollHeight;
    }, [msgs.length]);
    useEffect(function () {
      if (seen.current !== null && lastId !== seen.current && last && !last.own) {
        setSaid(t('extras.chat.newMessage', 'New message from {author}').replace('{author}', last.author || '') + ': ' + last.text);
      }
      seen.current = lastId == null ? '' : lastId;
    }, [lastId]);

    function dayLabel(d) {
      var now = new Date();
      if (sameDay(d, now)) return t('extras.chat.today', 'Today');
      if (sameDay(d, addDays(now, -1))) return t('extras.chat.yesterday', 'Yesterday');
      return d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
    }
    var prev = null, rows = [];
    msgs.forEach(function (m) {
      var d = new Date(m.time), newDay = !prev || !sameDay(prev.d, d);
      if (newDay) rows.push(h('div', { key: 'day' + m.id, role: 'separator', className: 'gds-chat-day' }, h('span', null, dayLabel(d))));
      var grouped = !newDay && prev.m.author === m.author && !!prev.m.own === !!m.own && d - prev.d < 5 * 60000;
      rows.push(h(ChatMessage, {
        key: m.id, author: m.author, own: m.own, time: m.time, status: m.status, attachments: m.attachments, grouped: grouped, locale: locale
      }, m.text));
      prev = { m: m, d: d };
    });

    return h('div', { className: cx('gds-chat', p.className) },
      h('div', {
        ref: box, role: 'log', 'aria-live': 'off', 'aria-label': p.label || t('extras.chat.messages', 'Messages'), tabIndex: 0, className: 'gds-chat-list gds-scroll',
        style: p.height ? { height: p.height } : undefined,
        onScroll: function (e) { var el = e.currentTarget; near.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48; }
      }, rows),
      h('div', { className: 'gds-sr', 'aria-live': 'polite', role: 'status' }, said));
  }

  function ChatComposer(p) {
    var t = useT();
    var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
    var ref = useRef(null);
    var empty = !value.trim();

    React.useLayoutEffect(function () {
      var el = ref.current, cs = getComputedStyle(el);
      var frame = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
      var max = (parseFloat(cs.lineHeight) || 20) * (p.maxRows || 6) + frame;
      el.style.height = 'auto';
      var full = el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
      el.style.height = Math.min(full, max) + 'px';
      el.style.overflowY = full > max ? 'auto' : 'hidden';
    }, [value]);

    function send() {
      var text = value.trim();
      if (!text || p.disabled) return;
      if (p.onSend) p.onSend(text);
      setValue('');
    }
    return h('div', { className: cx('gds-chat-composer', p.className) },
      p.onAttach && h(IconButton, { icon: 'attach_file', 'aria-label': t('extras.chat.attach', 'Attach file'), disabled: p.disabled, onClick: p.onAttach }),
      h('textarea', {
        ref: ref, rows: 1, value: value, disabled: p.disabled, className: 'gds-input gds-textarea gds-chat-input',
        placeholder: p.placeholder || t('extras.chat.placeholder', 'Write a message'), 'aria-label': p.label || t('extras.chat.message', 'Message'),
        onChange: function (e) { setValue(e.target.value); if (p.onChange) p.onChange(e.target.value); },
        onKeyDown: function (e) {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
        }
      }),
      h(IconButton, { icon: 'send', variant: 'primary', 'aria-label': t('extras.chat.send', 'Send'), disabled: p.disabled || empty, onClick: send }));
  }

  function codeCopy(text) {
    function legacy() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacy(); });
    }
    return Promise.resolve(legacy());
  }

  function CodeBlock(p) {
    var t = useT();
    var cs = useState(false), copied = cs[0], setCopied = cs[1];
    var timer = useRef(0);
    useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    var code = p.code || '';
    var lines = code.replace(/\n$/, '').split('\n');
    function copy() {
      codeCopy(code).then(function (ok) {
        if (!ok) return;
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(function () { setCopied(false); }, 1500);
      });
    }
    var copyOn = p.copy !== false;
    return h('figure', { className: cx('gds-cb', p.lineNumbers && 'has-lines', p.className) },
      (p.title || copyOn) && h('figcaption', { className: 'gds-cb-head' },
        h('span', { className: 'gds-cb-title' }, p.title),
        copyOn && h(Button, { size: 'sm', variant: 'ghost', icon: copied ? 'check' : 'content_copy', onClick: copy }, copied ? t('extras.code.copied', 'Copied') : t('extras.code.copy', 'Copy')),
        h('span', { className: 'gds-sr', role: 'status' }, copied ? t('extras.code.copied', 'Copied') : '')),
      h('div', { className: 'gds-cb-scroll gds-scroll', tabIndex: 0, role: 'region', 'aria-label': p.title || t('extras.code.label', 'Code') },
        h('pre', { className: 'gds-cb-pre', style: { '--gds-ln': String(lines.length).length } },
          h('code', { className: p.language ? 'language-' + p.language : undefined }, lines.map(function (l, i) {
            return h('span', { key: i, className: 'gds-cb-line' }, l || ' ');
          })))));
  }

  var BANNER_ICON = { neutral: 'info', info: 'info', warning: 'warning', danger: 'danger' };

  function Banner(p) {
    var t = useT();
    var hs = useState(false), hidden = hs[0], setHidden = hs[1];
    var tone = p.tone || 'neutral';
    if (hidden) return null;
    return h('div', { role: tone === 'danger' || tone === 'warning' ? 'alert' : 'status', className: cx('gds-banner', 'gds-banner--' + tone, p.sticky && 'is-sticky', p.className) },
      h(Icon, { name: p.icon || BANNER_ICON[tone] }),
      h('div', { className: 'gds-banner-text' }, p.title && h('strong', { className: 'gds-banner-title' }, p.title), p.children),
      p.action && h('div', { className: 'gds-banner-action' }, p.action),
      p.dismissible && h(IconButton, {
        icon: 'close', variant: 'ghost', size: 'sm', 'aria-label': t('extras.banner.dismiss', 'Dismiss'),
        onClick: function () { setHidden(true); if (p.onDismiss) p.onDismiss(); }
      }));
  }
