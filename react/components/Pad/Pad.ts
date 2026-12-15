import type { IconName } from '../../../core/lib/icons';
import { controlsMove, controlsRove } from '../../../core/lib/keyboard';
import { cx, omit } from '../../../core/lib/utils';
import { Progress } from '../Progress/Progress';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h, useEffect, useId, useRef } from '../../shared/react';
import type { ButtonHTMLAttributes, CSSProperties, MouseEvent, ReactElement, ReactNode } from 'react';

export interface PadProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onSelect' | 'children'> {
  label: ReactNode;
  shortcut?: string;
  meta?: ReactNode;
  icon?: IconName;
  active?: boolean;
  progress?: number;
  selected?: boolean;
  disabled?: boolean;
  onTrigger?: () => void;
  onSelect?: () => void;
}

export interface PadGridProps {
  label: string;
  minWidth?: number;
  className?: string;
  children?: ReactNode;
}

function Pad(p: PadProps): ReactElement {
  const t = useT(), auto = useId();
  const hasState = p.active !== undefined;
  const rest = omit(p, ['label', 'shortcut', 'meta', 'icon', 'active', 'progress', 'selected', 'onTrigger', 'onSelect', 'className', 'disabled']);
  function onClick(e: MouseEvent<HTMLButtonElement>) {
    if (p.disabled) return;
    if (e.shiftKey && p.onSelect) p.onSelect();
    else if (p.onTrigger) p.onTrigger();
  }
  return h('div', { className: cx('gds-pad-cell', p.className) },
    h('button', {
      type: 'button', ...rest,
      className: cx('gds-pad', p.selected && 'is-selected', p.active && 'is-active'),
      disabled: p.disabled,
      'aria-pressed': hasState ? !!p.active : undefined,
      'aria-current': p.selected ? 'true' : undefined,
      'aria-keyshortcuts': p.shortcut || undefined,
      'aria-describedby': p.onSelect ? auto : undefined,
      onClick: onClick,
      onKeyDown: (e) => {
        if (e.key === 'Enter' && e.shiftKey && p.onSelect) { e.preventDefault(); p.onSelect(); }
      },
      onContextMenu: (e) => {
        if (!p.onSelect) return;
        e.preventDefault();
        if (!p.disabled) p.onSelect();
      }
    },
      h('span', { className: 'gds-pad-top' },
        p.icon ? h(Icon, { name: p.icon }) : h('span'),
        p.shortcut && h('kbd', { className: 'gds-kbd' }, p.shortcut)),
      h('span', { className: 'gds-pad-text' },
        h('span', { className: 'gds-pad-label' }, p.label),
        p.meta && h('span', { className: 'gds-pad-meta' }, p.meta))),
    p.onSelect && h('span', { id: auto, className: 'gds-sr' }, t('pad.help')),
    p.active && h(Progress, { className: 'gds-pad-bar', value: p.progress == null ? 0 : Math.max(0, Math.min(100, p.progress)), label: t('pad.progress', { name: String(p.label) }) }));
}

function PadGrid(p: PadGridProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const SEL = '.gds-pad';
  useEffect(() => { if (ref.current) controlsRove(ref.current, SEL, document.activeElement); });
  const style: CSSProperties & Record<`--${string}`, string | number> = { '--gds-min': (p.minWidth || 190) + 'px' };
  return h('div', {
    ref: ref, role: 'group', 'aria-label': p.label, className: cx('gds-padgrid', p.className),
    style: style,
    onFocus: (e) => { if (ref.current && e.target instanceof Element && e.target.matches(SEL)) controlsRove(ref.current, SEL, e.target); },
    onKeyDown: (e) => { if (ref.current && e.target instanceof Element && e.target.matches(SEL)) controlsMove(ref.current, SEL, e, true); }
  }, p.children);
}

export { Pad, PadGrid };
