import { apiPart } from '../../src/page'
import GroupedSeries from '../../../examples/bar_chart/grouped_series'
import groupedSeriesRust from '../../../examples/bar_chart/grouped_series.rs?raw'
import groupedSeriesTsx from '../../../examples/bar_chart/grouped_series.tsx?raw'
import Horizontal from '../../../examples/bar_chart/horizontal'
import horizontalRust from '../../../examples/bar_chart/horizontal.rs?raw'
import horizontalTsx from '../../../examples/bar_chart/horizontal.tsx?raw'
import OneSeries from '../../../examples/bar_chart/one_series'
import oneSeriesRust from '../../../examples/bar_chart/one_series.rs?raw'
import oneSeriesTsx from '../../../examples/bar_chart/one_series.tsx?raw'
import { playground } from './playground'
import WithAGoal from '../../../examples/bar_chart/with_a_goal'
import withAGoalRust from '../../../examples/bar_chart/with_a_goal.rs?raw'
import withAGoalTsx from '../../../examples/bar_chart/with_a_goal.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { BarChartProps, BarSeries, ChartThreshold } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<BarChartProps>('BarChart', [
      { name: 'axisFormat', text: 'Shortens the ticks of the value axis.', types: ['(value: number) => string'] },
      { name: 'categories', required: true, text: 'One label per group of bars.', types: ['string[]'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'data', text: 'The values of a single series.', types: ['number[]'] },
      {
        def: 'toLocaleString',
        name: 'format',
        text: 'Writes values in the popover and the screen reader table.',
        types: ['(value: number) => string']
      },
      { def: '240', name: 'height', text: 'Height in px. The width follows the container.', types: ['number'] },
      { name: 'label', text: 'Names the chart for screen readers. Always set it.', types: ['string'] },
      { name: 'locale', text: 'BCP 47 tag. Defaults to the GridProvider locale.', types: ['string'] },
      { def: "'Value'", name: 'name', text: 'Names the single series.', types: ['string'] },
      {
        def: "'vertical'",
        name: 'orientation',
        text: 'Use horizontal for long category names.',
        types: ["'vertical'", "'horizontal'"]
      },
      { name: 'series', text: 'Several series, drawn as grouped bars. It replaces data.', types: ['BarSeries[]'] },
      { name: 'thresholds', text: 'Dashed lines for a goal or a limit.', types: ['ChartThreshold[]'] }
    ]),
    apiPart<BarSeries>('BarSeries', [
      { name: 'data', required: true, text: 'One value per category.', types: ['number[]'] },
      { name: 'name', required: true, text: 'Shown in the legend and the popover.', types: ['string'] }
    ]),
    apiPart<ChartThreshold>('ChartThreshold', [
      { name: 'label', text: 'Written next to the line.', types: ['string'] },
      { def: "'danger'", name: 'tone', text: 'The colour of the line.', types: ["'danger'", "'warning'", "'success'"] },
      { name: 'value', required: true, text: 'Where the line is drawn.', types: ['number'] }
    ])
  ],
  donts: ['Use more than three series.', 'Colour bars by status. Draw a goal as a threshold.'],
  dos: ['Sort categories by time, then by rank.', 'Set a label.'],
  examples: [
    {
      title: 'One series',
      code: { rust: oneSeriesRust, tsx: oneSeriesTsx },
      component: OneSeries,
      text: 'Hover a month, or Tab in and use the arrow keys, to read its value.'
    },
    {
      title: 'Grouped series',
      code: { rust: groupedSeriesRust, tsx: groupedSeriesTsx },
      component: GroupedSeries,
      text: 'A legend names the series when there is more than one.'
    },
    {
      title: 'Horizontal',
      code: { rust: horizontalRust, tsx: horizontalTsx },
      component: Horizontal,
      text: 'Long category names read better beside horizontal bars.'
    },
    {
      title: 'With a goal',
      code: { rust: withAGoalRust, tsx: withAGoalTsx },
      component: WithAGoal,
      text: 'A threshold draws a dashed line with its label.'
    }
  ],
  instead: [
    { name: 'LineChart', text: 'Change over time.' },
    { name: 'Sparkline', text: 'A trend inside a card or a row.' },
    { name: 'Stat', text: 'One number and its change.' },
    { name: 'Table', text: 'People need the exact values.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves into the chart, on one bar.' },
    { keys: ['Right', 'Down'], text: 'Moves to the next bar.' },
    { keys: ['Left', 'Up'], text: 'Moves to the previous bar.' },
    { keys: ['Home'], text: 'Moves to the first bar.' },
    { keys: ['End'], text: 'Moves to the last bar.' },
    { keys: ['Esc'], text: 'Hides the popover.' }
  ],
  playground,
  summary: 'Bars for comparing amounts across categories. It fills the width of its container and bars start at zero.'
}

export default page
