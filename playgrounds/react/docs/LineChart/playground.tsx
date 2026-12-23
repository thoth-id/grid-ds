import { LineChart } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { LineSeries } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type LineChartValues = {
  height: '200' | '240' | '320'
  series: '1' | '2' | '3'
  threshold: boolean
}

const DATA = [
  { name: 'This month', values: [212, 198, 240, 231, 260, 255, 281, 302] },
  { name: 'Previous period', values: [180, 176, 201, 194, 215, 209, 226, 244] },
  { name: 'Baseline', values: [150, 160, 155, 170, 168, 175, 180, 185] }
]

const SERIES: LineSeries[] = DATA.map((item) => ({
  data: item.values.map((y, index) => ({ x: `2026-11-0${index + 1}`, y })),
  name: item.name
}))

const THRESHOLDS = [{ label: 'Goal', tone: 'success' as const, value: 280 }]

function getCode(values: LineChartValues): string {
  const shown = DATA.slice(0, Number(values.series))
  const props = [
    values.height !== '240' && `height={${values.height}}`,
    'label="Orders per day"',
    'series={SERIES}',
    values.threshold && "thresholds={[{ label: 'Goal', tone: 'success', value: 280 }]}"
  ].filter((prop) => typeof prop === 'string')
  const series = shown
    .map((item) => `  {\n    name: '${item.name}',\n    data: toPoints([${item.values.join(', ')}])\n  }`)
    .join(',\n')

  return `import { LineChart } from '@thoth-dev/grid-ds'

function toPoints(values: number[]) {
  return values.map((y, index) => ({ x: \`2026-11-0\${index + 1}\`, y }))
}

const SERIES = [
${series}
]

${formatTag('LineChart', props, true)}`
}

function LineChartPreview(props: { values: LineChartValues }): ReactElement {
  const {
    height,
    series,
    threshold
  } = props.values

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <LineChart
        height={Number(height)}
        label={'Orders per day'}
        series={SERIES.slice(0, Number(series))}
        thresholds={threshold ? THRESHOLDS : undefined}
      />
    </div>
  )
}

export const playground = definePlayground<LineChartValues>({
  controls: [
    { name: 'series', options: ['1', '2', '3'], type: 'segmented' },
    { name: 'height', options: ['200', '240', '320'], type: 'segmented' },
    { name: 'threshold', type: 'switch' }
  ],
  initial: {
    height: '240',
    series: '2',
    threshold: false
  },
  isSingleTheme: true,
  preview: LineChartPreview,
  code: getCode
})
