// @exports TabBar, AppBar, BottomSheet, ActionSheet
// @previews TabBar, AppBar, BottomSheet, ActionSheet, TemplateMobile
  function mobileCount(n) { return n > 99 ? '99+' : String(n); }

  function TabBar(p) {
    var t = useT();
    var items = p.items || [];
    var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : items[0] && items[0].value), value = vs[0], setValue = vs[1];
    function pick(v) { setValue(v); if (p.onChange) p.onChange(v); }
    function onKey(e) {
      var els = Array.prototype.slice.call(e.currentTarget.querySelectorAll('.gds-mob-tab:not(:disabled)'));
      var i = els.indexOf(document.activeElement), n = null;
      if (e.key === 'ArrowRight') n = els[(i + 1) % els.length];
      else if (e.key === 'ArrowLeft') n = els[(i - 1 + els.length) % els.length];
      else if (e.key === 'Home') n = els[0];
      else if (e.key === 'End') n = els[els.length - 1];
      if (!n) return;
      e.preventDefault();
      n.focus();
    }
    return h('nav', {
      'aria-label': p.label || t('mobile.tabbar.label', 'Main navigation'),
      className: cx('gds-mob-tabbar', p.fixed === false && 'is-static', p.className), onKeyDown: onKey
    },
      h('ul', { className: 'gds-mob-tabs' }, items.slice(0, 5).map(function (it) {
        var on = it.value === value;
        var count = it.badge > 0 ? it.badge : 0;
        var props = {
          className: cx('gds-mob-tab', on && 'is-on'), disabled: it.disabled,
          'aria-current': on ? 'page' : undefined, tabIndex: on || (value == null && it === items[0]) ? 0 : -1,
          'aria-label': count ? it.label + ', ' + count + ' ' + t('mobile.tabbar.unread', 'unread') : undefined,
          onClick: function (e) { pick(it.value); if (it.onClick) it.onClick(e); }
        };
        var inner = [
          h('span', { key: 'i', className: 'gds-mob-tab-icon' }, h(Icon, { name: it.icon, size: 24 }), count > 0 && h('span', { className: 'gds-mob-tab-badge', 'aria-hidden': true }, mobileCount(count))),
          h('span', { key: 'l', className: 'gds-mob-tab-label' }, it.label)
        ];
        return h('li', { key: it.value, className: 'gds-mob-tabs-item' },
          it.href ? h('a', Object.assign({ href: it.href }, props), inner) : h('button', Object.assign({ type: 'button' }, props), inner));
      })));
  }

  function AppBar(p) {
    var t = useT();
    var bar = useRef(null), large = useRef(null);
    var cs = useState(false), collapsed = cs[0], setCollapsed = cs[1];
    var actions = (p.actions || []).slice(0, 2);
    var isLarge = !!p.large;
    useEffect(function () {
      if (!isLarge) { setCollapsed(false); return; }
      var target = (p.scrollRef && p.scrollRef.current) || window;
      function update() {
        if (!large.current || !bar.current) return;
        setCollapsed(large.current.getBoundingClientRect().bottom <= bar.current.getBoundingClientRect().bottom + 8);
      }
      update();
      target.addEventListener('scroll', update, { passive: true });
      return function () { target.removeEventListener('scroll', update); };
    }, [isLarge, p.scrollRef]);
    return h(React.Fragment, null,
      h('header', { ref: bar, className: cx('gds-mob-appbar', isLarge && 'has-large', collapsed && 'is-collapsed', p.className) },
        h('div', { className: 'gds-mob-appbar-row' },
          p.onBack && h(IconButton, { icon: 'arrow_back', variant: 'ghost', className: 'gds-mob-act gds-mob-back', 'aria-label': p.backLabel || t('mobile.back', 'Back'), onClick: p.onBack }),
          isLarge
            ? h('span', { className: 'gds-mob-appbar-title', 'aria-hidden': true }, p.title)
            : h('h1', { className: 'gds-mob-appbar-title' }, p.title),
          h('div', { className: 'gds-mob-appbar-actions' }, actions.map(function (a, i) {
            return h(IconButton, { key: i, icon: a.icon, variant: 'ghost', className: 'gds-mob-act', 'aria-label': a.label, onClick: a.onClick });
          })))),
      isLarge && h('div', { ref: large, className: 'gds-mob-large' }, h('h1', { className: 'gds-mob-large-title' }, p.title)));
  }

  function mobileSnapPx(s, H, auto) {
    var px = s === 'auto' ? auto : typeof s === 'number' ? s : /%$/.test(s) ? H * parseFloat(s) / 100 : parseFloat(s);
    return Math.max(0, Math.min(H, px));
  }

  function BottomSheet(p) {
    var t = useT();
    var vs = useControlled(p.open, !!p.defaultOpen), open = vs[0], setOpenRaw = vs[1];
    var ss = useControlled(p.snap, p.defaultSnap || 0), snap = ss[0], setSnapRaw = ss[1];
    var ds = useState(null), dragH = ds[0], setDragH = ds[1];
    var overlay = useRef(null), panel = useRef(null), back = useRef(null), drag = useRef(null), moved = useRef(false), dragEnd = useRef(0), auto = useId();
    var snaps = p.snapPoints && p.snapPoints.length ? p.snapPoints : ['50%'];
    var idx = Math.max(0, Math.min(snaps.length - 1, snap));
    function setOpen(v) { setOpenRaw(v); if (p.onOpenChange) p.onOpenChange(v); }
    function setSnap(i) { setSnapRaw(i); if (p.onSnapChange) p.onSnapChange(i); }
    function close() { setOpen(false); }

    useEffect(function () {
      if (!open) return;
      back.current = document.activeElement;
      var f = panel.current.querySelector('[data-autofocus]');
      (f || panel.current).focus({ preventScroll: true });
      var root = document.documentElement, prev = root.style.overflow;
      if (!p.contained) root.style.overflow = 'hidden';
      return function () { root.style.overflow = prev; if (back.current && back.current.focus) back.current.focus(); };
    }, [open]);

    function onKey(e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = panel.current.querySelectorAll('button:not(:disabled), input:not(:disabled), select, textarea, a[href], [tabindex="0"]');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    function px() {
      var H = overlay.current.clientHeight, nat = panel.current.offsetHeight;
      return { H: H, h: panel.current.offsetHeight, list: snaps.map(function (s) { return mobileSnapPx(s, H, nat); }) };
    }
    function onDown(e) {
      if (e.button > 0 || (e.target.closest('button') && !e.target.closest('[data-handle]'))) return;
      var m = px();
      drag.current = { y0: e.clientY, h0: m.h, list: m.list, lastY: e.clientY, lastT: e.timeStamp, v: 0 };
      moved.current = false;
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* synthetic or finished pointer */ }
    }
    function onMove(e) {
      var d = drag.current;
      if (!d) return;
      var dy = e.clientY - d.y0;
      if (Math.abs(dy) >= 4) moved.current = true;
      if (!moved.current) return;
      var dt = Math.max(e.timeStamp - d.lastT, 1);
      d.v = Math.max(-3, Math.min(3, (e.clientY - d.lastY) / dt));
      d.lastY = e.clientY; d.lastT = e.timeStamp;
      setDragH(Math.max(0, Math.min(Math.max.apply(null, d.list), d.h0 - dy)));
    }
    function onUp(e) {
      var d = drag.current;
      drag.current = null;
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) { /* already released */ }
      if (!d || !moved.current) { setDragH(null); return; }
      dragEnd.current = performance.now();
      var cur = Math.max(0, Math.min(Math.max.apply(null, d.list), d.h0 - (e.clientY - d.y0)));
      var fin = cur - d.v * 120, best = -1, bd = Math.abs(fin);
      d.list.forEach(function (s, i) { if (Math.abs(fin - s) < bd) { bd = Math.abs(fin - s); best = i; } });
      setDragH(null);
      if (best < 0) { close(); return; }
      if (best !== idx) setSnap(best);
    }
    function onCancel() { drag.current = null; setDragH(null); }
    function stepSnap(dir) {
      var n = Math.max(0, Math.min(snaps.length - 1, idx + dir));
      if (n !== idx) setSnap(n);
    }
    function onHandleKey(e) {
      if (e.key === 'ArrowUp') { e.preventDefault(); stepSnap(1); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); stepSnap(-1); }
    }
    function onHandleClick() {
      if (performance.now() - dragEnd.current < 100) return;
      setSnap((idx + 1) % snaps.length);
    }

    var snapCss = snaps[idx];
    var height = dragH != null ? dragH + 'px' : snapCss === 'auto' ? 'auto' : typeof snapCss === 'number' ? snapCss + 'px' : snapCss;
    var resizable = snaps.length > 1;

    return h(React.Fragment, null,
      p.trigger && React.cloneElement(p.trigger, { onClick: function () { setOpen(true); }, 'aria-haspopup': 'dialog' }),
      open && h('div', {
        ref: overlay, className: cx('gds-mob-scrim', p.contained && 'is-contained'),
        onPointerDown: function (e) { if (e.target === e.currentTarget) close(); }
      },
        h('div', {
          ref: panel, role: 'dialog', 'aria-modal': true, 'aria-labelledby': p.title ? auto + 't' : undefined, 'aria-label': p.title ? undefined : p.label,
          tabIndex: -1, className: cx('gds-mob-sheet', dragH != null && 'is-drag', p.className), style: { height: height }, onKeyDown: onKey
        },
          h('div', { className: 'gds-mob-sheet-head', onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onCancel },
            resizable
              ? h('button', {
                type: 'button', className: 'gds-mob-grab', 'data-handle': true, 'aria-label': t('mobile.sheet.resize', 'Resize sheet'),
                onClick: onHandleClick, onKeyDown: onHandleKey
              }, h('span', { className: 'gds-mob-grab-bar' }))
              : h('div', { className: 'gds-mob-grab', 'data-handle': true, 'aria-hidden': true }, h('span', { className: 'gds-mob-grab-bar' })),
            (p.title || p.hideClose !== true) && h('div', { className: 'gds-mob-sheet-bar' },
              p.title ? h('h2', { id: auto + 't', className: 'gds-mob-sheet-title' }, p.title) : h('span', { className: 'gds-mob-sheet-title' }),
              p.hideClose !== true && h(IconButton, { icon: 'close', variant: 'ghost', className: 'gds-mob-act', 'aria-label': t('mobile.sheet.close', 'Close'), onClick: close }))),
          h('div', { className: 'gds-mob-sheet-body' }, typeof p.children === 'function' ? p.children(close) : p.children),
          p.footer && h('footer', { className: 'gds-mob-sheet-foot' }, typeof p.footer === 'function' ? p.footer(close) : p.footer))));
  }

  function ActionSheet(p) {
    var t = useT();
    var actions = p.actions || [];
    var first = actions.findIndex(function (a) { return !a.disabled; });
    return h(BottomSheet, {
      open: p.open, defaultOpen: p.defaultOpen, onOpenChange: p.onOpenChange, trigger: p.trigger, contained: p.contained,
      title: p.title, label: p.label, snapPoints: ['auto'], hideClose: true, className: cx('gds-mob-actions', p.className)
    }, function (close) {
      return [
        p.description && h('p', { key: 'd', className: 'gds-mob-actions-desc' }, p.description),
        h('ul', { key: 'a', className: 'gds-mob-actions-list' }, actions.map(function (a, i) {
          return h('li', { key: i }, h('button', {
            type: 'button', disabled: a.disabled, 'data-autofocus': i === first ? true : undefined,
            className: cx('gds-mob-action', a.tone === 'danger' && 'is-danger'),
            onClick: function () { close(); if (a.onSelect) a.onSelect(); else if (p.onSelect) p.onSelect(a); }
          }, a.icon && h(Icon, { name: a.icon, size: 20 }), a.label));
        })),
        h('button', { key: 'c', type: 'button', className: 'gds-mob-action gds-mob-cancel', onClick: close }, p.cancelLabel || t('mobile.action.cancel', 'Cancel'))
      ];
    });
  }
