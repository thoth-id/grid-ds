// @exports Kanban
  function kanbanView(cols, d) {
    if (!d) return cols.map(function (c) { return c.items; });
    var item = cols[d.fromCol].items[d.fromIdx];
    return cols.map(function (c, ci) {
      var a = c.items.filter(function (x) { return x.id !== d.id; });
      if (ci === d.col) a.splice(d.over, 0, item);
      return a;
    });
  }

  var KANBAN_ZONE = 48;
  function kanbanRamp(depth) { return Math.round(2 + 8 * clamp(depth / KANBAN_ZONE)); }

  function Kanban(p) {
    var t = useT();
    var vs = useControlled(p.columns, p.defaultColumns || []), cols = vs[0], setCols = vs[1];
    var ds = useState(null), drag = ds[0], setDrag = ds[1];
    var ms = useState(''), msg = ms[0], setMsg = ms[1];
    var auto = useId();
    var boardRef = useRef(null), colEls = useRef([]), listEls = useRef([]);
    var els = useRef({}), prev = useRef({}), latest = useRef(null), focusId = useRef(null);
    useHoldGuard(boardRef);
    var name = p.cardLabel || function (it) { return String(it.title || it.label || it.id); };
    var view = kanbanView(cols, drag);

    // FLIP: cards that changed slot start at their old position and slide to the new one.
    React.useLayoutEffect(function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var next = {}, board = boardRef.current, br = board.getBoundingClientRect(), sy = window.scrollY;
      Object.keys(els.current).forEach(function (id) {
        var el = els.current[id];
        var r = el.getBoundingClientRect();
        next[id] = { x: r.left - br.left + board.scrollLeft, y: r.top + sy };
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
      if (focusId.current != null) {
        var f = els.current[String(focusId.current)], t = f && (f.querySelector('.gds-sort-handle') || f);
        focusId.current = null;
        if (t && document.activeElement !== t) t.focus({ preventScroll: true });
      }
    });

    function locate(id, px, py) {
      var col = 0, bd = Infinity;
      colEls.current.forEach(function (el, i) {
        var r = el.getBoundingClientRect();
        var d = px < r.left ? r.left - px : px > r.right ? px - r.right : 0;
        if (d < bd) { bd = d; col = i; }
      });
      var ul = listEls.current[col], y = py - ul.getBoundingClientRect().top, over = 0;
      Array.prototype.forEach.call(ul.children, function (li) {
        if (li.getAttribute('data-id') === String(id)) return;
        if (li.offsetTop + li.offsetHeight / 2 < y) over++;
      });
      return { col: col, over: over };
    }

    function commit(d, item) {
      var from = { column: cols[d.fromCol].id, index: d.fromIdx }, to = { column: cols[d.col].id, index: d.over };
      if (d.fromCol === d.col && d.fromIdx === d.over) { setMsg(t('sortable.dropped', { name: name(item) })); return; }
      var items = kanbanView(cols, d);
      var next = cols.map(function (c, ci) { return Object.assign({}, c, { items: items[ci] }); });
      setCols(next);
      if (p.onChange) p.onChange(next, { itemId: item.id, from: from, to: to });
      setMsg(t('kanban.moved', { name: name(item), column: cols[d.col].title, pos: d.over + 1, n: items[d.col].length }));
    }

    function onPointerDown(e, item, ci, idx) {
      if (e.button !== 0 || p.disabled) return;
      if (!p.handle && e.target.closest('button, a, input, select, textarea, [data-no-drag]')) return;
      var startX = e.clientX, startY = e.clientY, pid = e.pointerId, started = false, raf = 0, last = null;
      var r = els.current[String(item.id)].getBoundingClientRect();
      var hold = dragHold(e, els.current[String(item.id)], !!p.handle);
      function update(x, y) {
        var loc = locate(item.id, x, y);
        var d = { id: item.id, fromCol: ci, fromIdx: idx, col: loc.col, over: loc.over, x: x, y: y, offX: startX - r.left, offY: startY - r.top, w: r.width, h: r.height };
        latest.current = d;
        setDrag(d);
      }
      function tick() {
        raf = 0;
        if (!started || !last) return;
        var board = boardRef.current, br = board.getBoundingClientRect(), moved = false;
        if (last.y < KANBAN_ZONE) { window.scrollBy(0, -kanbanRamp(KANBAN_ZONE - last.y)); moved = true; }
        else if (last.y > window.innerHeight - KANBAN_ZONE) { window.scrollBy(0, kanbanRamp(last.y - window.innerHeight + KANBAN_ZONE)); moved = true; }
        var sl = board.scrollLeft;
        if (last.x < br.left + KANBAN_ZONE) board.scrollLeft -= kanbanRamp(br.left + KANBAN_ZONE - last.x);
        else if (last.x > br.right - KANBAN_ZONE) board.scrollLeft += kanbanRamp(last.x - br.right + KANBAN_ZONE);
        if (board.scrollLeft !== sl) moved = true;
        if (moved) update(last.x, last.y);
        raf = requestAnimationFrame(tick);
      }
      function move(ev) {
        if (ev.pointerId !== pid) return;
        if (!hold.armed) {
          if (hold.slipped(ev)) stop();
          return;
        }
        if (!started) {
          if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) < 5) return;
          started = true;
          // A card that changes column is remounted; capture on the board so touch keeps sending events.
          if (boardRef.current.setPointerCapture) boardRef.current.setPointerCapture(pid);
          document.body.classList.add('gds-dragging');
          setMsg(t('sortable.picked', { name: name(item) }));
        }
        ev.preventDefault();
        last = { x: ev.clientX, y: ev.clientY };
        update(last.x, last.y);
        if (!raf) raf = requestAnimationFrame(tick);
      }
      function stop() {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        hold.end();
        if (raf) cancelAnimationFrame(raf);
      }
      function up(ev) {
        if (ev.pointerId !== pid) return;
        stop();
        document.body.classList.remove('gds-dragging');
        if (!started) return;
        var d = latest.current;
        if (d) commit(ev.type === 'pointercancel' ? Object.assign({}, d, { col: d.fromCol, over: d.fromIdx }) : d, item);
        setDrag(null);
      }
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    }

    function onKey(e, item, ci, idx) {
      var d = drag;
      if (e.key === ' ' || e.key === 'Enter') {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        focusId.current = item.id;
        if (d && d.kb) { commit(d, item); setDrag(null); }
        else {
          setDrag({ id: item.id, fromCol: ci, fromIdx: idx, col: ci, over: idx, kb: true });
          setMsg(t('kanban.pickedKeyboard', { name: name(item), column: cols[ci].title, pos: idx + 1, n: cols[ci].items.length }));
        }
        return;
      }
      if (!d || !d.kb) return;
      if (e.key === 'Escape' || e.key === 'Tab') {
        if (e.key === 'Escape') { e.preventDefault(); focusId.current = item.id; }
        setDrag(null);
        setMsg(t('sortable.cancelled'));
        return;
      }
      var dc = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      var dr = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
      if (!dc && !dr) return;
      e.preventDefault();
      var col = Math.max(0, Math.min(cols.length - 1, d.col + dc));
      var size = view[col].length - (col === d.col ? 1 : 0);
      var over = col === d.col ? d.over + dr : Math.min(d.over, size);
      over = Math.max(0, Math.min(size, over));
      if (col === d.col && over === d.over) return;
      focusId.current = item.id;
      setDrag(Object.assign({}, d, { col: col, over: over }));
      setMsg(t('kanban.position', { name: name(item), column: cols[col].title, pos: over + 1, n: size + 1 }));
    }

    function content(it) {
      return h('div', { className: 'gds-kanban-content' }, p.renderCard ? p.renderCard(it) : name(it));
    }
    var ghostItem = drag && !drag.kb ? cols[drag.fromCol].items[drag.fromIdx] : null;

    return h('div', { className: cx('gds-kanban', p.className) },
      h('p', { id: auto + 'help', className: 'gds-sr' }, t('kanban.help')),
      h('div', { className: 'gds-kanban-board', ref: boardRef },
        cols.map(function (col, ci) {
          var items = view[ci], n = items.length, over = col.limit != null && n > col.limit;
          return h('section', {
            key: col.id, className: 'gds-kanban-col', 'aria-label': col.title,
            ref: function (el) { if (el) colEls.current[ci] = el; }
          },
            h('header', { className: 'gds-kanban-head' },
              h('h3', { className: 'gds-kanban-title' }, col.title),
              over
                ? h(Badge, { tone: 'warning', dot: true }, n + ' / ' + col.limit, h('span', { className: 'gds-sr' }, t('kanban.overLimit')))
                : h('span', { className: 'gds-kanban-count' }, n, col.limit != null && ' / ' + col.limit)),
            h('ul', {
              className: 'gds-kanban-list', 'aria-label': t('kanban.cards', { title: col.title }),
              ref: function (el) { if (el) listEls.current[ci] = el; }
            }, items.map(function (it) {
              var id = String(it.id);
              var idx = col.items.findIndex(function (x) { return x.id === it.id; });
              var isDrag = drag && drag.id === it.id;
              var fromIdx = isDrag ? drag.fromIdx : idx, fromCol = isDrag ? drag.fromCol : ci;
              var handlers = {
                tabIndex: p.disabled ? -1 : 0,
                'aria-roledescription': t('kanban.card'),
                'aria-describedby': auto + 'help',
                'aria-pressed': isDrag && drag.kb ? true : undefined,
                onPointerDown: function (e) { onPointerDown(e, it, fromCol, fromIdx); },
                onKeyDown: function (e) { onKey(e, it, fromCol, fromIdx); }
              };
              return h('li', Object.assign({
                key: id, 'data-id': id,
                ref: function (el) { if (el) els.current[id] = el; else delete els.current[id]; },
                className: cx('gds-kanban-card', isDrag && (drag.kb ? 'is-lifted' : 'is-placeholder'), !p.handle && !p.disabled && 'gds-kanban-grab')
              }, p.handle ? {} : handlers),
                p.handle && h('button', Object.assign({ type: 'button', className: 'gds-sort-handle', 'aria-label': t('kanban.move', { name: name(it) }) }, handlers), h(Icon, { name: 'grip' })),
                content(it));
            })),
            n === 0 && h('div', { className: 'gds-kanban-empty' }, t('kanban.empty')),
            p.footer && h('div', { className: 'gds-kanban-foot' }, p.footer(col)));
        })),
      ghostItem && h('div', {
        className: 'gds-sort-ghost', 'aria-hidden': true,
        style: { left: drag.x - drag.offX, top: drag.y - drag.offY, width: drag.w, height: drag.h }
      }, h('div', { className: 'gds-kanban-card' },
        p.handle && h('span', { className: 'gds-sort-handle' }, h(Icon, { name: 'grip' })),
        content(ghostItem))),
      h('div', { className: 'gds-sr', 'aria-live': 'assertive' }, msg));
  }
