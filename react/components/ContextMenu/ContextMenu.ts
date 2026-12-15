import { cx } from '../../../core/lib/utils';
import { useDismiss } from '../../shared/hooks';
import { Menu } from '../../shared/menu';
import type { MenuItem } from '../../shared/menu';
import { h, useRef, useState } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface ContextMenuProps { items: MenuItem[]; label?: string; defaultPosition?: { x: number; y: number }; className?: string; children?: ReactNode }

interface ContextPosition { x: number; y: number; user?: boolean }

function ContextMenu(p: ContextMenuProps): ReactElement {
  const [pos, setPos] = useState<ContextPosition | null>(p.defaultPosition || null);
  const anchor = useRef<HTMLDivElement>(null), area = useRef<HTMLDivElement>(null);
  useDismiss(anchor, !!pos, () => { setPos(null); });
  return h('div', {
    className: cx('gds-context', p.className), ref: area,
    onContextMenu: (e) => {
      e.preventDefault();
      const r = area.current!.getBoundingClientRect();
      setPos({ x: e.clientX - r.left, y: e.clientY - r.top, user: true });
    }
  },
    p.children,
    pos && h('div', { className: 'gds-context-anchor', ref: anchor, style: { left: pos.x, top: pos.y } },
      h(Menu, { items: p.items, autoFocus: !!pos.user, label: p.label, style: { top: 0, left: 0 }, onClose: () => { setPos(null); } })));
}

export { ContextMenu };
