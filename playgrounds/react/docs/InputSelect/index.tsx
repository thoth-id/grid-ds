import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import AListOfPlans from '../../../examples/input_select/a_list_of_plans'
import aListOfPlansRust from '../../../examples/input_select/a_list_of_plans.rs?raw'
import aListOfPlansTsx from '../../../examples/input_select/a_list_of_plans.tsx?raw'
import ControlledValue from '../../../examples/input_select/controlled_value'
import controlledValueRust from '../../../examples/input_select/controlled_value.rs?raw'
import controlledValueTsx from '../../../examples/input_select/controlled_value.tsx?raw'
import DisabledOptions from '../../../examples/input_select/disabled_options'
import disabledOptionsRust from '../../../examples/input_select/disabled_options.rs?raw'
import disabledOptionsTsx from '../../../examples/input_select/disabled_options.tsx?raw'
import ErrorLockedAndDisabled from '../../../examples/input_select/error_locked_and_disabled'
import errorLockedAndDisabledRust from '../../../examples/input_select/error_locked_and_disabled.rs?raw'
import errorLockedAndDisabledTsx from '../../../examples/input_select/error_locked_and_disabled.tsx?raw'
import { playground } from './playground'
import GroupsDescriptionsAndIcons from '../../../examples/input_select/groups_descriptions_and_icons'
import groupsDescriptionsAndIconsRust from '../../../examples/input_select/groups_descriptions_and_icons.rs?raw'
import groupsDescriptionsAndIconsTsx from '../../../examples/input_select/groups_descriptions_and_icons.tsx?raw'
import PrefixAndHint from '../../../examples/input_select/prefix_and_hint'
import prefixAndHintRust from '../../../examples/input_select/prefix_and_hint.rs?raw'
import prefixAndHintTsx from '../../../examples/input_select/prefix_and_hint.tsx?raw'
import Sizes from '../../../examples/input_select/sizes'
import sizesRust from '../../../examples/input_select/sizes.rs?raw'
import sizesTsx from '../../../examples/input_select/sizes.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { InputListOption, InputSelectListProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputSelectListProps>(
      'Input.Select',
      withFieldRows([
        { name: 'autoComplete', text: 'Native autofill hint. Only with native.', types: ['string'] },
        { def: 'false', name: 'defaultOpen', text: 'Opens the list at first render, for previews and docs.', types: ['boolean'] },
        { def: 'null', name: 'defaultValue', text: 'First choice, when the field keeps its own state.', types: ['string | null'] },
        {
          def: 'false',
          name: 'native',
          text: "Renders the browser's own select, which opens the system picker on phones. It has no open state.",
          types: ['boolean']
        },
        { name: 'onClose', text: 'Runs when the user asks to close the list.', types: ['() => void'] },
        { name: 'onOpen', text: 'Runs when the user asks to open the list.', types: ['() => void'] },
        { name: 'onValueChange', text: 'Runs with the chosen value.', types: ['(value: string | null) => void'] },
        { name: 'open', text: 'Controls the list, with onOpen and onClose.', types: ['boolean'] },
        { name: 'options', required: true, text: 'The choices, in order.', types: ['InputListOption[]'] },
        { name: 'prefix', text: 'Text or a node joined to the left of the box.', types: ['ReactNode'] },
        {
          name: 'renderOption',
          text: 'Draws an option, such as a masked name. Screen readers still get label and description.',
          types: ['(option: InputListOption, state: InputOptionState) => ReactNode']
        },
        { name: 'renderValue', text: 'Draws the chosen value in the closed field.', types: ['(option: InputListOption) => ReactNode'] },
        { name: 'suffix', text: 'Text or a node joined to the right of the box.', types: ['ReactNode'] },
        { name: 'value', text: 'Controls the choice. null is nothing chosen.', types: ['string | null'] }
      ], ['autoComplete']),
      'ref points to the trigger button, or to the select with native. name submits the value through a hidden input.'
    ),
    apiPart<InputListOption>('InputListOption', [
      { name: 'description', text: 'A second line in muted ink. It is also searched.', types: ['string'] },
      { def: 'false', name: 'disabled', text: 'Shown, but it cannot be chosen.', types: ['boolean'] },
      { name: 'group', text: 'Options with the same group are listed together under it.', types: ['string'] },
      { name: 'icon', text: 'Before the label, in the list and in the field.', types: ['IconName', 'ReactNode'] },
      { name: 'keywords', text: 'Extra words the search matches, never shown.', types: ['string[]'] },
      { name: 'label', required: true, text: 'What people read.', types: ['string'] },
      { name: 'value', required: true, text: 'What the app keeps.', types: ['string'] }
    ])
  ],
  donts: ['Use it for two or three options.', 'Use it for more than about 12 options.'],
  dos: ['Keep the labels of the options short.'],
  examples: [
    {
      title: 'A list of plans',
      code: { rust: aListOfPlansRust, tsx: aListOfPlansTsx },
      component: AListOfPlans,
      text: 'Up to about 12 options. Past that, use a combobox.'
    },
    {
      title: 'Disabled options',
      code: { rust: disabledOptionsRust, tsx: disabledOptionsTsx },
      component: DisabledOptions,
      text: 'A disabled option is shown, but it cannot be chosen.'
    },
    {
      title: 'Controlled value',
      code: { rust: controlledValueRust, tsx: controlledValueTsx },
      component: ControlledValue,
      text: 'The app keeps the value and can show it elsewhere.'
    },
    {
      title: 'Prefix and hint',
      code: { rust: prefixAndHintRust, tsx: prefixAndHintTsx },
      component: PrefixAndHint,
      text: 'A prefix joins text to the box. The hint sits under it.'
    },
    {
      title: 'Error, locked and disabled',
      code: { rust: errorLockedAndDisabledRust, tsx: errorLockedAndDisabledTsx },
      component: ErrorLockedAndDisabled,
      text: 'An error replaces the hint. A locked list never opens.'
    },
    {
      title: 'Sizes',
      code: { rust: sizesRust, tsx: sizesTsx },
      component: Sizes,
      text: 'Leave size out to follow the density.'
    },
    {
      title: 'Groups, descriptions and icons',
      code: { rust: groupsDescriptionsAndIconsRust, tsx: groupsDescriptionsAndIconsTsx },
      component: GroupsDescriptionsAndIcons,
      text: 'Options with the same group are listed together under its name.'
    }
  ],
  instead: [
    { name: 'InputCombobox', text: 'More than about 12 options, with search.' },
    { name: 'InputRadio', text: 'Two to five options that stay visible.' },
    { name: 'InputSwitch', text: 'A setting that is on or off.' }
  ],
  keyboard: [
    { keys: ['Enter', 'Space', 'Down', 'Up'], text: 'On the field: opens the list.' },
    { keys: ['Down', 'Up'], text: 'Moves the highlight.' },
    { keys: ['Home', 'End'], text: 'Jumps to the first or last option.' },
    { keys: ['Enter', 'Space'], text: 'Chooses the highlighted option.' },
    { keys: ['Esc'], text: 'Closes the list.' },
    { keys: ['Tab'], text: 'Closes the list and moves on.' }
  ],
  playground,
  summary: 'A single choice from a short list, opened as a square list under the field.'
}

export default page
