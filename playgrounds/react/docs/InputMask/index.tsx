import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import CpfCnpjAndCep from '../../../examples/input_mask/cpf_cnpj_and_cep'
import cpfCnpjAndCepRust from '../../../examples/input_mask/cpf_cnpj_and_cep.rs?raw'
import cpfCnpjAndCepTsx from '../../../examples/input_mask/cpf_cnpj_and_cep.tsx?raw'
import AMaskOfTheApp from '../../../examples/input_mask/a_mask_of_the_app'
import aMaskOfTheAppRust from '../../../examples/input_mask/a_mask_of_the_app.rs?raw'
import aMaskOfTheAppTsx from '../../../examples/input_mask/a_mask_of_the_app.tsx?raw'
import AOneOffMask from '../../../examples/input_mask/a_one_off_mask'
import aOneOffMaskRust from '../../../examples/input_mask/a_one_off_mask.rs?raw'
import aOneOffMaskTsx from '../../../examples/input_mask/a_one_off_mask.tsx?raw'
import TheRawValue from '../../../examples/input_mask/the_raw_value'
import theRawValueRust from '../../../examples/input_mask/the_raw_value.rs?raw'
import theRawValueTsx from '../../../examples/input_mask/the_raw_value.tsx?raw'
import ErrorLockedAndDisabled from '../../../examples/input_mask/error_locked_and_disabled'
import errorLockedAndDisabledRust from '../../../examples/input_mask/error_locked_and_disabled.rs?raw'
import errorLockedAndDisabledTsx from '../../../examples/input_mask/error_locked_and_disabled.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { InputMaskProps, MaskDefinition } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputMaskProps>(
      'Input.Mask',
      withFieldRows([
        { name: 'defaultValue', text: 'First raw value, without separators.', types: ['string'] },
        { name: 'mask', text: 'A registered name, then a preset (cpf, cnpj, phone, cep), then a one-off mask: 0 digit, A letter, * letter or digit.', types: ['InputMaskName', 'string', '(raw) => string'] },
        { name: 'onChange', text: 'The native change event.', types: ['(event) => void'] },
        { name: 'onValueChange', text: 'Runs with the raw value, without separators.', types: ['(raw: string) => void'] },
        { name: 'prefix', text: 'Text or a node joined to the left of the box.', types: ['ReactNode'] },
        { name: 'sanitize', text: 'Rewrites the typed or pasted text before it is masked.', types: ['(text, pasted) => string'] },
        { name: 'suffix', text: 'Text or a node joined to the right of the box.', types: ['ReactNode'] },
        { def: 'false', name: 'uppercase', text: 'Upper-cases every letter typed. The cnpj preset already does.', types: ['boolean'] },
        { name: 'value', text: 'Controls the raw value.', types: ['string'] }
      ]),
      'Also exported as InputMask. ref points to the input. name submits the raw value through a hidden input.'
    ),
    apiPart<MaskDefinition>(
      'defineMasks',
      [
        { name: 'mask', text: 'The pattern. A function picks it from the raw value.', types: ['string', '(raw) => string'] },
        { name: 'placeholder', text: 'Shown while the field is empty.', types: ['string'] },
        { name: 'sanitize', text: 'Rewrites the text before it is masked.', types: ['(text, pasted) => string'] },
        { name: 'tokens', text: 'Extra slot characters, such as H for a hex digit.', types: ['Record<string, RegExp>'] },
        { def: 'false', name: 'uppercase', text: 'Upper-cases every letter typed.', types: ['boolean'] },
        { name: 'validate', text: 'Returns true or the message. Runs on blur and when the field is full.', types: ['(raw, t) => true | string'] }
      ],
      'defineMasks({ name: definition }) types the names. Give the result to GridProvider masks.'
    )
  ],
  donts: ['Put business rules in sanitize; use validate.'],
  dos: ['Store the raw value and format only for display.'],
  examples: [
    {
      title: 'CPF, CNPJ and CEP',
      code: { rust: cpfCnpjAndCepRust, tsx: cpfCnpjAndCepTsx },
      component: CpfCnpjAndCep,
      text: 'The presets set the mask, the placeholder and the check of the digits.'
    },
    {
      title: 'A mask of the app',
      code: { rust: aMaskOfTheAppRust, tsx: aMaskOfTheAppTsx },
      component: AMaskOfTheApp,
      text: 'Define it once with a name, a placeholder and a check.'
    },
    {
      title: 'A one-off mask',
      code: { rust: aOneOffMaskRust, tsx: aOneOffMaskTsx },
      component: AOneOffMask,
      text: 'Write the pattern in place: 0 is a digit, A a letter.'
    },
    {
      title: 'The raw value',
      code: { rust: theRawValueRust, tsx: theRawValueTsx },
      component: TheRawValue,
      text: 'The app keeps the characters without separators and formats them only to show.'
    },
    {
      title: 'Error, locked and disabled',
      code: { rust: errorLockedAndDisabledRust, tsx: errorLockedAndDisabledTsx },
      component: ErrorLockedAndDisabled,
      text: 'The error of the app wins. A locked field shows no validation error.'
    }
  ],
  instead: [
    { name: 'Input', text: 'Free text, or the phone and email fields.' },
    { name: 'InputOTP', text: 'A verification code, one cell per character.' },
    { name: 'InputDate', text: 'A date picked from a calendar.' }
  ],
  keyboard: [
    { keys: ['Backspace'], text: 'Over a separator: removes the character before it.' },
    { keys: ['Delete'], text: 'Before a separator: removes the character after it.' }
  ],
  playground,
  summary: 'A text field that formats what is typed with a mask and can check it, such as a CPF, a CNPJ or a CEP.'
}

export default page
