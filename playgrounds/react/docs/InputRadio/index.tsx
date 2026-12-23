import { apiPart } from '../../src/page'
import { CHOICE_ROWS, withFieldRows } from '../fieldRows'
import ADisabledOption from '../../../examples/input_radio/a_disabled_option'
import aDisabledOptionRust from '../../../examples/input_radio/a_disabled_option.rs?raw'
import aDisabledOptionTsx from '../../../examples/input_radio/a_disabled_option.tsx?raw'
import AShortList from '../../../examples/input_radio/a_short_list'
import aShortListRust from '../../../examples/input_radio/a_short_list.rs?raw'
import aShortListTsx from '../../../examples/input_radio/a_short_list.tsx?raw'
import CellsWithDescriptions from '../../../examples/input_radio/cells_with_descriptions'
import cellsWithDescriptionsRust from '../../../examples/input_radio/cells_with_descriptions.rs?raw'
import cellsWithDescriptionsTsx from '../../../examples/input_radio/cells_with_descriptions.tsx?raw'
import InARow from '../../../examples/input_radio/in_a_row'
import inARowRust from '../../../examples/input_radio/in_a_row.rs?raw'
import inARowTsx from '../../../examples/input_radio/in_a_row.tsx?raw'
import LockedAndDisabled from '../../../examples/input_radio/locked_and_disabled'
import lockedAndDisabledRust from '../../../examples/input_radio/locked_and_disabled.rs?raw'
import lockedAndDisabledTsx from '../../../examples/input_radio/locked_and_disabled.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { InputRadioProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputRadioProps>(
      'Input.Radio',
      withFieldRows([
        { def: 'null', name: 'defaultValue', text: 'First choice, when the group keeps its own state.', types: ['string | null'] },
        { name: 'label', text: 'Legend of the group.', types: ['ReactNode'] },
        { def: "'list'", name: 'layout', text: 'cells joins the options as cards with a description.', types: ["'list'", "'cells'"] },
        { def: '180', name: 'minWidth', text: 'Cell width in px, with cells.', types: ['number'] },
        { name: 'onValueChange', text: 'Runs with the chosen value.', types: ['(value: string | null) => void'] },
        { name: 'options', required: true, text: 'The choices: value, label, description and disabled.', types: ['CheckOption[]'] },
        { def: "'vertical'", name: 'orientation', text: 'Direction of the list layout.', types: ["'horizontal'", "'vertical'"] },
        { name: 'value', text: 'Controls the choice.', types: ['string | null'] },
        ...CHOICE_ROWS
      ], ['autoComplete', 'label', 'placeholder', 'error', 'size']),
      'ref points to the radio that holds the tab stop. name submits the chosen value.'
    )
  ],
  donts: ['Use it for more than five options.'],
  dos: ['Pick a sensible default.', 'Use cells when each option needs a line of explanation.'],
  examples: [
    {
      title: 'A short list',
      code: { rust: aShortListRust, tsx: aShortListTsx },
      component: AShortList,
      text: 'Two to five options that stay visible.'
    },
    {
      title: 'In a row',
      code: { rust: inARowRust, tsx: inARowTsx },
      component: InARow,
      text: 'Short options can sit side by side.'
    },
    {
      title: 'Cells with descriptions',
      code: { rust: cellsWithDescriptionsRust, tsx: cellsWithDescriptionsTsx },
      component: CellsWithDescriptions,
      text: 'Use cells when each option needs a line of explanation.'
    },
    {
      title: 'A disabled option',
      code: { rust: aDisabledOptionRust, tsx: aDisabledOptionTsx },
      component: ADisabledOption,
      text: 'A disabled option is shown, but it cannot be chosen.'
    },
    {
      title: 'Locked and disabled',
      code: { rust: lockedAndDisabledRust, tsx: lockedAndDisabledTsx },
      component: LockedAndDisabled,
      text: 'A locked group keeps focus and its choice. A disabled one is faded.'
    }
  ],
  instead: [
    { name: 'InputSelect', text: 'More than five options, up to about 12.' },
    { name: 'SegmentedControl', text: 'Switching the view of a page.' },
    { name: 'InputCheckbox', text: 'Several choices.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves focus into and out of the group.' },
    { keys: ['Up', 'Down', 'Left', 'Right'], text: 'Moves between options and chooses.' },
    { keys: ['Space'], text: 'Chooses the focused option.' }
  ],
  playground,
  summary: 'One choice from two to five visible options. Round, which tells it apart from a checkbox.'
}

export default page
