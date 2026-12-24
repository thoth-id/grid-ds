import { apiPart } from '../../src/page'
import ARowOfMetrics from '../../../examples/stat/a_row_of_metrics'
import aRowOfMetricsRust from '../../../examples/stat/a_row_of_metrics.rs?raw'
import aRowOfMetricsTsx from '../../../examples/stat/a_row_of_metrics.tsx?raw'
import GoodAndBadDirections from '../../../examples/stat/good_and_bad_directions'
import goodAndBadDirectionsRust from '../../../examples/stat/good_and_bad_directions.rs?raw'
import goodAndBadDirectionsTsx from '../../../examples/stat/good_and_bad_directions.tsx?raw'
import NeitherGoodNorBad from '../../../examples/stat/neither_good_nor_bad'
import neitherGoodNorBadRust from '../../../examples/stat/neither_good_nor_bad.rs?raw'
import neitherGoodNorBadTsx from '../../../examples/stat/neither_good_nor_bad.tsx?raw'
import WithASparkline from '../../../examples/stat/with_a_sparkline'
import withASparklineRust from '../../../examples/stat/with_a_sparkline.rs?raw'
import withASparklineTsx from '../../../examples/stat/with_a_sparkline.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { StatProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<StatProps>('Stat', [
      { name: 'caption', text: 'Context next to the change, such as "vs. last 30 days".', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'delta', text: 'The change, such as "+12.4%".', types: ['ReactNode'] },
      { def: "'up'", name: 'good', text: 'Which direction is good.', types: ["'up'", "'down'"] },
      { name: 'label', required: true, text: 'Names the metric.', types: ['ReactNode'] },
      { name: 'sparkline', text: 'A small chart under the figures.', types: ['ReactNode'] },
      { name: 'tone', text: 'Replaces the colour that follows trend and good.', types: ["'neutral'", "'info'", "'success'", "'warning'", "'danger'"] },
      { def: "'flat'", name: 'trend', text: 'Sets the arrow and the hidden word "Up", "Down" or "No change".', types: ["'up'", "'down'", "'flat'"] },
      { name: 'value', required: true, text: 'The figure.', types: ['ReactNode'] }
    ])
  ],
  donts: ['Use a status colour for a change that is neither good nor bad.'],
  dos: ['Keep labels short and values formatted for the locale.'],
  examples: [
    {
      title: 'A row of metrics',
      code: { rust: aRowOfMetricsRust, tsx: aRowOfMetricsTsx },
      component: ARowOfMetrics,
      text: 'Put several in a Group with layout="grid".'
    },
    {
      title: 'Good and bad directions',
      code: { rust: goodAndBadDirectionsRust, tsx: goodAndBadDirectionsTsx },
      component: GoodAndBadDirections,
      text: 'The colour says good or bad, not up or down. Set good to down when a fall is good.'
    },
    {
      title: 'With a sparkline',
      code: { rust: withASparklineRust, tsx: withASparklineTsx },
      component: WithASparkline,
      text: 'A small trend under the figures.'
    },
    {
      title: 'Neither good nor bad',
      code: { rust: neitherGoodNorBadRust, tsx: neitherGoodNorBadTsx },
      component: NeitherGoodNorBad,
      text: 'A neutral tone keeps the arrow and drops the status colour.'
    }
  ],
  instead: [
    { name: 'DataList', text: 'Label and value pairs of one record.' },
    { name: 'LineChart', text: 'Change over time with exact values.' },
    { name: 'Progress', text: 'How far a task or a quota is.' }
  ],
  playground,
  summary: 'A metric: a label, a value and, under it, the change and its context.'
}

export default page
