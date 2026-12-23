import { apiPart } from '../../src/page'
import LabelHintAndError from '../../../examples/field/label_hint_and_error'
import labelHintAndErrorRust from '../../../examples/field/label_hint_and_error.rs?raw'
import labelHintAndErrorTsx from '../../../examples/field/label_hint_and_error.tsx?raw'
import WithoutAVisibleLabel from '../../../examples/field/without_a_visible_label'
import withoutAVisibleLabelRust from '../../../examples/field/without_a_visible_label.rs?raw'
import withoutAVisibleLabelTsx from '../../../examples/field/without_a_visible_label.tsx?raw'
import YourOwnControlInAForm from '../../../examples/field/your_own_control_in_a_form'
import yourOwnControlInAFormRust from '../../../examples/field/your_own_control_in_a_form.rs?raw'
import yourOwnControlInAFormTsx from '../../../examples/field/your_own_control_in_a_form.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { FieldProps, FieldState, UseFieldOptions } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<FieldProps>(
      'Field texts',
      [
        { name: 'error', text: 'Replaces the hint, turns the border danger and sets aria-invalid.', types: ['ReactNode'] },
        { name: 'hint', text: 'Help text under the control.', types: ['ReactNode'] },
        { name: 'label', text: 'Label above the control.', types: ['ReactNode'] }
      ],
      'React has no Field component: every field takes these three props and draws them the same way.'
    ),
    apiPart<UseFieldOptions<unknown>>(
      'useField(name, options)',
      [
        { name: 'defaultValue', text: 'First value of the field.', types: ['T'] },
        { name: 'id', text: 'Id of the control. Generated when left out.', types: ['string'] },
        { name: 'label', text: 'Name shown in the error summary.', types: ['string'] },
        { def: 'false', name: 'pick', text: 'Shows the error on change instead of on blur, for controls without typing.', types: ['boolean'] },
        { name: 'rules', text: 'required, min, max, minLength, maxLength, email, pattern and validate.', types: ['FormRules'] }
      ],
      'Binds a control of your own to the enclosing Form. Also kit.useField, typed from the schema.'
    ),
    apiPart<FieldState<unknown>>(
      'What useField returns',
      [
        { name: 'checking', text: 'An async rule is running.', types: ['boolean'] },
        { name: 'disabled', text: 'True while the form is sent.', types: ['boolean'] },
        { name: 'error', text: 'The message to show now.', types: ['string | undefined'] },
        { name: 'id', text: 'Give it to the control, so the error summary can focus it.', types: ['string'] },
        { name: 'invalid', text: 'There is an error to show.', types: ['boolean'] },
        { name: 'name', text: 'Full path, with the enclosing Scope and List.', types: ['string'] },
        { name: 'onBlur', text: 'Call it when the control loses focus.', types: ['() => void'] },
        { name: 'setValue', text: 'Call it with each new value.', types: ['(value: T) => void'] },
        { name: 'value', text: 'The value held by the field.', types: ['T'] }
      ]
    )
  ],
  donts: ['Put a second label around a field that already has one.'],
  dos: ['Write an error that says what to do.'],
  examples: [
    {
      title: 'Label, hint and error',
      code: { rust: labelHintAndErrorRust, tsx: labelHintAndErrorTsx },
      component: LabelHintAndError,
      text: 'The error takes the place of the hint.'
    },
    {
      title: 'Without a visible label',
      code: { rust: withoutAVisibleLabelRust, tsx: withoutAVisibleLabelTsx },
      component: WithoutAVisibleLabel,
      text: 'Give the control an accessible name.'
    },
    {
      title: 'Your own control in a form',
      code: { rust: yourOwnControlInAFormRust, tsx: yourOwnControlInAFormTsx },
      component: YourOwnControlInAForm,
      text: 'Bind it to a form and show its error under it.'
    }
  ],
  instead: [
    { name: 'Form', text: 'Rules, errors and submit for a whole form.' },
    { name: 'Input', text: 'A text field, which draws these texts itself.' }
  ],
  playground,
  summary: 'The label, hint and error around a control.'
}

export default page
