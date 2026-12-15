import { cx } from '../../../core/lib/utils';
import type { IconName } from '../../../core/lib/icons';
import { Badge } from '../Badge/Badge';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
import type { Tone } from '../../shared/types';
import type { ReactElement, ReactNode } from 'react';

export interface StatProps {
  label: ReactNode;
  value: ReactNode;
  delta?: ReactNode;
  trend?: 'up' | 'down' | 'flat';
  good?: 'up' | 'down';
  tone?: Tone;
  caption?: ReactNode;
  sparkline?: ReactNode;
  className?: string;
}

const STAT_ICON: Record<'up' | 'down' | 'flat', IconName> = { up: 'arrow_upward', down: 'arrow_downward', flat: 'remove' };

function Stat(p: StatProps): ReactElement {
  const t = useT();
  const trend = p.trend || 'flat', good = p.good || 'up';
  const tone = p.tone || (trend === 'flat' ? 'neutral' : trend === good ? 'success' : 'danger');
  const dir = trend === 'up' ? t('extras.stat.up', 'Up') : trend === 'down' ? t('extras.stat.down', 'Down') : t('extras.stat.flat', 'No change');
  return h('div', { className: cx('gds-card gds-stat', p.className) },
    h('p', { className: 'gds-stat-label' }, p.label),
    h('div', { className: 'gds-stat-value' }, p.value),
    (p.delta || p.caption) && h('div', { className: 'gds-stat-meta' },
      p.delta && h(Badge, { tone: tone }, h(Icon, { name: STAT_ICON[trend], size: 12 }), h('span', { className: 'gds-sr' }, dir + ' '), p.delta),
      p.caption && h('span', { className: 'gds-stat-caption' }, p.caption)),
    p.sparkline && h('div', { className: 'gds-stat-spark' }, p.sparkline));
}

export { Stat };
