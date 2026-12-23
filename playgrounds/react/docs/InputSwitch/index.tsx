import { apiPart } from '../../src/page'
import { CHOICE_ROWS, withFieldRows } from '../fieldRows'
import ASetting from '../../../examples/input_switch/a_setting'
import aSettingRust from '../../../examples/input_switch/a_setting.rs?raw'
import aSettingTsx from '../../../examples/input_switch/a_setting.tsx?raw'
import ControlledValue from '../../../examples/input_switch/controlled_value'
import controlledValueRust from '../../../examples/input_switch/controlled_value.rs?raw'
import controlledValueTsx from '../../../examples/input_switch/controlled_value.tsx?raw'
import LockedAndDisabled from '../../../examples/input_switch/locked_and_disabled'
import lockedAndDisabledRust from '../../../examples/input_switch/locked_and_disabled.rs?raw'
import lockedAndDisabledTsx from '../../../examples/input_switch/locked_and_disabled.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { InputSwitchProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputSwitchProps>(
      'Input.Switch',
      withFieldRows([
        { def: 'false', name: 'defaultValue', text: 'First state, when the switch keeps its own.', types: ['boolean'] },
        { name: 'label', text: 'Text next to the switch.', types: ['ReactNode'] },
        { name: 'onValueChange', text: 'Runs with the new state.', types: ['(value: boolean) => void'] },
        { name: 'value', text: 'Controls the switch.', types: ['boolean'] },
        ...CHOICE_ROWS
      ], ['autoComplete', 'label', 'placeholder', 'error', 'size']),
      'ref points to the button. name submits "on", or nativeProps.value, only while the switch is on.'
    )
  ],
  donts: ['Label the state, such as "On".', 'Use it in a form that needs a Save button.'],
  dos: ['Label the setting, such as "Notifications".'],
  examples: [
    {
      title: 'A setting',
      code: { rust: aSettingRust, tsx: aSettingTsx },
      component: ASetting,
      text: 'Takes effect at once. Label the setting, not the state.'
    },
    {
      title: 'Controlled value',
      code: { rust: controlledValueRust, tsx: controlledValueTsx },
      component: ControlledValue,
      text: 'The app keeps the value and can show it elsewhere.'
    },
    {
      title: 'Locked and disabled',
      code: { rust: lockedAndDisabledRust, tsx: lockedAndDisabledTsx },
      component: LockedAndDisabled,
      text: 'A locked switch keeps focus and its value. A disabled one is faded.'
    }
  ],
  instead: [
    { name: 'InputCheckbox', text: 'A choice that takes effect on save.' },
    { name: 'Toggle', text: 'A pressed state in a toolbar.' },
    { name: 'SegmentedControl', text: 'Switching between named views.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves focus to the switch.' },
    { keys: ['Enter', 'Space'], text: 'Turns it on or off.' }
  ],
  playground,
  summary: 'A square toggle for a setting that takes effect at once.'
}

export default page
