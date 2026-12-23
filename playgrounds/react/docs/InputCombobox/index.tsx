import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import ControlledValue from '../../../examples/input_combobox/controlled_value'
import controlledValueRust from '../../../examples/input_combobox/controlled_value.rs?raw'
import controlledValueTsx from '../../../examples/input_combobox/controlled_value.tsx?raw'
import CustomEmptyText from '../../../examples/input_combobox/custom_empty_text'
import customEmptyTextRust from '../../../examples/input_combobox/custom_empty_text.rs?raw'
import customEmptyTextTsx from '../../../examples/input_combobox/custom_empty_text.tsx?raw'
import DisabledOptions from '../../../examples/input_combobox/disabled_options'
import disabledOptionsRust from '../../../examples/input_combobox/disabled_options.rs?raw'
import disabledOptionsTsx from '../../../examples/input_combobox/disabled_options.tsx?raw'
import ErrorLockedAndDisabled from '../../../examples/input_combobox/error_locked_and_disabled'
import errorLockedAndDisabledRust from '../../../examples/input_combobox/error_locked_and_disabled.rs?raw'
import errorLockedAndDisabledTsx from '../../../examples/input_combobox/error_locked_and_disabled.tsx?raw'
import { playground } from './playground'
import GroupsAndSearchWords from '../../../examples/input_combobox/groups_and_search_words'
import groupsAndSearchWordsRust from '../../../examples/input_combobox/groups_and_search_words.rs?raw'
import groupsAndSearchWordsTsx from '../../../examples/input_combobox/groups_and_search_words.tsx?raw'
import MaskedValues from '../../../examples/input_combobox/masked_values'
import maskedValuesRust from '../../../examples/input_combobox/masked_values.rs?raw'
import maskedValuesTsx from '../../../examples/input_combobox/masked_values.tsx?raw'
import SearchAList from '../../../examples/input_combobox/search_a_list'
import searchAListRust from '../../../examples/input_combobox/search_a_list.rs?raw'
import searchAListTsx from '../../../examples/input_combobox/search_a_list.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { InputComboboxEmptyProps, InputComboboxProps, InputListOption } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputComboboxProps>(
      'Input.Combobox',
      withFieldRows([
        { name: 'children', text: 'Input.Combobox.Empty replaces the text shown when nothing matches.', types: ['ReactNode'] },
        { def: 'false', name: 'defaultOpen', text: 'Opens the list at first render, for previews and docs.', types: ['boolean'] },
        { name: 'defaultQuery', text: 'Search text at first render.', types: ['string'] },
        { def: 'null', name: 'defaultValue', text: 'First choice, when the field keeps its own state.', types: ['string | null'] },
        { name: 'onClose', text: 'Runs when the user asks to close the list.', types: ['() => void'] },
        { name: 'onOpen', text: 'Runs when the user asks to open the list.', types: ['() => void'] },
        { name: 'onValueChange', text: 'Runs with the picked value, and with null when the text is emptied.', types: ['(value: string | null) => void'] },
        { name: 'open', text: 'Controls the list, with onOpen and onClose.', types: ['boolean'] },
        { name: 'options', required: true, text: 'The choices, in order.', types: ['InputListOption[]'] },
        { name: 'prefix', text: 'Text or a node joined to the left of the box.', types: ['ReactNode'] },
        {
          name: 'renderOption',
          text: 'Draws an option, such as a masked name. Screen readers still get label and description.',
          types: ['(option: InputListOption, state: InputOptionState) => ReactNode']
        },
        { name: 'renderValue', text: 'Draws the chosen value over the closed field. The label is never on screen.', types: ['(option: InputListOption) => ReactNode'] },
        { name: 'suffix', text: 'Text or a node joined to the right of the box.', types: ['ReactNode'] },
        { name: 'value', text: 'Controls the choice. null is nothing chosen.', types: ['string | null'] }
      ]),
      'ref points to the text input. name submits the chosen value, not the typed text. For a search on a server, filter options yourself.'
    ),
    apiPart<InputListOption>('InputListOption', [
      { name: 'description', text: 'A second line in muted ink. It is also searched.', types: ['string'] },
      { def: 'false', name: 'disabled', text: 'Shown, but it cannot be picked.', types: ['boolean'] },
      { name: 'group', text: 'Options with the same group are listed together under it.', types: ['string'] },
      { name: 'icon', text: 'Before the label, in the list and in the field.', types: ['IconName', 'ReactNode'] },
      { name: 'keywords', text: 'Extra words the search matches, never shown.', types: ['string[]'] },
      { name: 'label', required: true, text: 'What people read and search.', types: ['string'] },
      { name: 'value', required: true, text: 'What the app keeps.', types: ['string'] }
    ]),
    apiPart<InputComboboxEmptyProps>('Input.Combobox.Empty', [
      { name: 'children', text: 'What the list says when nothing matches.', types: ['ReactNode'] }
    ])
  ],
  donts: ['Use it for two to five options.'],
  dos: ['Use it when there are more than about 12 options.'],
  examples: [
    {
      title: 'Search a list',
      code: { rust: searchAListRust, tsx: searchAListTsx },
      component: SearchAList,
      text: 'Matching ignores case and accents and marks the matched part.'
    },
    {
      title: 'Custom empty text',
      code: { rust: customEmptyTextRust, tsx: customEmptyTextTsx },
      component: CustomEmptyText,
      text: 'Say what to do when nothing matches.'
    },
    {
      title: 'Disabled options',
      code: { rust: disabledOptionsRust, tsx: disabledOptionsTsx },
      component: DisabledOptions,
      text: 'A disabled option is shown, but it cannot be picked.'
    },
    {
      title: 'Controlled value',
      code: { rust: controlledValueRust, tsx: controlledValueTsx },
      component: ControlledValue,
      text: 'The app keeps the value and can show it elsewhere.'
    },
    {
      title: 'Error, locked and disabled',
      code: { rust: errorLockedAndDisabledRust, tsx: errorLockedAndDisabledTsx },
      component: ErrorLockedAndDisabled,
      text: 'An error replaces the hint. A locked list never opens.'
    },
    {
      title: 'Groups and search words',
      code: { rust: groupsAndSearchWordsRust, tsx: groupsAndSearchWordsTsx },
      component: GroupsAndSearchWords,
      text: 'Search covers the label, the description and keywords that are not shown.'
    },
    {
      title: 'Masked values',
      code: { rust: maskedValuesRust, tsx: maskedValuesTsx },
      component: MaskedValues,
      text: 'The label is never on screen. Screen readers still get it.'
    }
  ],
  instead: [
    { name: 'InputSelect', text: 'Up to about 12 options.' },
    { name: 'InputMultiSelect', text: 'Several values from a list.' },
    { name: 'InputRadio', text: 'Two to five options that stay visible.' }
  ],
  keyboard: [
    { keys: ['Down'], text: 'Opens the list, or moves down.' },
    { keys: ['Up'], text: 'Moves up.' },
    { keys: ['Enter'], text: 'Picks the highlighted option.' },
    { keys: ['Esc'], text: 'Closes the list, then clears the text.' }
  ],
  playground,
  summary: 'A text field that filters a list of options as you type.'
}

export default page
