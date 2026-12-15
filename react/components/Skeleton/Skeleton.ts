import { cx } from '../../../core/lib/utils';
import { h } from '../../shared/react';
import type { ReactElement } from 'react';

export interface SkeletonProps { width?: number | string; height?: number | string; className?: string }

function Skeleton(p: SkeletonProps): ReactElement {
  return h('span', { className: cx('gds-skeleton', p.className), style: { width: p.width, height: p.height }, 'aria-hidden': true });
}

export { Skeleton };
