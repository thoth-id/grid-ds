import { apiPart } from '../../src/page'
import { CHOICE_ROWS, withFieldRows } from '../fieldRows'
import AGroupOfOptions from '../../../examples/input_checkbox/a_group_of_options'
import aGroupOfOptionsRust from '../../../examples/input_checkbox/a_group_of_options.rs?raw'
import aGroupOfOptionsTsx from '../../../examples/input_checkbox/a_group_of_options.tsx?raw'
import ASingleBox from '../../../examples/input_checkbox/a_single_box'
import aSingleBoxRust from '../../../examples/input_checkbox/a_single_box.rs?raw'
import aSingleBoxTsx from '../../../examples/input_checkbox/a_single_box.tsx?raw'
import CellsWithDescriptions from '../../../examples/input_checkbox/cells_with_descriptions'
import cellsWithDescriptionsRust from '../../../examples/input_checkbox/cells_with_descriptions.rs?raw'
import cellsWithDescriptionsTsx from '../../../examples/input_checkbox/cells_with_descriptions.tsx?raw'
import LockedAndDisabled from '../../../examples/input_checkbox/locked_and_disabled'
import lockedAndDisabledRust from '../../../examples/input_checkbox/locked_and_disabled.rs?raw'
import lockedAndDisabledTsx from '../../../examples/input_checkbox/locked_and_disabled.tsx?raw'
import { playground } from './playground'
import SelectAll from '../../../examples/input_checkbox/select_all'
import selectAllRust from '../../../examples/input_checkbox/select_all.rs?raw'
import selectAllTsx from '../../../examples/input_checkbox/select_all.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { InputCheckboxGroupProps, InputCheckboxSingleProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputCheckboxSingleProps>(
      'Input.Checkbox',
      withFieldRows([
        { def: 'false', name: 'defaultValue', text: 'First state. null is the dash of a select all box.', types: ['boolean | null'] },
        { name: 'label', text: 'Text next to the box.', types: ['ReactNode'] },
        { name: 'onValueChange', text: 'Runs with the new state. A click on the dash gives true.', types: ['(value: boolean) => void'] },
        { name: 'value', text: 'Controls the box. null is indeterminate.', types: ['boolean | null'] },
        ...CHOICE_ROWS
      ], ['label', 'placeholder', 'error', 'size']),
      'ref points to the native input. With name it submits "on" when checked, or nativeProps.value.'
    ),
    apiPart<InputCheckboxGroupProps>(
      'Input.Checkbox with options',
      [
        { def: '[]', name: 'defaultValue', text: 'Values checked at first.', types: ['string[]'] },
        { name: 'label', text: 'Legend of the group.', types: ['ReactNode'] },
        { def: "'list'", name: 'layout', text: 'cells joins the options as cards.', types: ["'list'", "'cells'"] },
        { def: '180', name: 'minWidth', text: 'Cell width in px, with cells.', types: ['number'] },
        { name: 'onValueChange', text: 'Runs with every checked value.', types: ['(value: string[]) => void'] },
        { name: 'options', required: true, text: 'The boxes: value, label, description and disabled.', types: ['CheckOption[]'] },
        { name: 'value', text: 'Controls which values are checked.', types: ['string[]'] }
      ],
      'Also takes the shared field props above, but ignores autoComplete. name submits one entry per checked value.'
    )
  ],
  donts: ['Use it for a setting that applies at once.'],
  dos: [
    'Use it for options that take effect on save.',
    'Use a group with cells when each option needs a line of explanation.'
  ],
  examples: [
    {
      title: 'A single box',
      code: { rust: aSingleBoxRust, tsx: aSingleBoxTsx },
      component: ASingleBox,
      text: 'One on or off choice that takes effect on save.'
    },
    {
      title: 'Select all',
      code: { rust: selectAllRust, tsx: selectAllTsx },
      component: SelectAll,
      text: 'The parent shows a dash while only some of the boxes are checked.'
    },
    {
      title: 'A group of options',
      code: { rust: aGroupOfOptionsRust, tsx: aGroupOfOptionsTsx },
      component: AGroupOfOptions,
      text: 'With options, it is a group for several choices.'
    },
    {
      title: 'Cells with descriptions',
      code: { rust: cellsWithDescriptionsRust, tsx: cellsWithDescriptionsTsx },
      component: CellsWithDescriptions,
      text: 'Use cells when each option needs a line of explanation.'
    },
    {
      title: 'Locked and disabled',
      code: { rust: lockedAndDisabledRust, tsx: lockedAndDisabledTsx },
      component: LockedAndDisabled,
      text: 'A locked box keeps focus and its value. A disabled one is faded.'
    }
  ],
  instead: [
    { name: 'InputSwitch', text: 'A setting that applies at once.' },
    { name: 'InputRadio', text: 'One choice from a few options.' },
    { name: 'ToggleGroup', text: 'Filters in a toolbar.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves focus to the box.' },
    { keys: ['Space'], text: 'Checks or unchecks it.' }
  ],
  playground,
  summary: 'A square box for an on or off choice, or a group of boxes for several choices.'
}

export default page
