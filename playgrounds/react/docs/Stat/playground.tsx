import { Sparkline, Stat } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { StatProps, StatTrend } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type StatValues = {
  caption: boolean
  delta: boolean
  good: NonNullable<StatProps['good']>
  sparkline: boolean
  tone: NonNullable<StatProps['tone']> | 'unset'
  trend: StatTrend
}

const DELTAS: Record<StatTrend, string> = {
  down: '-3.1%',
  flat: '0.0%',
  up: '+12.4%'
}

const ORDERS = [41, 44, 39, 47, 45, 48, 46, 50, 49, 52]

function getCode(values: StatValues): string {
  const names = values.sparkline ? 'Sparkline, Stat' : 'Stat'
  const hasTone = values.delta && values.tone !== 'unset'
  const hasGood = values.delta && !hasTone && values.trend !== 'flat' && values.good !== 'up'
  const props = [
    values.caption && 'caption="vs. last 30 days"',
    values.delta && `delta="${DELTAS[values.trend]}"`,
    hasGood && `good="${values.good}"`,
    'label="Orders"',
    values.sparkline && 'sparkline={<Sparkline data={ORDERS} label="Orders" />}',
    hasTone && `tone="${values.tone}"`,
    values.delta && values.trend !== 'flat' && `trend="${values.trend}"`,
    'value="1,482"'
  ].filter((prop) => typeof prop === 'string')
  const data = values.sparkline ? `const ORDERS = [${ORDERS.join(', ')}]\n\n` : ''

  return `import { ${names} } from '@thoth-dev/grid-ds'

${data}${formatTag('Stat', props, true)}`
}

function StatPreview(props: { values: StatValues }): ReactElement {
  const {
    caption,
    delta,
    good,
    sparkline,
    tone,
    trend
  } = props.values

  return (
    <div style={{ maxWidth: 240, width: '100%' }}>
      <Stat
        caption={caption ? 'vs. last 30 days' : undefined}
        delta={delta ? DELTAS[trend] : undefined}
        good={good}
        label={'Orders'}
        sparkline={sparkline ? <Sparkline data={ORDERS} label={'Orders'} /> : undefined}
        tone={tone === 'unset' ? undefined : tone}
        trend={trend}
        value={'1,482'}
      />
    </div>
  )
}

export const playground = definePlayground<StatValues>({
  controls: [
    { name: 'delta', type: 'switch' },
    { isDisabled: (values) => !values.delta, name: 'trend', options: ['up', 'down', 'flat'], type: 'segmented' },
    {
      isDisabled: (values) => !values.delta || values.trend === 'flat' || values.tone !== 'unset',
      name: 'good',
      options: ['up', 'down'],
      type: 'segmented'
    },
    {
      isDisabled: (values) => !values.delta,
      name: 'tone',
      options: ['unset', 'neutral', 'info', 'success', 'warning', 'danger'],
      type: 'select'
    },
    { name: 'caption', type: 'switch' },
    { name: 'sparkline', type: 'switch' }
  ],
  initial: {
    caption: true,
    delta: true,
    good: 'up',
    sparkline: false,
    tone: 'unset',
    trend: 'up'
  },
  preview: StatPreview,
  code: getCode
})
