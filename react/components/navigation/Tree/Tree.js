// @exports Tree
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
