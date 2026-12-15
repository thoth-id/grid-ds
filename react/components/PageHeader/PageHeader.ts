import { cx } from '../../../core/lib/utils';
import { Breadcrumb } from '../Breadcrumb/Breadcrumb';
import type { BreadcrumbProps } from '../Breadcrumb/Breadcrumb';
import { Tabs } from '../Tabs/Tabs';
import type { TabsProps } from '../Tabs/Tabs';
import { h } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  breadcrumb?: BreadcrumbProps['items'];
  tabs?: TabsProps;
  className?: string;
}

function PageHeader(p: PageHeaderProps): ReactElement {
  return h('header', { className: cx('gds-pageheader', p.className) },
    p.breadcrumb && h(Breadcrumb, { items: p.breadcrumb, className: 'gds-pageheader-crumbs' }),
    h('div', { className: 'gds-pageheader-row' },
      h('div', { className: 'gds-pageheader-text' },
        h('h1', { className: 'gds-h1' }, p.title),
        p.description && h('p', { className: 'gds-text gds-muted' }, p.description)),
      p.actions && h('div', { className: 'gds-pageheader-actions' }, p.actions)),
    p.tabs && h(Tabs, { ...p.tabs, className: 'gds-pageheader-tabs' }));
}

export { PageHeader };
