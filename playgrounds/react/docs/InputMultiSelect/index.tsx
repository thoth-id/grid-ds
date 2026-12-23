import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import GroupsAndIcons from '../../../examples/input_multi_select/groups_and_icons'
import groupsAndIconsRust from '../../../examples/input_multi_select/groups_and_icons.rs?raw'
import groupsAndIconsTsx from '../../../examples/input_multi_select/groups_and_icons.tsx?raw'
import PickSeveral from '../../../examples/input_multi_select/pick_several'
import pickSeveralRust from '../../../examples/input_multi_select/pick_several.rs?raw'
import pickSeveralTsx from '../../../examples/input_multi_select/pick_several.tsx?raw'
import CreateNewValues from '../../../examples/input_multi_select/create_new_values'
import createNewValuesRust from '../../../examples/input_multi_select/create_new_values.rs?raw'
import createNewValuesTsx from '../../../examples/input_multi_select/create_new_values.tsx?raw'
import ALimit from '../../../examples/input_multi_select/a_limit'
import aLimitRust from '../../../examples/input_multi_select/a_limit.rs?raw'
import aLimitTsx from '../../../examples/input_multi_select/a_limit.tsx?raw'
import CustomEmptyText from '../../../examples/input_multi_select/custom_empty_text'
import customEmptyTextRust from '../../../examples/input_multi_select/custom_empty_text.rs?raw'
import customEmptyTextTsx from '../../../examples/input_multi_select/custom_empty_text.tsx?raw'
import ErrorLockedAndDisabled from '../../../examples/input_multi_select/error_locked_and_disabled'
import errorLockedAndDisabledRust from '../../../examples/input_multi_select/error_locked_and_disabled.rs?raw'
import errorLockedAndDisabledTsx from '../../../examples/input_multi_select/error_locked_and_disabled.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { InputMultiSelectEmptyProps, InputMultiSelectProps, InputListOption } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputMultiSelectProps>(
      'Input.MultiSelect',
      withFieldRows([
        { name: 'children', text: 'Input.MultiSelect.Empty, to replace the text shown when nothing matches.', types: ['ReactNode'] },
        { def: 'false', name: 'creatable', text: 'Adds a Create row. Enter or a comma adds the text typed.', types: ['boolean'] },
        { def: 'false', name: 'defaultOpen', text: 'Opens the list at first render.', types: ['boolean'] },
        { def: '[]', name: 'defaultValue', text: 'First values, when the field keeps its own state.', types: ['string[]'] },
        { name: 'max', text: 'Most values that can be chosen.', types: ['number'] },
        { name: 'onClose', text: 'Runs when the user asks to close the list.', types: ['() => void'] },
        { name: 'onOpen', text: 'Runs when the user asks to open the list.', types: ['() => void'] },
        { name: 'onValueChange', text: 'Runs with all the values after one is added or removed.', types: ['(value: string[]) => void'] },
        { name: 'open', text: 'Controls the list, with onOpen and onClose.', types: ['boolean'] },
        { name: 'options', text: 'The options of the list.', types: ['InputListOption[]'] },
        {
          name: 'renderOption',
          text: 'Draws an option, such as a masked name. Screen readers still get label and description.',
          types: ['(option: InputListOption, state: InputOptionState) => ReactNode']
        },
        { name: 'renderValue', text: 'Draws the text of a tag.', types: ['(option: InputListOption) => ReactNode'] },
        { name: 'value', text: 'Controls the chosen values.', types: ['string[]'] }
      ], ['autoComplete']),
      'Also exported as InputMultiSelect. ref points to the text input. name submits one hidden input per value.'
    ),
    apiPart<InputListOption>(
      'InputListOption',
      [
        { name: 'description', text: 'A second line in muted ink. It is also searched.', types: ['string'] },
        { def: 'false', name: 'disabled', text: 'Shown in the list but cannot be chosen.', types: ['boolean'] },
        { name: 'group', text: 'Options with the same group are listed together under it.', types: ['string'] },
        { name: 'icon', text: 'Before the label, in the list and in the tag.', types: ['IconName', 'ReactNode'] },
        { name: 'keywords', text: 'Extra words the search matches, never shown.', types: ['string[]'] },
        { name: 'label', text: 'Text of the option and of its tag.', types: ['string'] },
        { name: 'value', text: 'The value kept.', types: ['string'] }
      ],
      'An item of options.'
    ),
    apiPart<InputMultiSelectEmptyProps>(
      'Input.MultiSelect.Empty',
      [
        { name: 'children', text: 'The text shown when nothing matches. Default: No results.', types: ['ReactNode'] }
      ],
      'Also exported as InputMultiSelectEmpty.'
    )
  ],
  donts: ['Use it for fewer than four options; use InputCheckbox with options.'],
  dos: ['Use it when people pick several values from a known set.'],
  examples: [
    {
      title: 'Pick several',
      code: { rust: pickSeveralRust, tsx: pickSeveralTsx },
      component: PickSeveral,
      text: 'Chosen values are tags and leave the list. Typing filters it.'
    },
    {
      title: 'Create new values',
      code: { rust: createNewValuesRust, tsx: createNewValuesTsx },
      component: CreateNewValues,
      text: 'Add a value that is not in the list.'
    },
    {
      title: 'A limit',
      code: { rust: aLimitRust, tsx: aLimitTsx },
      component: ALimit,
      text: 'At the limit the list stops opening.'
    },
    {
      title: 'Custom empty text',
      code: { rust: customEmptyTextRust, tsx: customEmptyTextTsx },
      component: CustomEmptyText,
      text: 'Say what the search did not find.'
    },
    {
      title: 'Error, locked and disabled',
      code: { rust: errorLockedAndDisabledRust, tsx: errorLockedAndDisabledTsx },
      component: ErrorLockedAndDisabled,
      text: 'Locked tags cannot be removed.'
    },
    {
      title: 'Groups and icons',
      code: { rust: groupsAndIconsRust, tsx: groupsAndIconsTsx },
      component: GroupsAndIcons,
      text: 'A tag keeps the icon of its option.'
    }
  ],
  instead: [
    { name: 'InputSelect', text: 'One value from a short list.' },
    { name: 'InputCombobox', text: 'One value from a long list, with search.' },
    { name: 'InputCheckbox', text: 'A few options that are all visible.' }
  ],
  keyboard: [
    { keys: ['Down'], text: 'Opens the list, or moves to the next option.' },
    { keys: ['Up'], text: 'Moves to the previous option.' },
    { keys: ['Enter'], text: 'Adds the highlighted option.' },
    { keys: [','], text: 'With creatable, adds the text typed.' },
    { keys: ['Backspace'], text: 'On an empty field: removes the last tag.' },
    { keys: ['Esc'], text: 'Closes the list, then clears the text.' },
    { keys: ['Tab', 'Shift+Tab'], text: 'Reaches the remove button of each tag.' },
    { keys: ['Enter', 'Space'], text: 'On a remove button: removes the tag.' }
  ],
  playground,
  summary: 'A field of tags: several values from a list, with search.'
}

export default page
