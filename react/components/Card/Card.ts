import { cx } from '../../../core/lib/utils';
import { h } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface CardProps { title?: ReactNode; /** Heading level of the title, 2 to 6. Defaults to 3. */ headingLevel?: 2 | 3 | 4 | 5 | 6; description?: ReactNode; actions?: ReactNode; footer?: ReactNode; className?: string; children?: ReactNode }

function Card(p: CardProps): ReactElement {
  return h('section', { className: cx('gds-card', p.className) },
    (p.title || p.actions) && h('header', { className: 'gds-card-head' },
      h('div', null,
        p.title && h('h' + (p.headingLevel || 3), { className: 'gds-card-title' }, p.title),
        p.description && h('p', { className: 'gds-card-desc' }, p.description)),
      p.actions),
    h('div', { className: 'gds-card-body' }, p.children),
    p.footer && h('footer', { className: 'gds-card-foot' }, p.footer));
}

export { Card };
