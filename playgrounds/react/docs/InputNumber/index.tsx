import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import AQuantity from '../../../examples/input_number/a_quantity'
import aQuantityRust from '../../../examples/input_number/a_quantity.rs?raw'
import aQuantityTsx from '../../../examples/input_number/a_quantity.tsx?raw'
import ErrorLockedAndDisabled from '../../../examples/input_number/error_locked_and_disabled'
import errorLockedAndDisabledRust from '../../../examples/input_number/error_locked_and_disabled.rs?raw'
import errorLockedAndDisabledTsx from '../../../examples/input_number/error_locked_and_disabled.tsx?raw'
import MoneyInAnotherLocale from '../../../examples/input_number/money_in_another_locale'
import moneyInAnotherLocaleRust from '../../../examples/input_number/money_in_another_locale.rs?raw'
import moneyInAnotherLocaleTsx from '../../../examples/input_number/money_in_another_locale.tsx?raw'
import { playground } from './playground'
import Sizes from '../../../examples/input_number/sizes'
import sizesRust from '../../../examples/input_number/sizes.rs?raw'
import sizesTsx from '../../../examples/input_number/sizes.tsx?raw'
import Units from '../../../examples/input_number/units'
import unitsRust from '../../../examples/input_number/units.rs?raw'
import unitsTsx from '../../../examples/input_number/units.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { InputNumberProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputNumberProps>(
      'Input.Number',
      withFieldRows([
        { name: 'decrementLabel', text: 'Names the minus button. Defaults to the text of GridProvider.', types: ['string'] },
        { def: 'null', name: 'defaultValue', text: 'First number, when the field keeps its own state.', types: ['number | null'] },
        { name: 'incrementLabel', text: 'Names the plus button. Defaults to the text of GridProvider.', types: ['string'] },
        { def: "'en-US'", name: 'locale', text: 'Formats and reads the number. Defaults to the GridProvider locale.', types: ['string'] },
        { name: 'max', text: 'Highest value. Applied on blur and on steps. Also a Form rule.', types: ['number'] },
        { name: 'min', text: 'Lowest value. Applied on blur and on steps. Also a Form rule.', types: ['number'] },
        { name: 'onValueChange', text: 'Runs while typing, without clamping, and on every step.', types: ['(value: number | null) => void'] },
        { name: 'precision', text: 'Fixed decimal places. Defaults to the decimals of step.', types: ['number'] },
        { name: 'prefix', text: 'Text or a node joined before the input.', types: ['ReactNode'] },
        { def: '1', name: 'step', text: 'How much the buttons and arrow keys move the value.', types: ['number'] },
        { name: 'suffix', text: 'Text or a node joined after the input.', types: ['ReactNode'] },
        { name: 'value', text: 'Controls the number. null is empty.', types: ['number | null'] }
      ]),
      'ref points to the input. name submits the plain number through a hidden input.'
    )
  ],
  donts: ['Use it for codes or phone numbers.'],
  dos: ['Set min and max whenever the real limit is known.'],
  examples: [
    {
      title: 'A quantity',
      code: { rust: aQuantityRust, tsx: aQuantityTsx },
      component: AQuantity,
      text: 'Set min and max whenever the real limit is known.'
    },
    {
      title: 'Money in another locale',
      code: { rust: moneyInAnotherLocaleRust, tsx: moneyInAnotherLocaleTsx },
      component: MoneyInAnotherLocale,
      text: 'The locale formats the value and reads what people type.'
    },
    {
      title: 'Units',
      code: { rust: unitsRust, tsx: unitsTsx },
      component: Units,
      text: 'A suffix names the unit of the value.'
    },
    {
      title: 'Error, locked and disabled',
      code: { rust: errorLockedAndDisabledRust, tsx: errorLockedAndDisabledTsx },
      component: ErrorLockedAndDisabled,
      text: 'A locked field ignores typing, steps and keys, but keeps focus.'
    },
    {
      title: 'Sizes',
      code: { rust: sizesRust, tsx: sizesTsx },
      component: Sizes,
      text: 'Leave size out to follow the density.'
    }
  ],
  instead: [
    { name: 'InputSlider', text: 'An approximate number.' },
    { name: 'Input', text: 'Codes and phone numbers, which are text.' },
    { name: 'InputMask', text: 'A fixed pattern, such as CEP.' }
  ],
  keyboard: [
    { keys: ['Up', 'Down'], text: 'Steps the value up or down.' },
    { keys: ['PageUp', 'PageDown'], text: 'Steps by ten.' },
    { keys: ['Home', 'End'], text: 'Jumps to min or max.' },
    { keys: ['Tab'], text: 'Leaves the field. The buttons are not tab stops.' }
  ],
  mouse: [
    { gesture: ['Hold'], target: 'a step button', text: 'Keeps stepping until you let go.' }
  ],
  playground,
  summary: 'A number field with joined minus and plus buttons.'
}

export default page
