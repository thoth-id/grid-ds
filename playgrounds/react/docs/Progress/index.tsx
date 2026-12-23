import { apiPart } from '../../src/page'
import { playground } from './playground'
import QuotaTones from '../../../examples/progress/quota_tones'
import quotaTonesRust from '../../../examples/progress/quota_tones.rs?raw'
import quotaTonesTsx from '../../../examples/progress/quota_tones.tsx?raw'
import UnknownLength from '../../../examples/progress/unknown_length'
import unknownLengthRust from '../../../examples/progress/unknown_length.rs?raw'
import unknownLengthTsx from '../../../examples/progress/unknown_length.tsx?raw'
import WithTheNumber from '../../../examples/progress/with_the_number'
import withTheNumberRust from '../../../examples/progress/with_the_number.rs?raw'
import withTheNumberTsx from '../../../examples/progress/with_the_number.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { ProgressProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<ProgressProps>('Progress', [
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'label', text: 'Names what is in progress for screen readers.', types: ['string'] },
      { name: 'tone', text: 'Colours the bar, for quotas. With info it keeps the primary colour.', types: ["'info'", "'success'", "'warning'", "'danger'"] },
      { name: 'value', text: 'Percent from 0 to 100, clamped. Without it the bar is indeterminate.', types: ['number'] }
    ])
  ],
  donts: ['Use it for short waits. Use Spinner.', 'Colour it just to decorate.'],
  dos: ['Show the number next to it when it matters.'],
  examples: [
    {
      title: 'With the number',
      code: { rust: withTheNumberRust, tsx: withTheNumberTsx },
      component: WithTheNumber,
      text: 'The bar does not print its value. Write it next to the bar.'
    },
    {
      title: 'Quota tones',
      code: { rust: quotaTonesRust, tsx: quotaTonesTsx },
      component: QuotaTones,
      text: 'Success, warning and danger show how close a limit is.'
    },
    {
      title: 'Unknown length',
      code: { rust: unknownLengthRust, tsx: unknownLengthTsx },
      component: UnknownLength,
      text: 'Without a value the bar slides. With reduced motion it pulses in place.'
    }
  ],
  instead: [
    { name: 'Spinner', text: 'A short wait.' },
    { name: 'Skeleton', text: 'Content that is loading.' },
    { name: 'Meter', text: 'A live level, such as audio.' },
    { name: 'Stepper', text: 'A task with named steps.' }
  ],
  playground,
  summary: 'A thin bar for how far a task is. Without a value it shows that work goes on.'
}

export default page
