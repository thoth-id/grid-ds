import { BarChart } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { BarChartProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type BarChartValues = {
  compare: boolean
  goal: boolean
  height: '200' | '240' | '320'
  orientation: NonNullable<BarChartProps['orientation']>
}

const CATEGORIES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']

const SERIES = [
  { data: [184, 212, 198, 241, 269, 253], name: '2026' },
  { data: [150, 171, 180, 196, 224, 219], name: '2025' }
]

const GOAL = [{ label: 'Goal', value: 250 }]

function formatSeries(series: { data: number[], name: string }): string {
  return `  { data: [${series.data.join(', ')}], name: '${series.name}' }`
}

function getCode(values: BarChartValues): string {
  const props = [
    'categories={CATEGORIES}',
    !values.compare && 'data={DATA}',
    values.height !== '240' && `height={${values.height}}`,
    'label="Orders per month"',
    !values.compare && 'name="Orders"',
    values.orientation !== 'vertical' && `orientation="${values.orientation}"`,
    values.compare && 'series={SERIES}',
    values.goal && "thresholds={[{ label: 'Goal', value: 250 }]}"
  ].filter((prop) => typeof prop === 'string')
  const data = values.compare
    ? `const SERIES = [\n${SERIES.map(formatSeries).join(',\n')}\n]`
    : `const DATA = [${SERIES[0].data.join(', ')}]`

  return `import { BarChart } from '@thoth-dev/grid-ds'

const CATEGORIES = [${CATEGORIES.map((category) => `'${category}'`).join(', ')}]
${data}

${formatTag('BarChart', props, true)}`
}

function BarChartPreview(props: { values: BarChartValues }): ReactElement {
  const {
    compare,
    goal,
    height,
    orientation
  } = props.values

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <BarChart
        categories={CATEGORIES}
        data={compare ? undefined : SERIES[0].data}
        height={Number(height)}
        label={'Orders per month'}
        name={compare ? undefined : 'Orders'}
        orientation={orientation}
        series={compare ? SERIES : undefined}
        thresholds={goal ? GOAL : undefined}
      />
    </div>
  )
}

export const playground = definePlayground<BarChartValues>({
  controls: [
    { name: 'orientation', options: ['vertical', 'horizontal'], type: 'segmented' },
    { name: 'height', options: ['200', '240', '320'], type: 'segmented' },
    { name: 'compare', type: 'switch' },
    { name: 'goal', type: 'switch' }
  ],
  initial: {
    compare: false,
    goal: false,
    height: '240',
    orientation: 'vertical'
  },
  isSingleTheme: true,
  preview: BarChartPreview,
  code: getCode
})
