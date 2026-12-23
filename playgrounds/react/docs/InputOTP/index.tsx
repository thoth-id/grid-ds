import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import SixDigits from '../../../examples/input_otp/six_digits'
import sixDigitsRust from '../../../examples/input_otp/six_digits.rs?raw'
import sixDigitsTsx from '../../../examples/input_otp/six_digits.tsx?raw'
import LengthGroupsAndLetters from '../../../examples/input_otp/length_groups_and_letters'
import lengthGroupsAndLettersRust from '../../../examples/input_otp/length_groups_and_letters.rs?raw'
import lengthGroupsAndLettersTsx from '../../../examples/input_otp/length_groups_and_letters.tsx?raw'
import WhenTheCodeIsComplete from '../../../examples/input_otp/when_the_code_is_complete'
import whenTheCodeIsCompleteRust from '../../../examples/input_otp/when_the_code_is_complete.rs?raw'
import whenTheCodeIsCompleteTsx from '../../../examples/input_otp/when_the_code_is_complete.tsx?raw'
import ErrorLockedAndDisabled from '../../../examples/input_otp/error_locked_and_disabled'
import errorLockedAndDisabledRust from '../../../examples/input_otp/error_locked_and_disabled.rs?raw'
import errorLockedAndDisabledTsx from '../../../examples/input_otp/error_locked_and_disabled.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { InputOTPProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputOTPProps>(
      'Input.OTP',
      withFieldRows([
        { name: 'defaultValue', text: 'First code, when the field keeps its own state.', types: ['string'] },
        { name: 'groupSize', text: 'Splits the cells with a dash: 3 gives 123-456.', types: ['number'] },
        { def: '6', name: 'length', text: 'Number of cells.', types: ['number'] },
        { name: 'onBlur', text: 'Runs when a cell loses focus, also when focus moves to the next cell.', types: ['(event) => void'] },
        { name: 'onComplete', text: 'Runs when every cell is filled.', types: ['(value: string) => void'] },
        { name: 'onFocus', text: 'Runs when a cell gets focus.', types: ['(event) => void'] },
        { name: 'onKeyDown', text: 'Runs on each key press in a cell.', types: ['(event) => void'] },
        { name: 'onValueChange', text: 'Runs with the code on each change.', types: ['(value: string) => void'] },
        { def: "'numeric'", name: 'pattern', text: 'Characters accepted. Letters are upper-cased.', types: ["'numeric'", "'alphanumeric'"] },
        { name: 'value', text: 'Controls the code.', types: ['string'] }
      ], ['autoComplete', 'onBlur', 'onFocus', 'onKeyDown', 'placeholder']),
      'Also exported as InputOTP. ref points to the first cell. name submits the code through a hidden input.'
    )
  ],
  donts: ['Use it for passwords.'],
  dos: ['Submit automatically when the code is complete.'],
  examples: [
    {
      title: 'Six digits',
      code: { rust: sixDigitsRust, tsx: sixDigitsTsx },
      component: SixDigits,
      text: 'The default: six cells for numbers.'
    },
    {
      title: 'Length, groups and letters',
      code: { rust: lengthGroupsAndLettersRust, tsx: lengthGroupsAndLettersTsx },
      component: LengthGroupsAndLetters,
      text: 'Set the number of cells, split them with a dash or accept letters.'
    },
    {
      title: 'When the code is complete',
      code: { rust: whenTheCodeIsCompleteRust, tsx: whenTheCodeIsCompleteTsx },
      component: WhenTheCodeIsComplete,
      text: 'Send the code as soon as the last cell is filled.'
    },
    {
      title: 'Error, locked and disabled',
      code: { rust: errorLockedAndDisabledRust, tsx: errorLockedAndDisabledTsx },
      component: ErrorLockedAndDisabled,
      text: 'A locked code keeps focus and ignores typing and paste.'
    }
  ],
  instead: [
    { name: 'Input', text: 'A code of unknown length, or a password.' },
    { name: 'InputMask', text: 'A number with a fixed pattern, such as a CPF.' }
  ],
  keyboard: [
    { keys: ['Backspace'], text: 'Removes the character of the cell, or goes back and removes the one before.' },
    { keys: ['Left', 'Right'], text: 'Moves between the cells, never past the first empty one.' },
    { keys: ['Tab'], text: 'Moves forward up to the first empty cell, then leaves the field.' },
    { keys: ['Shift+Tab'], text: 'Moves back, and out of the field from the first cell.' },
    { keys: ['Ctrl+V', 'Cmd+V'], text: 'Pastes the code across the cells.' }
  ],
  playground,
  summary: 'One square cell for each character of a verification code.'
}

export default page
