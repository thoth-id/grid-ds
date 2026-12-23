import { apiPart } from '../../src/page'
import ValidateAndSubmit from '../../../examples/form/validate_and_submit'
import validateAndSubmitRust from '../../../examples/form/validate_and_submit.rs?raw'
import validateAndSubmitTsx from '../../../examples/form/validate_and_submit.tsx?raw'
import RulesAcrossFields from '../../../examples/form/rules_across_fields'
import rulesAcrossFieldsRust from '../../../examples/form/rules_across_fields.rs?raw'
import rulesAcrossFieldsTsx from '../../../examples/form/rules_across_fields.tsx?raw'
import ACheckThatWaits from '../../../examples/form/a_check_that_waits'
import aCheckThatWaitsRust from '../../../examples/form/a_check_that_waits.rs?raw'
import aCheckThatWaitsTsx from '../../../examples/form/a_check_that_waits.tsx?raw'
import ServerErrors from '../../../examples/form/server_errors'
import serverErrorsRust from '../../../examples/form/server_errors.rs?raw'
import serverErrorsTsx from '../../../examples/form/server_errors.tsx?raw'
import ADynamicList from '../../../examples/form/a_dynamic_list'
import aDynamicListRust from '../../../examples/form/a_dynamic_list.rs?raw'
import aDynamicListTsx from '../../../examples/form/a_dynamic_list.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { FormKit, FormLooseComponent, FormProps, FormRules, FormState, FormSubmitProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<FormKit<object>>(
      'createForm(schema)',
      [
        { name: 'Error', text: 'The message of the whole form, where you place it.', types: ['component'] },
        { name: 'Form', text: 'The form. Takes the props above.', types: ['component'] },
        { name: 'Input', text: 'Input and every Input variation, with name limited to the schema.', types: ['component'] },
        { name: 'List', text: 'Repeats its children once per item.', types: ['component'] },
        { name: 'Reset', text: 'Returns every field to initialValues.', types: ['component'] },
        { name: 'Scope', text: 'Groups fields under a prefix.', types: ['component'] },
        { name: 'Submit', text: 'The primary submit button.', types: ['component'] },
        { name: 'useField', text: 'Binds a control of your own.', types: ['(name, options)'] }
      ],
      'The schema is an object, JSON or a Standard Schema such as zod. Without one, use Form with the same parts.'
    ),
    apiPart<FormProps>(
      'kit.Form',
      [
        { name: 'children', text: 'The fields and parts.', types: ['ReactNode'] },
        { name: 'initialValues', text: 'Starting values, shaped like the submitted ones. Any part may be left out.', types: ['object'] },
        { name: 'onSubmit', text: 'Runs when every field is valid. Return or throw { fieldErrors, formError } for server errors.', types: ['(values, helpers) => void | Promise'] },
        { name: 'validate', text: 'Checks across fields, as { path: message }. Runs on every change, so keep it synchronous.', types: ['(values) => Record<string, string> | void'] },
        { def: '300', name: 'validateDelay', text: 'Milliseconds to wait before an async rule runs after typing.', types: ['number'] }
      ],
      'Other props go to the form element, which is noValidate.'
    ),
    apiPart<FormRules>(
      'Field rules',
      [
        { name: 'email', text: 'Checks an email address. A string is the message.', types: ['boolean | string'] },
        { name: 'max', text: 'Highest number or latest ISO date.', types: ['number | string'] },
        { name: 'maxLength', text: 'Most characters or items.', types: ['number'] },
        { name: 'min', text: 'Lowest number or first ISO date.', types: ['number | string'] },
        { name: 'minLength', text: 'Fewest characters or items.', types: ['number'] },
        { name: 'pattern', text: 'A regular expression the text must match.', types: ['RegExp | string'] },
        { name: 'required', text: 'Empty text, null, false and empty lists fail.', types: ['boolean | string'] },
        { name: 'validate', text: 'Your own check. May return a promise; Checking... shows meanwhile.', types: ['(value, values) => string | undefined'] }
      ],
      'Set them on a field or in the schema. The field wins.'
    ),
    apiPart<Parameters<FormLooseComponent['Scope']>[0]>(
      'kit.Scope',
      [
        { name: 'children', text: 'The fields of the group.', types: ['ReactNode', '(scope) => ReactNode'] },
        { name: 'name', text: 'Prefix of the fields: cidade inside endereco is endereco.cidade.', types: ['string'] }
      ]
    ),
    apiPart<Parameters<FormLooseComponent['List']>[0]>(
      'kit.List',
      [
        { name: 'add', text: 'Label of the add button, or a function that draws your own.', types: ['ReactNode', '(add, state) => ReactNode'] },
        { name: 'children', text: 'One item. item has index, count, remove and move(to).', types: ['ReactNode', '(scope, item) => ReactNode'] },
        { name: 'max', text: 'Most items.', types: ['number'] },
        { name: 'name', text: 'Path of the list in the values.', types: ['string'] }
      ]
    ),
    apiPart<FormSubmitProps>(
      'kit.Submit and kit.Reset',
      [
        { def: 'Submit or Reset', name: 'children', text: 'Label of the button.', types: ['ReactNode'] },
        { def: 'false', name: 'disabled', text: 'Disabled by the app. The form also disables it while it sends.', types: ['boolean'] }
      ],
      'Both take the other Button props too.'
    ),
    apiPart<FormState>(
      'useForm()',
      [
        { name: 'formError', text: 'The message for the whole form, empty when there is none.', types: ['string'] },
        { name: 'getValues', text: 'The raw values of the mounted fields.', types: ['() => values'] },
        { name: 'reset', text: 'Returns every field to initialValues.', types: ['() => void'] },
        { name: 'setFieldError', text: 'Shows a message under a field.', types: ['(path, message?) => void'] },
        { name: 'setFormError', text: 'Shows a message for the whole form.', types: ['(message?) => void'] },
        { name: 'setValue', text: 'Changes a value.', types: ['(path, value) => void'] },
        { name: 'submit', text: 'Sends the form.', types: ['() => Promise<void>'] },
        { name: 'submitCount', text: 'How many times a submit was tried.', types: ['number'] },
        { name: 'submitting', text: 'True while the form is sent.', types: ['boolean'] }
      ],
      'getValues, reset and the set functions are the helpers passed to onSubmit.'
    )
  ],
  donts: ['Disable submit until the form is valid; people cannot learn what is wrong.'],
  dos: ['Put the submit button last and keep one primary action.'],
  examples: [
    {
      title: 'Validate and submit',
      code: { rust: validateAndSubmitRust, tsx: validateAndSubmitTsx },
      component: ValidateAndSubmit,
      text: 'Errors show on blur after a change and on submit. Three or more get a summary.'
    },
    {
      title: 'Rules across fields',
      code: { rust: rulesAcrossFieldsRust, tsx: rulesAcrossFieldsTsx },
      component: RulesAcrossFields,
      text: 'Compare two fields in one check.'
    },
    {
      title: 'A check that waits',
      code: { rust: aCheckThatWaitsRust, tsx: aCheckThatWaitsTsx },
      component: ACheckThatWaits,
      text: 'Ask the server while the person types.'
    },
    {
      title: 'Server errors',
      code: { rust: serverErrorsRust, tsx: serverErrorsTsx },
      component: ServerErrors,
      text: 'Show what the server refused on the field and on the form.'
    },
    {
      title: 'A dynamic list',
      code: { rust: aDynamicListRust, tsx: aDynamicListTsx },
      component: ADynamicList,
      text: 'Add and remove fields, one group for each item.'
    }
  ],
  instead: [
    { name: 'Field', text: 'The texts around one control.' },
    { name: 'Input', text: 'A single field that needs no form.' }
  ],
  keyboard: [
    { keys: ['Enter'], text: 'In a single-line field: sends the form.' },
    { keys: ['Tab'], text: 'Moves between the fields and buttons.' }
  ],
  summary: 'Fields with rules, errors, a summary and submit, without a wrapper around each field.'
}

export default page
