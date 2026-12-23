import { apiPart } from '../../src/page'
import NumbersOnTheXAxis from '../../../examples/line_chart/numbers_on_the_x_axis'
import numbersOnTheXAxisRust from '../../../examples/line_chart/numbers_on_the_x_axis.rs?raw'
import numbersOnTheXAxisTsx from '../../../examples/line_chart/numbers_on_the_x_axis.tsx?raw'
import OneSeries from '../../../examples/line_chart/one_series'
import oneSeriesRust from '../../../examples/line_chart/one_series.rs?raw'
import oneSeriesTsx from '../../../examples/line_chart/one_series.tsx?raw'
import TwoSeries from '../../../examples/line_chart/two_series'
import twoSeriesRust from '../../../examples/line_chart/two_series.rs?raw'
import twoSeriesTsx from '../../../examples/line_chart/two_series.tsx?raw'
import WithAThreshold from '../../../examples/line_chart/with_a_threshold'
import withAThresholdRust from '../../../examples/line_chart/with_a_threshold.rs?raw'
import withAThresholdTsx from '../../../examples/line_chart/with_a_threshold.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { ChartThreshold, LineChartProps, LinePoint, LineSeries } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<LineChartProps>('LineChart', [
      { name: 'axisFormat', text: 'Shortens the ticks of the value axis.', types: ['(value: number) => string'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { def: "toLocaleString", name: 'format', text: 'Writes values in the popover and the screen reader table.', types: ['(value: number) => string'] },
      { def: "240", name: 'height', text: 'Height in px. The width follows the container.', types: ['number'] },
      { name: 'label', text: 'Names the chart for screen readers. Always set it.', types: ['string'] },
      { name: 'locale', text: 'BCP 47 tag. Defaults to the GridProvider locale.', types: ['string'] },
      { name: 'series', required: true, text: 'The lines.', types: ['LineSeries[]'] },
      { name: 'thresholds', text: 'Dashed lines for a goal or a limit.', types: ['ChartThreshold[]'] },
      { name: 'xFormat', text: 'Writes x values. full is true in the popover and the labels.', types: ['(x: number, full?: boolean) => string'] },
      { name: 'yMax', text: 'Widens the range of the value axis.', types: ['number'] },
      { name: 'yMin', text: 'Widens the range of the value axis.', types: ['number'] }
    ]),
    apiPart<LineSeries>('LineSeries', [
      { name: 'data', required: true, text: 'The points.', types: ['LinePoint[]'] },
      { name: 'name', required: true, text: 'Shown in the legend and the popover.', types: ['string'] }
    ]),
    apiPart<LinePoint>('LinePoint', [
      { name: 'x', required: true, text: 'A number, or an ISO date such as 2026-11-05.', types: ['number', 'string'] },
      { name: 'y', required: true, text: 'The value.', types: ['number'] }
    ]),
    apiPart<ChartThreshold>('ChartThreshold', [
      { name: 'label', text: 'Written next to the line. Defaults to the value.', types: ['string'] },
      { def: "'danger'", name: 'tone', text: 'The colour of the line.', types: ["'danger'", "'warning'", "'success'"] },
      { name: 'value', required: true, text: 'Where the line is drawn.', types: ['number'] }
    ])
  ],
  donts: ['Fill under the line.', 'Use a status colour for a series. Use a threshold.'],
  dos: ['Keep two or three series at most.', 'Put the unit in the format.', 'Set a label.'],
  examples: [
    {
      title: 'One series',
      code: { rust: oneSeriesRust, tsx: oneSeriesTsx },
      component: OneSeries,
      text: 'Hover a point, or Tab in and use the arrow keys, to read its value.'
    },
    {
      title: 'Two series',
      code: { rust: twoSeriesRust, tsx: twoSeriesTsx },
      component: TwoSeries,
      text: 'The second line is dashed, and a legend names both.'
    },
    {
      title: 'With a threshold',
      code: { rust: withAThresholdRust, tsx: withAThresholdTsx },
      component: WithAThreshold,
      text: 'A threshold draws a dashed line with its label. Status colours are used only here.'
    },
    {
      title: 'Numbers on the x axis',
      code: { rust: numbersOnTheXAxisRust, tsx: numbersOnTheXAxisTsx },
      component: NumbersOnTheXAxis,
      text: 'Numbers get round ticks. Format the values, the axis and x.'
    }
  ],
  instead: [
    { name: 'BarChart', text: 'To compare amounts across categories.' },
    { name: 'Sparkline', text: 'A trend inside a card or a row.' },
    { name: 'Stat', text: 'One number and its change.' },
    { name: 'Table', text: 'People need the exact values.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves into the chart, on one point.' },
    { keys: ['Right', 'Down'], text: 'Moves to the next point.' },
    { keys: ['Left', 'Up'], text: 'Moves to the previous point.' },
    { keys: ['Home'], text: 'Moves to the first point.' },
    { keys: ['End'], text: 'Moves to the last point.' },
    { keys: ['Esc'], text: 'Hides the popover.' }
  ],
  playground,
  summary: 'Lines for change over time. It fills the width of its container.'
}

export default page
