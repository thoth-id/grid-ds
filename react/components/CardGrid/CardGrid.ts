import { cx } from '../../../core/lib/utils';
import { h } from '../../shared/react';
import type { CSSProperties, ReactElement, ReactNode } from 'react';

export interface CardGridProps { minWidth?: number; className?: string; children?: ReactNode }

function CardGrid(p: CardGridProps): ReactElement {
  const style: (CSSProperties & { '--gds-min': string }) | undefined = p.minWidth ? { '--gds-min': p.minWidth + 'px' } : undefined;
  return h('div', { className: cx('gds-cardgrid', p.className), style: style }, p.children);
}

export { CardGrid };
