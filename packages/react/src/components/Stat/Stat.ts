import { cx } from '../../../../core/src/utils'
import type { IconName } from '../../../../core/src/icons'
import { Badge } from '../Badge/Badge'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { Tone } from '../../shared/types'
import type { ReactElement, ReactNode } from 'react'

export type StatTrend =
  | 'down'
  | 'flat'
  | 'up'

export interface StatProps {
  caption?: ReactNode
  className?: string
  delta?: ReactNode
  good?: 'down' | 'up'
  label: ReactNode
  sparkline?: ReactNode
  tone?: Tone
  trend?: StatTrend
  value: ReactNode
}

const STAT_ICON: Record<StatTrend, IconName> = {
  down: 'arrow_downward',
  flat: 'remove',
  up: 'arrow_upward'
}

function getStatTone(trend: StatTrend, good: 'down' | 'up'): Tone {
  if (trend === 'flat') {
    return 'neutral'
  }

  if (trend === good) {
    return 'success'
  }

  return 'danger'
}

function Stat(props: StatProps): ReactElement {
  const {
    caption,
    className,
    delta,
    good: goodProp,
    label,
    sparkline,
    tone,
    trend: trendProp,
    value
  } = props
  const good = goodProp || 'up'
  const trend = trendProp || 'flat'
  const t = useT()
  const statTone = tone || getStatTone(trend, good)
  const direction = {
    down: t('extras.stat.down', 'Down'),
    flat: t('extras.stat.flat', 'No change'),
    up: t('extras.stat.up', 'Up')
  }[trend]

  return h('div', { className: cx('gds-card gds-stat', className) },
    h('p', { className: 'gds-stat-label' }, label),
    h('div', { className: 'gds-stat-value' }, value),
    (delta || caption) && h('div', { className: 'gds-stat-meta' },
      delta && h(Badge, { tone: statTone },
        h(Icon, {
          name: STAT_ICON[trend],
          size: 12
        }),
        h('span', { className: 'gds-sr' }, direction + ' '),
        delta
      ),
      caption && h('span', { className: 'gds-stat-caption' }, caption)
    ),
    sparkline && h('div', { className: 'gds-stat-spark' }, sparkline)
  )
}

export { Stat }
