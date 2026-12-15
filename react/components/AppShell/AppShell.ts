import { cx } from '../../../core/lib/utils';
import { Breadcrumb } from '../Breadcrumb/Breadcrumb';
import type { BreadcrumbProps } from '../Breadcrumb/Breadcrumb';
import { IconButton } from '../IconButton/IconButton';
import { Sheet } from '../Sheet/Sheet';
import { Sidebar } from '../Sidebar/Sidebar';
import type { SidebarProps } from '../Sidebar/Sidebar';
import { useT } from '../../shared/i18n';
import { h, useState } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface AppShellProps {
  sections: SidebarProps['sections'];
  header?: ReactNode;
  footer?: ReactNode;
  breadcrumb?: BreadcrumbProps['items'];
  search?: ReactNode;
  actions?: ReactNode;
  label?: string;
  menuTitle?: string;
  height?: number | string;
  className?: string;
  children?: ReactNode;
}

function AppShell(p: AppShellProps): ReactElement {
  const t = useT();
  const [open, setOpen] = useState(false);
  const nav: SidebarProps = { sections: p.sections || [], header: p.header, footer: p.footer, label: p.label };
  return h('div', { className: cx('gds-shell', p.className), style: p.height ? { height: p.height } : undefined },
    h('div', { className: 'gds-shell-side' }, h(Sidebar, nav)),
    h(Sheet, {
      open: open, onOpenChange: setOpen, side: 'left', title: p.menuTitle || t('appShell.menu'),
      children: h('div', { className: 'gds-shell-nav' }, h(Sidebar, nav))
    }),
    h('div', { className: 'gds-shell-main' },
      h('div', { className: 'gds-shell-bar' },
        h(IconButton, { icon: 'menu', variant: 'ghost', className: 'gds-shell-menu', 'aria-label': t('appShell.openMenu'), 'aria-haspopup': 'dialog', onClick: function () { setOpen(true); } }),
        p.breadcrumb && h(Breadcrumb, { items: p.breadcrumb, className: 'gds-shell-crumbs' }),
        h('div', { className: 'gds-shell-search' }, p.search),
        p.actions && h('div', { className: 'gds-shell-actions' }, p.actions)),
      h('main', { className: 'gds-shell-content gds-scroll' }, p.children)));
}

export { AppShell };
