// @exports Resizable, ResizablePanel, Tree, Menubar, NavigationMenu, Toolbar
  function ResizablePanel(p) {
    return h(React.Fragment, null, p.children);
  }

  function resizableInit(panels, given) {
    var free = 0, fixed = 0;
    var sizes = panels.map(function (c, i) {
      var v = given && given[i] != null ? given[i] : c.props.defaultSize;
      if (v == null) free++; else fixed += v;
      return v == null ? null : v;
    });
    var each = free ? Math.max(0, 100 - fixed) / free : 0;
    sizes = sizes.map(function (v) { return v == null ? each : v; });
    var sum = sizes.reduce(function (a, b) { return a + b; }, 0) || 1;
    return sizes.map(function (v) { return v * 100 / sum; });
  }

  function resizableRange(base, lims, i) {
    var sum = base[i] + base[i + 1];
    var lo = Math.max(lims[i].min, sum - lims[i + 1].max), hi = Math.min(lims[i].max, sum - lims[i + 1].min);
    return hi < lo ? { lo: base[i], hi: base[i] } : { lo: lo, hi: hi };
  }

  function resizableSplit(base, lims, i, want) {
    var r = resizableRange(base, lims, i), sum = base[i] + base[i + 1];
    var a = Math.max(r.lo, Math.min(r.hi, want)), next = base.slice();
    next[i] = a;
    next[i + 1] = sum - a;
    return next;
  }

  function Resizable(p) {
    var t = useT();
    var panels = React.Children.toArray(p.children).filter(React.isValidElement);
    var vertical = p.direction === 'vertical', auto = useId();
    var vs = useControlled(p.sizes, null), setSizes = vs[1];
    var sizes = vs[0] && vs[0].length === panels.length ? vs[0] : resizableInit(panels, p.defaultSizes);
    var ds = useState(-1), dragging = ds[0], setDragging = ds[1];
    var root = useRef(null), drag = useRef(null);
    var step = p.step || 5;
    var lims = panels.map(function (c) {
      return { min: c.props.minSize == null ? 10 : c.props.minSize, max: c.props.maxSize == null ? 100 : c.props.maxSize };
    });

    function commit(next) {
      setSizes(next);
      if (p.onLayout) p.onLayout(next.map(function (v) { return Math.round(v * 100) / 100; }));
    }
    function onDown(i, e) {
      if (e.button !== 0) return;
      var r = root.current.getBoundingClientRect();
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* synthetic or finished pointer */ }
      e.currentTarget.focus();
      drag.current = {
        i: i, base: sizes.slice(), from: vertical ? e.clientY : e.clientX,
        avail: Math.max(1, (vertical ? r.height : r.width) - 2 - (panels.length - 1))
      };
      setDragging(i);
    }
    function onMove(e) {
      var d = drag.current;
      if (!d) return;
      var delta = ((vertical ? e.clientY : e.clientX) - d.from) / d.avail * 100;
      commit(resizableSplit(d.base, lims, d.i, d.base[d.i] + delta));
    }
    function onUp(e) {
      if (!drag.current) return;
      drag.current = null;
      setDragging(-1);
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) { /* already released */ }
    }
    function onKey(i, e) {
      var dec = vertical ? 'ArrowUp' : 'ArrowLeft', inc = vertical ? 'ArrowDown' : 'ArrowRight';
      var r = resizableRange(sizes, lims, i), want;
      if (e.key === dec) want = sizes[i] - step;
      else if (e.key === inc) want = sizes[i] + step;
      else if (e.key === 'Home') want = r.lo;
      else if (e.key === 'End') want = r.hi;
      else return;
      e.preventDefault();
      commit(resizableSplit(sizes, lims, i, want));
    }

    var kids = [];
    panels.forEach(function (c, i) {
      if (i) {
        var j = i - 1, r = resizableRange(sizes, lims, j);
        kids.push(h('div', {
          key: 'h' + j, role: 'separator', tabIndex: 0,
          'aria-orientation': vertical ? 'horizontal' : 'vertical',
          'aria-label': panels[j].props.label ? t('resizable.resize', { name: panels[j].props.label }) : t('resizable.resizePanels'),
          'aria-controls': auto + 'p' + j,
          'aria-valuenow': Math.round(sizes[j]), 'aria-valuemin': Math.round(r.lo), 'aria-valuemax': Math.round(r.hi),
          className: cx('gds-resize-handle', dragging === j && 'is-drag'),
          onPointerDown: function (e) { onDown(j, e); }, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp, onLostPointerCapture: onUp,
          onKeyDown: function (e) { onKey(j, e); }
        }));
      }
      kids.push(h('div', {
        key: 'p' + i, id: auto + 'p' + i, className: cx('gds-resize-panel', c.props.className),
        style: { flex: sizes[i] + ' 1 0px' }
      }, c.props.children));
    });

    return h('div', {
      ref: root, className: cx('gds-resize', vertical ? 'gds-resize--v' : 'gds-resize--h', dragging >= 0 && 'is-drag', p.className), style: p.style
    }, kids);
  }

  function treeFlat(nodes, open, level, parentId, out) {
    nodes.forEach(function (n, i) {
      var folder = Array.isArray(n.children), on = folder && open.indexOf(n.id) >= 0;
      out.push({ node: n, level: level, parentId: parentId, pos: i + 1, size: nodes.length, folder: folder, open: on });
      if (on) treeFlat(n.children, open, level + 1, n.id, out);
    });
    return out;
  }

  function Tree(p) {
    var es = useControlled(p.expanded, p.defaultExpanded || []), expanded = es[0], setExpanded = es[1];
    var ss = useControlled(p.selected, p.defaultSelected != null ? p.defaultSelected : null), selected = ss[0], setSelected = ss[1];
    var fs = useState(null), fid = fs[0], setFid = fs[1];
    var els = useRef({}), ahead = useRef({ text: '', at: 0 });
    var rows = treeFlat(p.items || [], expanded, 0, null, []);
    var has = function (id) { return id != null && rows.some(function (r) { return r.node.id === id; }); };
    var tabbable = has(fid) ? fid : has(selected) ? selected : rows[0] && rows[0].node.id;
    var folderIcon = p.folderIcon || 'folder', openIcon = p.openIcon || (p.folderIcon ? folderIcon : 'folder_open'), fileIcon = p.fileIcon || 'description';

    function setOpen(id, want) {
      if ((expanded.indexOf(id) >= 0) === want) return;
      var next = want ? expanded.concat(id) : expanded.filter(function (x) { return x !== id; });
      setExpanded(next);
      if (p.onExpandedChange) p.onExpandedChange(next);
    }
    function pick(r) {
      if (r.node.disabled) return;
      setSelected(r.node.id);
      if (p.onSelect) p.onSelect(r.node.id, r.node);
    }
    function activate(r) {
      pick(r);
      if (r.folder && !r.node.disabled) setOpen(r.node.id, !r.open);
    }
    function focusRow(r) {
      if (!r) return;
      setFid(r.node.id);
      if (els.current[r.node.id]) els.current[r.node.id].focus();
    }
    function onKeyDown(e) {
      var row = e.target.closest && e.target.closest('[role="treeitem"]');
      if (!row) return;
      var i = +row.getAttribute('data-i'), r = rows[i], k = e.key;
      if (!r) return;
      if (k === 'ArrowDown') focusRow(rows[Math.min(rows.length - 1, i + 1)]);
      else if (k === 'ArrowUp') focusRow(rows[Math.max(0, i - 1)]);
      else if (k === 'Home') focusRow(rows[0]);
      else if (k === 'End') focusRow(rows[rows.length - 1]);
      else if (k === 'ArrowRight') {
        if (!r.folder) return;
        if (!r.open) setOpen(r.node.id, true);
        else if (rows[i + 1] && rows[i + 1].parentId === r.node.id) focusRow(rows[i + 1]);
      } else if (k === 'ArrowLeft') {
        if (r.folder && r.open) setOpen(r.node.id, false);
        else if (r.level > 0) focusRow(rows.filter(function (x) { return x.node.id === r.parentId; })[0]);
      } else if (k === 'Enter' || k === ' ') activate(r);
      else if (k === '*') {
        var next = expanded.slice();
        rows.forEach(function (x) { if (x.folder && x.level === r.level && x.parentId === r.parentId && next.indexOf(x.node.id) < 0) next.push(x.node.id); });
        setExpanded(next);
        if (p.onExpandedChange) p.onExpandedChange(next);
      } else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var now = Date.now(), a = ahead.current;
        a.text = now - a.at > 600 ? k : a.text + k;
        a.at = now;
        var q = norm(a.text), start = a.text.length === 1 ? i + 1 : i, hit = null;
        for (var s = 0; s < rows.length && !hit; s++) {
          var c = rows[(start + s) % rows.length];
          if (norm(c.node.label).indexOf(q) === 0) hit = c;
        }
        focusRow(hit);
      } else return;
      e.preventDefault();
    }

    return h('div', { role: 'tree', 'aria-label': p.label, className: cx('gds-tree', p.className), onKeyDown: onKeyDown },
      rows.map(function (r, i) {
        var n = r.node, sel = n.id === selected;
        return h('div', {
          key: n.id, role: 'treeitem', 'data-i': i, tabIndex: n.id === tabbable ? 0 : -1,
          'aria-level': r.level + 1, 'aria-posinset': r.pos, 'aria-setsize': r.size,
          'aria-expanded': r.folder ? r.open : undefined, 'aria-selected': sel, 'aria-disabled': n.disabled || undefined,
          className: cx('gds-tree-item', sel && 'is-selected'), style: { '--lvl': r.level },
          ref: function (el) { if (el) els.current[n.id] = el; else delete els.current[n.id]; },
          onFocus: function (e) { if (e.target === e.currentTarget) setFid(n.id); },
          onClick: function () { activate(r); }
        },
          r.folder
            ? h('span', {
              className: 'gds-tree-caret',
              onClick: function (e) { e.stopPropagation(); setFid(n.id); if (els.current[n.id]) els.current[n.id].focus(); setOpen(n.id, !r.open); }
            }, h(Icon, { name: r.open ? 'arrow_drop_down' : 'arrow_right', size: 20 }))
            : h('span', { className: 'gds-tree-caret' }),
          h(Icon, { name: n.icon || (r.folder ? (r.open ? openIcon : folderIcon) : fileIcon), className: 'gds-tree-icon' }),
          h('span', { className: 'gds-tree-label' }, p.renderLabel ? p.renderLabel(n) : n.label));
      }));
  }

  function Menubar(p) {
    var menus = p.menus || [];
    var os = useState(p.defaultOpen != null ? p.defaultOpen : -1), open = os[0], setOpen = os[1];
    var cs = useState(0), cur = cs[0], setCur = cs[1];
    var root = useRef(null), btns = useRef([]), viaKey = useRef(false);
    useDismiss(root, open >= 0, function () { setOpen(-1); });

    function show(i, kb) { viaKey.current = !!kb; setCur(i); setOpen(i); }
    function onBlur(e) {
      if (open >= 0 && e.relatedTarget && !root.current.contains(e.relatedTarget)) setOpen(-1);
    }
    function onKeyDown(e) {
      var k = e.key;
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(k) < 0) return;
      var inMenu = !!(e.target.closest && e.target.closest('[role="menu"]'));
      if (inMenu && (k === 'Home' || k === 'End')) return;
      var i = inMenu ? open : btns.current.indexOf(e.target), n = menus.length;
      if (i < 0) return;
      var to = k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowLeft' ? (i - 1 + n) % n : k === 'Home' ? 0 : n - 1;
      e.preventDefault();
      if (open >= 0) show(to, true);
      else { setCur(to); btns.current[to].focus(); }
    }

    return h('div', { role: 'menubar', 'aria-label': p.label, className: cx('gds-menubar', p.className), ref: root, onKeyDown: onKeyDown, onBlur: onBlur },
      menus.map(function (m, i) {
        return h('div', { key: i, className: 'gds-pop-wrap gds-menubar-menu' },
          h('button', {
            type: 'button', role: 'menuitem', 'aria-haspopup': 'menu', 'aria-expanded': open === i,
            tabIndex: cur === i ? 0 : -1, className: 'gds-menubar-trigger',
            ref: function (el) { btns.current[i] = el; },
            onFocus: function () { setCur(i); },
            onClick: function () { if (open === i) setOpen(-1); else show(i, false); },
            onPointerEnter: function (e) { if (open >= 0 && open !== i && e.pointerType === 'mouse') show(i, false); },
            onKeyDown: function (e) {
              if (['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) < 0) return;
              e.preventDefault();
              if (open !== i) { show(i, true); return; }
              var list = e.currentTarget.parentNode.querySelectorAll('[role="menu"] [role="menuitem"]:not([aria-disabled="true"])');
              var t = list[e.key === 'ArrowUp' ? list.length - 1 : 0];
              if (t) t.focus();
            }
          }, m.label),
          open === i && h(Menu, {
            items: m.items, label: m.label, autoFocus: viaKey.current, className: 'gds-menubar-pop',
            onClose: function (refocus) { setOpen(-1); if (refocus && btns.current[i]) btns.current[i].focus(); }
          }));
      }));
  }

  function NavigationMenu(p) {
    var t = useT();
    var items = p.items || [];
    var auto = useId();
    var os = useState(p.defaultOpen != null ? p.defaultOpen : -1), open = os[0], setOpen = os[1];
    var root = useRef(null), timer = useRef(0), pinned = useRef(false), wantFocus = useRef(false);

    function stop() { clearTimeout(timer.current); }
    function close() { stop(); pinned.current = false; setOpen(-1); }
    function later(v, ms) {
      stop();
      timer.current = setTimeout(function () { if (v < 0) pinned.current = false; wantFocus.current = false; setOpen(v); }, ms);
    }
    useDismiss(root, open >= 0, close);
    useEffect(function () { return stop; }, []);
    function focusPanel() {
      var a = root.current.querySelector('.gds-navmenu-panel a');
      if (a) a.focus();
    }
    useEffect(function () {
      if (!wantFocus.current) return;
      wantFocus.current = false;
      focusPanel();
    }, [open]);

    function tops() { return Array.prototype.slice.call(root.current.querySelectorAll('[data-top]')); }
    function onKeyDown(e) {
      var k = e.key, t = e.target;
      if (k === 'Escape' && open >= 0) {
        e.preventDefault();
        var back = root.current.querySelector('[data-top="' + open + '"]');
        close();
        if (back) back.focus();
        return;
      }
      var panel = t.closest && t.closest('.gds-navmenu-panel');
      if (panel) {
        var links = Array.prototype.slice.call(panel.querySelectorAll('a')), i = links.indexOf(t), to = null;
        if (k === 'ArrowDown' || k === 'ArrowRight') to = links[(i + 1) % links.length];
        else if (k === 'ArrowUp' || k === 'ArrowLeft') to = links[(i - 1 + links.length) % links.length];
        else if (k === 'Home') to = links[0];
        else if (k === 'End') to = links[links.length - 1];
        if (to) { e.preventDefault(); to.focus(); }
        return;
      }
      var all = tops(), at = all.indexOf(t), n = all.length;
      if (at < 0) return;
      var next = k === 'ArrowRight' ? (at + 1) % n : k === 'ArrowLeft' ? (at - 1 + n) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
      if (next >= 0) {
        e.preventDefault();
        all[next].focus();
        if (open >= 0) { var ni = +all[next].getAttribute('data-top'); if (items[ni].links) setOpen(ni); else close(); }
      } else if (k === 'ArrowDown' && items[+t.getAttribute('data-top')].links) {
        e.preventDefault();
        pinned.current = true;
        var ti = +t.getAttribute('data-top');
        if (open === ti) focusPanel();
        else { wantFocus.current = true; setOpen(ti); }
      }
    }
    function onBlur(e) {
      if (open >= 0 && e.relatedTarget && !root.current.contains(e.relatedTarget)) close();
    }

    return h('nav', { 'aria-label': p.label || t('navigationMenu.label'), className: cx('gds-navmenu', p.className), ref: root, onKeyDown: onKeyDown, onBlur: onBlur },
      h('ul', { className: 'gds-navmenu-list' }, items.map(function (it, i) {
        var links = it.links, on = open === i, pid = auto + 'p' + i;
        var cols = links && (it.columns || (links.length > 3 ? 2 : 1));
        return h('li', {
          key: i, className: 'gds-navmenu-item',
          onPointerEnter: function (e) {
            if (e.pointerType !== 'mouse') return;
            if (links) { if (open >= 0 && !on) { stop(); wantFocus.current = false; setOpen(i); } else if (!on) later(i, 100); else stop(); }
            else if (open >= 0 && !pinned.current) later(-1, 150);
          },
          onPointerLeave: function (e) { if (e.pointerType === 'mouse' && links && !pinned.current) later(-1, 150); }
        },
          links
            ? h('button', {
              type: 'button', 'data-top': i, className: 'gds-navmenu-top', 'aria-expanded': on, 'aria-controls': on ? pid : undefined,
              onClick: function (e) {
                stop();
                if (on && pinned.current) { close(); return; }
                pinned.current = true;
                if (e.detail === 0 && on) { focusPanel(); return; }
                wantFocus.current = e.detail === 0;
                setOpen(i);
              }
            }, it.label, h(Icon, { name: 'caret' }))
            : h('a', { href: it.href, 'data-top': i, className: 'gds-navmenu-top', 'aria-current': it.active ? 'page' : undefined, onClick: it.onClick }, it.label),
          on && links && h('div', { id: pid, className: cx('gds-pop gds-navmenu-panel', it.align === 'end' && 'is-end'), 'data-cols': cols, style: { '--cols': cols } },
            h('ul', { className: 'gds-navmenu-links' }, links.map(function (l, j) {
              return h('li', { key: j },
                h('a', { href: l.href, className: 'gds-navmenu-link', 'aria-current': l.active ? 'page' : undefined, onClick: l.onClick },
                  l.icon && h(Icon, { name: l.icon }),
                  h('span', { className: 'gds-navmenu-link-text' },
                    h('span', { className: 'gds-navmenu-link-title' }, l.label),
                    l.description && h('span', { className: 'gds-navmenu-link-desc' }, l.description))));
            }))));
      })));
  }

  function Toolbar(p) {
    var ref = useRef(null), cur = useRef(0);
    var vertical = p.orientation === 'vertical';
    function controls() {
      return Array.prototype.slice.call(ref.current.querySelectorAll('button:not(:disabled):not([role="menuitem"]), a[href], [role="button"]:not([aria-disabled="true"])'));
    }
    function apply() {
      var list = controls();
      if (cur.current > list.length - 1) cur.current = Math.max(0, list.length - 1);
      list.forEach(function (el, i) {
        el.setAttribute('data-v', i);
        el.tabIndex = i === cur.current ? 0 : -1;
      });
    }
    useEffect(apply);

    function onKeyDown(e) {
      if (e.defaultPrevented || e.target.closest('[role="menu"], input, textarea, select, [contenteditable]')) return;
      var prev = vertical ? 'ArrowUp' : 'ArrowLeft', next = vertical ? 'ArrowDown' : 'ArrowRight';
      if ([prev, next, 'Home', 'End'].indexOf(e.key) < 0) return;
      var items = controls().map(function (el, i) { return { value: i }; });
      useRoving(items, cur.current, function (v) { cur.current = v; apply(); })(e);
    }
    function onFocus(e) {
      var i = controls().indexOf(e.target);
      if (i >= 0 && i !== cur.current) { cur.current = i; apply(); }
    }

    var kids = React.Children.map(p.children, function (c) {
      return c && c.type === Separator && !c.props.orientation
        ? React.cloneElement(c, { orientation: vertical ? 'horizontal' : 'vertical' })
        : c;
    });
    return h('div', {
      role: 'toolbar', 'aria-label': p.label, 'aria-orientation': vertical ? 'vertical' : 'horizontal',
      className: cx('gds-toolbar', vertical && 'gds-toolbar--v', p.className), ref: ref, onKeyDown: onKeyDown, onFocus: onFocus
    }, kids);
  }
