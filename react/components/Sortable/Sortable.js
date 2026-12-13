// @exports Sortable
function moveItem(arr, from, to) {
  var a = arr.slice();
  a.splice(to, 0, a.splice(from, 1)[0]);
  return a;
}

function Sortable(p) {
  var t = useT();
  var vs = useControlled(p.items, p.defaultItems || []), list = vs[0], setList = vs[1];
  var ds = useState(null), drag = ds[0], setDrag = ds[1];
  var ms = useState(''), msg = ms[0], setMsg = ms[1];
  var auto = useId();
  var els = useRef({}), prev = useRef({}), slots = useRef([]), dragRef = useRef(null), rootRef = useRef(null);
  dragRef.current = drag;
  useHoldGuard(rootRef);
  var layout = p.layout || 'vertical';
  var name = p.itemLabel || function (it) { return String(it.label || it.title || it.id); };
  var isLocked = p.locked || function () { return false; };
  var firstLocked = list.findIndex(isLocked), maxOver = firstLocked < 0 ? list.length - 1 : firstLocked - 1;
  var order = drag ? moveItem(list, drag.from, drag.over) : list;

  // FLIP: items that changed slot start at their old position and slide to the new one.
  React.useLayoutEffect(function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var next = {}, sx = window.scrollX, sy = window.scrollY;
    Object.keys(els.current).forEach(function (id) {
      var el = els.current[id];
      var r = el.getBoundingClientRect();
      next[id] = { x: r.left + sx, y: r.top + sy };
      var o = prev.current[id];
      if (!o || reduce || (drag && !drag.kb && String(drag.id) === id)) return;
      var dx = o.x - next[id].x, dy = o.y - next[id].y;
      if (!dx && !dy) return;
      el.style.transition = 'none';
      el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      el.getBoundingClientRect();
      el.style.transition = 'transform 150ms cubic-bezier(.2,0,0,1)';
      el.style.transform = '';
    });
    prev.current = next;
    if (drag && drag.kb) {
      var f = els.current[String(drag.id)], t = f && (f.querySelector('.gds-sort-handle') || f);
      if (t && document.activeElement !== t) t.focus({ preventScroll: true });
    }
  });

  function measure() {
    var sx = window.scrollX, sy = window.scrollY;
    slots.current = list.map(function (it) {
      var r = els.current[String(it.id)].getBoundingClientRect();
      return { x: r.left + sx, y: r.top + sy, w: r.width, h: r.height };
    });
  }
  function target(px, py) {
    var s = slots.current, best = 0, bd = Infinity;
    for (var i = 0; i < s.length; i++) {
      var cx = s[i].x + s[i].w / 2, cy = s[i].y + s[i].h / 2;
      var d = layout === 'vertical' ? Math.abs(cy - py) : layout === 'horizontal' ? Math.abs(cx - px) : (cx - px) * (cx - px) + (cy - py) * (cy - py);
      if (d < bd) { bd = d; best = i; }
    }
    return Math.min(best, maxOver);
  }
  function commit(from, to, item) {
    if (from !== to) {
      var next = moveItem(list, from, to);
      setList(next);
      if (p.onChange) p.onChange(next);
      setMsg(t('sortable.moved', { name: name(item), pos: to + 1, n: list.length }));
    } else setMsg(t('sortable.dropped', { name: name(item) }));
  }

  function onPointerDown(e, item, index) {
    if (e.button !== 0 || p.disabled) return;
    if (!p.handle && e.target.closest('button, a, input, select, textarea, [data-no-drag]')) return;
    var startX = e.clientX, startY = e.clientY, pid = e.pointerId, started = false;
    var r = els.current[String(item.id)].getBoundingClientRect();
    var hold = dragHold(e, els.current[String(item.id)], !!p.handle);
    function move(ev) {
      if (ev.pointerId !== pid) return;
      if (!hold.armed) {
        if (hold.slipped(ev)) stop();
        return;
      }
      if (!started) {
        if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) < 5) return;
        started = true;
        measure();
        document.body.classList.add('gds-dragging');
        setMsg(t('sortable.picked', { name: name(item) }));
      }
      ev.preventDefault();
      if (ev.clientY < 48) window.scrollBy(0, -12);
      else if (ev.clientY > window.innerHeight - 48) window.scrollBy(0, 12);
      var over = target(ev.clientX + window.scrollX, ev.clientY + window.scrollY);
      setDrag({ id: item.id, from: index, over: over, x: ev.clientX, y: ev.clientY, offX: startX - r.left, offY: startY - r.top, w: r.width, h: r.height });
    }
    function stop() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      hold.end();
    }
    function up(ev) {
      if (ev.pointerId !== pid) return;
      stop();
      document.body.classList.remove('gds-dragging');
      if (!started) return;
      var d = dragRef.current;
      if (d) commit(d.from, ev.type === 'pointercancel' ? d.from : d.over, item);
      setDrag(null);
    }
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  function onKey(e, item, index) {
    var d = drag;
    if (e.key === ' ' || e.key === 'Enter') {
      if (e.target !== e.currentTarget) return;
      e.preventDefault();
      if (d && d.kb) { commit(d.from, d.over, item); setDrag(null); }
      else {
        measure();
        setDrag({ id: item.id, from: index, over: index, kb: true });
        setMsg(t('sortable.pickedKeyboard', { name: name(item), pos: index + 1, n: list.length }));
      }
      return;
    }
    if (!d || !d.kb) return;
    if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') e.preventDefault();
      setDrag(null);
      setMsg(t('sortable.cancelled'));
      return;
    }
    var cols = 1;
    if (layout === 'grid') {
      var s = slots.current;
      cols = s.filter(function (x) { return Math.abs(x.y - s[0].y) < 1; }).length || 1;
    }
    var step = {
      ArrowUp: layout === 'horizontal' ? 0 : -cols, ArrowDown: layout === 'horizontal' ? 0 : cols,
      ArrowLeft: layout === 'vertical' ? 0 : -1, ArrowRight: layout === 'vertical' ? 0 : 1
    }[e.key];
    if (!step) return;
    e.preventDefault();
    var over = Math.max(0, Math.min(maxOver, d.over + step));
    setDrag(Object.assign({}, d, { over: over }));
    setMsg(t('sortable.position', { name: name(item), pos: over + 1, n: list.length }));
  }

  function content(it) {
    return h('div', { className: 'gds-sortable-content' }, p.renderItem ? p.renderItem(it) : name(it));
  }
  var ghostItem = drag && !drag.kb ? list[drag.from] : null;

  return h('div', { ref: rootRef, className: cx('gds-sortable', 'gds-sortable--' + layout, p.className), style: layout === 'grid' ? { '--gds-min': (p.minWidth || 160) + 'px' } : undefined },
    h('p', { id: auto + 'help', className: 'gds-sr' }, t('sortable.help')),
    h('ul', { className: 'gds-sortable-list', 'aria-label': p.label }, order.map(function (it) {
      var id = String(it.id);
      var idx = list.findIndex(function (x) { return x.id === it.id; });
      var isDrag = drag && drag.id === it.id;
      if (isLocked(it)) return h('li', { key: id, ref: function (el) { if (el) els.current[id] = el; else delete els.current[id]; }, className: 'gds-sortable-item is-locked' },
        p.handle && h('span', { className: 'gds-sort-handle', role: 'img', 'aria-label': t('sortable.locked') }, h(Icon, { name: 'lock' })),
        content(it));
      var handlers = {
        tabIndex: p.disabled ? -1 : 0,
        'aria-roledescription': t('sortable.item'),
        'aria-describedby': auto + 'help',
        'aria-pressed': isDrag && drag.kb ? true : undefined,
        onPointerDown: function (e) { onPointerDown(e, it, idx); },
        onKeyDown: function (e) { onKey(e, it, idx); }
      };
      return h('li', Object.assign({
        key: id,
        ref: function (el) { if (el) els.current[id] = el; else delete els.current[id]; },
        className: cx('gds-sortable-item', isDrag && (drag.kb ? 'is-lifted' : 'is-placeholder'), !p.handle && 'gds-sortable-grab')
      }, p.handle ? {} : handlers),
        p.handle && h('button', Object.assign({ type: 'button', className: 'gds-sort-handle', 'aria-label': t('sortable.reorder', { name: name(it) }) }, handlers), h(Icon, { name: 'grip' })),
        content(it));
    })),
    ghostItem && h('div', {
      className: 'gds-sort-ghost', 'aria-hidden': true,
      style: { left: drag.x - drag.offX, top: drag.y - drag.offY, width: drag.w, height: drag.h }
    }, h('div', { className: 'gds-sortable-item' },
      p.handle && h('span', { className: 'gds-sort-handle' }, h(Icon, { name: 'grip' })),
      content(ghostItem))),
    h('div', { className: 'gds-sr', 'aria-live': 'assertive' }, msg));
}
