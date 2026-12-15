import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import { IconButton } from '../IconButton/IconButton';
import { useT } from '../../shared/i18n';
import { React, h, useEffect, useRef, useState } from '../../shared/react';
import type { ReactElement, RefObject } from 'react';

export interface AppBarAction {
  icon: IconName;
  label: string;
  onClick?: () => void;
}
export interface AppBarProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  actions?: AppBarAction[];
  large?: boolean;
  scrollRef?: RefObject<HTMLElement>;
  className?: string;
}

function AppBar(p: AppBarProps): ReactElement {
  const t = useT();
  const bar = useRef<HTMLElement>(null), large = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const actions = (p.actions || []).slice(0, 2);
  const isLarge = !!p.large;
  useEffect(function () {
    if (!isLarge) { setCollapsed(false); return; }
    const target: EventTarget = (p.scrollRef && p.scrollRef.current) || window;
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

export { AppBar };
