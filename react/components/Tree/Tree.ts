import { treeFlat } from '../../../core/lib/lists';
import { cx, norm } from '../../../core/lib/utils';
import { useControlled } from '../../shared/hooks';
import { Icon } from '../../shared/icon';
import { h, useRef, useState } from '../../shared/react';
import type { IconName } from '../../../core/lib/icons';
import type { RowId } from '../Table/Table';
import type { TreeRow } from '../../../core/lib/lists';
import type { CSSProperties, FocusEvent as ReactFocusEvent, KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, ReactElement, ReactNode } from 'react';

export interface TreeNode {
  id: RowId;
  label: string;
  icon?: IconName;
  disabled?: boolean;
  /** A node with a children array is a folder, even when it is empty. */
  children?: TreeNode[];
}
export interface TreeProps {
  items: TreeNode[];
  label?: string;
  expanded?: RowId[];
  defaultExpanded?: RowId[];
  onExpandedChange?: (expanded: RowId[]) => void;
  selected?: RowId | null;
  defaultSelected?: RowId | null;
  onSelect?: (id: RowId, node: TreeNode) => void;
  folderIcon?: IconName;
  openIcon?: IconName;
  fileIcon?: IconName;
  renderLabel?: (node: TreeNode) => ReactNode;
  className?: string;
}

function Tree(p: TreeProps): ReactElement {
  const es = useControlled<RowId[]>(p.expanded, p.defaultExpanded || []), expanded = es[0], setExpanded = es[1];
  const ss = useControlled<RowId | null>(p.selected, p.defaultSelected != null ? p.defaultSelected : null), selected = ss[0], setSelected = ss[1];
  const fs = useState<RowId | null>(null), fid = fs[0], setFid = fs[1];
  const els = useRef<Record<string, HTMLElement>>({}), ahead = useRef({ text: '', at: 0 });
  const rows = treeFlat<TreeNode>(p.items || [], expanded, 0, null, []);
  const has = function (id: RowId | null) { return id != null && rows.some(function (r) { return r.node.id === id; }); };
  const tabbable = has(fid) ? fid : has(selected) ? selected : rows[0] && rows[0].node.id;
  const folderIcon = p.folderIcon || 'folder', openIcon = p.openIcon || (p.folderIcon ? folderIcon : 'folder_open'), fileIcon = p.fileIcon || 'description';

  function setOpen(id: RowId, want: boolean) {
    if ((expanded.indexOf(id) >= 0) === want) return;
    const next = want ? expanded.concat(id) : expanded.filter(function (x) { return x !== id; });
    setExpanded(next);
    if (p.onExpandedChange) p.onExpandedChange(next);
  }
  function pick(r: TreeRow<TreeNode>) {
    if (r.node.disabled) return;
    setSelected(r.node.id);
    if (p.onSelect) p.onSelect(r.node.id, r.node);
  }
  function activate(r: TreeRow<TreeNode>) {
    pick(r);
    if (r.folder && !r.node.disabled) setOpen(r.node.id, !r.open);
  }
  function focusRow(r: TreeRow<TreeNode> | undefined) {
    if (!r) return;
    setFid(r.node.id);
    if (els.current[r.node.id]) els.current[r.node.id].focus();
  }
  function onKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    const row = e.target instanceof Element ? e.target.closest('[role="treeitem"]') : null;
    if (!row) return;
    const i = +(row.getAttribute('data-i') || 0), r = rows[i], k = e.key;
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
      const next = expanded.slice();
      rows.forEach(function (x) { if (x.folder && x.level === r.level && x.parentId === r.parentId && next.indexOf(x.node.id) < 0) next.push(x.node.id); });
      setExpanded(next);
      if (p.onExpandedChange) p.onExpandedChange(next);
    } else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now(), a = ahead.current;
      a.text = now - a.at > 600 ? k : a.text + k;
      a.at = now;
      const q = norm(a.text), start = a.text.length === 1 ? i + 1 : i;
      let hit: TreeRow<TreeNode> | undefined;
      for (let s = 0; s < rows.length && !hit; s++) {
        const c = rows[(start + s) % rows.length];
        if (norm(c.node.label).indexOf(q) === 0) hit = c;
      }
      focusRow(hit);
    } else return;
    e.preventDefault();
  }

  return h('div', { role: 'tree', 'aria-label': p.label, className: cx('gds-tree', p.className), onKeyDown: onKeyDown },
    rows.map(function (r, i) {
      const n = r.node, sel = n.id === selected;
      return h('div', {
        key: n.id, role: 'treeitem', 'data-i': i, tabIndex: n.id === tabbable ? 0 : -1,
        'aria-level': r.level + 1, 'aria-posinset': r.pos, 'aria-setsize': r.size,
        'aria-expanded': r.folder ? r.open : undefined, 'aria-selected': sel, 'aria-disabled': n.disabled || undefined,
        className: cx('gds-tree-item', sel && 'is-selected'), style: { '--lvl': r.level } as CSSProperties,
        ref: function (el: HTMLDivElement | null) { if (el) els.current[n.id] = el; else delete els.current[n.id]; },
        onFocus: function (e: ReactFocusEvent<HTMLDivElement>) { if (e.target === e.currentTarget) setFid(n.id); },
        onClick: function () { activate(r); }
      },
        r.folder
          ? h('span', {
            className: 'gds-tree-caret',
            onClick: function (e: ReactMouseEvent<HTMLSpanElement>) { e.stopPropagation(); setFid(n.id); if (els.current[n.id]) els.current[n.id].focus(); setOpen(n.id, !r.open); }
          }, h(Icon, { name: r.open ? 'arrow_drop_down' : 'arrow_right', size: 20 }))
          : h('span', { className: 'gds-tree-caret' }),
        h(Icon, { name: n.icon || (r.folder ? (r.open ? openIcon : folderIcon) : fileIcon), className: 'gds-tree-icon' }),
        h('span', { className: 'gds-tree-label' }, p.renderLabel ? p.renderLabel(n) : n.label));
    }));
}

export { Tree };
