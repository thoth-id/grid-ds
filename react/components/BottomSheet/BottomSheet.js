// @exports BottomSheet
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
