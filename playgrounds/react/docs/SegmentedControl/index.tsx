import { apiPart } from '../../src/page'
import DisabledOption from '../../../examples/segmented_control/disabled_option'
import disabledOptionRust from '../../../examples/segmented_control/disabled_option.rs?raw'
import disabledOptionTsx from '../../../examples/segmented_control/disabled_option.tsx?raw'
import FilterByPeriod from '../../../examples/segmented_control/filter_by_period'
import filterByPeriodRust from '../../../examples/segmented_control/filter_by_period.rs?raw'
import filterByPeriodTsx from '../../../examples/segmented_control/filter_by_period.tsx?raw'
import { playground } from './playground'
import SwitchAView from '../../../examples/segmented_control/switch_a_view'
import switchAViewRust from '../../../examples/segmented_control/switch_a_view.rs?raw'
import switchAViewTsx from '../../../examples/segmented_control/switch_a_view.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { SegmentedControlProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<SegmentedControlProps>('SegmentedControl', [
      { name: 'items', required: true, text: 'The options, in order.', types: ['{ value, label, disabled? }[]'] },
      { name: 'value', text: 'Controlled choice.', types: ['string'] },
      { def: 'first item', name: 'defaultValue', text: 'Choice it starts with.', types: ['string'] },
      { name: 'label', text: 'Name of the control for screen readers.', types: ['string'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'onValueChange', text: 'Runs with the chosen value.', types: ['(value: string) => void'] }
    ]),
    apiPart<SegmentedControlProps['items'][number]>('items', [
      { name: 'value', required: true, text: 'What onValueChange receives.', types: ['string'] },
      { name: 'label', required: true, text: 'Text of the option.', types: ['string'] },
      { def: 'false', name: 'disabled', text: 'Dims the option and ignores it.', types: ['boolean'] }
    ])
  ],
  donts: ['Use it to navigate between pages.', 'Put more than 5 options in it.'],
  dos: ['Keep the labels short, one or two words.'],
  examples: [
    {
      title: 'Switch a view',
      code: { rust: switchAViewRust, tsx: switchAViewTsx },
      component: SwitchAView,
      text: 'The choice applies at once, with no button to confirm it.'
    },
    {
      title: 'Filter by period',
      code: { rust: filterByPeriodRust, tsx: filterByPeriodTsx },
      component: FilterByPeriod,
      text: 'Works for filters with a few short values.'
    },
    {
      title: 'Disabled option',
      code: { rust: disabledOptionRust, tsx: disabledOptionTsx },
      component: DisabledOption,
      text: 'A disabled option stays visible and the arrow keys skip it.'
    }
  ],
  instead: [
    { name: 'Tabs', text: 'Sections of a page.' },
    { name: 'ToggleGroup', text: 'Filters where several can be on.' },
    { name: 'InputSelect', text: 'More than 5 options.' }
  ],
  keyboard: [
    { keys: ['Right', 'Down'], text: 'Chooses the next option.' },
    { keys: ['Left', 'Up'], text: 'Chooses the previous option.' },
    { keys: ['Home'], text: 'Chooses the first option.' },
    { keys: ['End'], text: 'Chooses the last option.' },
    { keys: ['Tab'], text: 'Leaves the control.' }
  ],
  playground,
  summary: 'Joined row of 2 to 5 exclusive options that switch a view at once.'
}

export default page
