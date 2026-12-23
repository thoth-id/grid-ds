import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import ErrorsAndRequired from '../../../examples/input/errors_and_required'
import errorsAndRequiredRust from '../../../examples/input/errors_and_required.rs?raw'
import errorsAndRequiredTsx from '../../../examples/input/errors_and_required.tsx?raw'
import LabelAndHint from '../../../examples/input/label_and_hint'
import labelAndHintRust from '../../../examples/input/label_and_hint.rs?raw'
import labelAndHintTsx from '../../../examples/input/label_and_hint.tsx?raw'
import LockedAndDisabled from '../../../examples/input/locked_and_disabled'
import lockedAndDisabledRust from '../../../examples/input/locked_and_disabled.rs?raw'
import lockedAndDisabledTsx from '../../../examples/input/locked_and_disabled.tsx?raw'
import { playground } from './playground'
import PrefixAndSuffix from '../../../examples/input/prefix_and_suffix'
import prefixAndSuffixRust from '../../../examples/input/prefix_and_suffix.rs?raw'
import prefixAndSuffixTsx from '../../../examples/input/prefix_and_suffix.tsx?raw'
import Sizes from '../../../examples/input/sizes'
import sizesRust from '../../../examples/input/sizes.rs?raw'
import sizesTsx from '../../../examples/input/sizes.tsx?raw'
import Variations from '../../../examples/input/variations'
import variationsRust from '../../../examples/input/variations.rs?raw'
import variationsTsx from '../../../examples/input/variations.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { InputEmailProps, InputProps, InputTelProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputProps>(
      'Input',
      withFieldRows([
        { def: "''", name: 'defaultValue', text: 'First text, when the field keeps its own state.', types: ['string'] },
        { name: 'maxLength', text: 'Most characters. Also a Form rule.', types: ['number'] },
        { name: 'minLength', text: 'Fewest characters. A Form rule.', types: ['number'] },
        { name: 'onChange', text: 'The native change event.', types: ['(event) => void'] },
        { name: 'onValueChange', text: 'Runs with the new text.', types: ['(value: string) => void'] },
        { name: 'prefix', text: 'Text or a node joined to the left of the box.', types: ['ReactNode'] },
        { name: 'suffix', text: 'Text or a node joined to the right of the box.', types: ['ReactNode'] },
        { name: 'value', text: 'Controls the text.', types: ['string'] }
      ]),
      'ref points to the native input. Input.Password, Input.Search, Input.TextArea and Input.Url take these props too, except that Input.TextArea has no prefix or suffix and Input.Url has no maxLength or minLength.'
    ),
    apiPart<InputEmailProps>('Input.Email', [
      { def: 'false', name: 'multiple', text: 'Accepts a list of addresses separated by commas.', types: ['boolean'] }
    ], 'Takes the Input props except maxLength and minLength.'),
    apiPart<InputTelProps>(
      'Input.Tel',
      [
        { def: "'phone'", name: 'mask', text: 'Replaces the Brazilian phone mask.', types: ['mask'] },
        { def: 'false', name: 'showCountryCode', text: 'Shows +55 as a fixed prefix.', types: ['boolean'] }
      ],
      'The value is the digits only.'
    )
  ],
  donts: ['Use the placeholder as the label.', 'Use readOnly for a fixed value: use locked.'],
  dos: ['Write errors that say what to do.', 'Put an action next to the field with Group.'],
  examples: [
    {
      title: 'Label and hint',
      code: { rust: labelAndHintRust, tsx: labelAndHintTsx },
      component: LabelAndHint,
      text: 'A label names the field. The hint explains what the value is for.'
    },
    {
      title: 'Variations',
      code: { rust: variationsRust, tsx: variationsTsx },
      component: Variations,
      text: 'Email, password, search and text area add their own keyboard, button or check.'
    },
    {
      title: 'Prefix and suffix',
      code: { rust: prefixAndSuffixRust, tsx: prefixAndSuffixTsx },
      component: PrefixAndSuffix,
      text: 'Joins a unit, a currency or a protocol to the box.'
    },
    {
      title: 'Errors and required',
      code: { rust: errorsAndRequiredRust, tsx: errorsAndRequiredTsx },
      component: ErrorsAndRequired,
      text: 'Write an error that says what to do. It replaces the hint.'
    },
    {
      title: 'Locked and disabled',
      code: { rust: lockedAndDisabledRust, tsx: lockedAndDisabledTsx },
      component: LockedAndDisabled,
      text: 'A locked field keeps focus and can be copied. A disabled field cannot.'
    },
    {
      title: 'Sizes',
      code: { rust: sizesRust, tsx: sizesTsx },
      component: Sizes,
      text: 'Leave size out to follow the density. Set it only to match a neighbour.'
    }
  ],
  instead: [
    { name: 'InputNumber', text: 'Quantities and money, with steps.' },
    { name: 'InputMask', text: 'A fixed pattern, such as CPF, CNPJ or CEP.' },
    { name: 'CodeEditor', text: 'Code or config text.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves focus to and from the field.' },
    { keys: ['Esc'], text: 'Input.Search: clears the text.' },
    { keys: ['Enter'], text: 'Submits the surrounding form.' }
  ],
  mouse: [
    { gesture: ['Drag'], target: 'the bottom corner', text: 'Changes the height of Input.TextArea.' }
  ],
  playground,
  summary: 'A text field with label, hint and error built in. Every other kind of field is a variation, such as Input.Email.'
}

export default page
