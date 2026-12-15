import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import { BottomSheet } from '../BottomSheet/BottomSheet';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { ButtonHTMLAttributes, ReactElement, ReactNode } from 'react';

export interface ActionSheetAction {
  label: string;
  icon?: IconName;
  tone?: 'default' | 'danger';
  disabled?: boolean;
  onSelect?: () => void;
}
export interface ActionSheetProps {
  title?: string;
  label?: string;
  description?: ReactNode;
  actions: ActionSheetAction[];
  cancelLabel?: string;
  onSelect?: (action: ActionSheetAction) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactElement;
  contained?: boolean;
  className?: string;
}

function ActionSheet(p: ActionSheetProps): ReactElement {
  const t = useT();
  const actions = p.actions || [];
  const first = actions.findIndex(function (a) { return !a.disabled; });
  return h(BottomSheet, {
    open: p.open, defaultOpen: p.defaultOpen, onOpenChange: p.onOpenChange, trigger: p.trigger, contained: p.contained,
    title: p.title, label: p.label, snapPoints: ['auto'], hideClose: true, className: cx('gds-mob-actions', p.className),
    children: function (close: () => void) {
      return [
        p.description && h('p', { key: 'd', className: 'gds-mob-actions-desc' }, p.description),
        h('ul', { key: 'a', className: 'gds-mob-actions-list' }, actions.map(function (a, i) {
          const props: ButtonHTMLAttributes<HTMLButtonElement> & { 'data-autofocus'?: boolean } = {
            type: 'button', disabled: a.disabled, 'data-autofocus': i === first ? true : undefined,
            className: cx('gds-mob-action', a.tone === 'danger' && 'is-danger'),
            onClick: function () { close(); if (a.onSelect) a.onSelect(); else if (p.onSelect) p.onSelect(a); }
          };
          return h('li', { key: i }, h('button', props, a.icon && h(Icon, { name: a.icon, size: 20 }), a.label));
        })),
        h('button', { key: 'c', type: 'button', className: 'gds-mob-action gds-mob-cancel', onClick: close }, p.cancelLabel || t('mobile.action.cancel', 'Cancel'))
      ];
    }
  });
}

export { ActionSheet };
