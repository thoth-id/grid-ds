import { apiPart } from '../../src/page'
import Heights from '../../../examples/sparkline/heights'
import heightsRust from '../../../examples/sparkline/heights.rs?raw'
import heightsTsx from '../../../examples/sparkline/heights.tsx?raw'
import { playground } from './playground'
import WithTheLastValue from '../../../examples/sparkline/with_the_last_value'
import withTheLastValueRust from '../../../examples/sparkline/with_the_last_value.rs?raw'
import withTheLastValueTsx from '../../../examples/sparkline/with_the_last_value.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { SparklineProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<SparklineProps>('Sparkline', [
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'data', required: true, text: 'The numbers, oldest first.', types: ['number[]'] },
      { name: 'format', text: 'Shapes the numbers in the label and the last value.', types: ['(value: number) => string'] },
      { def: '32', name: 'height', text: 'Height in px.', types: ['number'] },
      { name: 'label', text: 'Names the line for screen readers.', types: ['string'] },
      { name: 'locale', text: 'BCP 47 tag. Defaults to the GridProvider locale.', types: ['string'] },
      { def: 'false', name: 'showLast', text: 'Adds a dot on the last point and prints its value.', types: ['boolean'] }
    ])
  ],
  donts: ['Use it to read exact values.', 'Compare heights between two sparklines: each one has its own scale.'],
  dos: ['Put the current figure next to it as text.'],
  examples: [
    {
      title: 'With the last value',
      code: { rust: withTheLastValueRust, tsx: withTheLastValueTsx },
      component: WithTheLastValue,
      text: 'It fills the width of its container. Put the current figure next to it as text.'
    },
    {
      title: 'Heights',
      code: { rust: heightsRust, tsx: heightsTsx },
      component: Heights,
      text: 'The default is 32px. Change height to fit a metric card or a table row.'
    }
  ],
  instead: [
    { name: 'LineChart', text: 'To read exact values over time.' },
    { name: 'BarChart', text: 'To compare amounts.' }
  ],
  playground,
  summary: 'A small trend line with no axes, for a metric card or a table row.'
}

export default page
