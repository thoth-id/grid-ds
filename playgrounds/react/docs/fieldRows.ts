import type { ApiRow } from '../src/page'

type FieldRowName =
  | 'aria-label'
  | 'autoComplete'
  | 'autoFocus'
  | 'className'
  | 'data-testid'
  | 'disabled'
  | 'error'
  | 'hint'
  | 'id'
  | 'label'
  | 'locked'
  | 'name'
  | 'nativeProps'
  | 'onBlur'
  | 'onFocus'
  | 'onKeyDown'
  | 'placeholder'
  | 'required'
  | 'size'
  | 'style'
  | 'validate'

/** The error and size rows of the variations without a box to draw them on: Checkbox, Radio and Switch. */
export const CHOICE_ROWS: ApiRow<'error' | 'size'>[] = [
  { name: 'error', text: 'Replaces the hint with danger text and sets aria-invalid.', types: ['ReactNode'] },
  {
    def: "'md'",
    name: 'size',
    text: 'sm makes the text smaller. lg changes nothing.',
    types: ["'sm'", "'md'", "'lg'"]
  }
]

/**
 * The rows of a variation in alphabetical order: its own and the ones every Input variation shares,
 * without the shared ones it describes itself or does not have.
 */
export function withFieldRows<Own extends string, Omitted extends FieldRowName = never>(
  own: ApiRow<Own>[],
  omitted: Omitted[] = []
): ApiRow<Own | Exclude<FieldRowName, Omitted>>[] {
  const rows: ApiRow<FieldRowName>[] = [
    { name: 'aria-label', text: 'Names the field when it has no visible label.', types: ['string'] },
    { name: 'autoComplete', text: 'Native autofill hint.', types: ['string'] },
    { name: 'autoFocus', text: 'Takes focus when it mounts.', types: ['boolean'] },
    { name: 'className', text: 'Goes to the outer wrapper.', types: ['string'] },
    { name: 'data-testid', text: 'Goes to the field element.', types: ['string'] },
    { def: 'false', name: 'disabled', text: 'Faded, not focusable and not submitted.', types: ['boolean'] },
    {
      name: 'error',
      text: 'Replaces the hint, turns the border danger and sets aria-invalid.',
      types: ['ReactNode']
    },
    { name: 'hint', text: 'Help text under the field.', types: ['ReactNode'] },
    { name: 'id', text: 'Id of the field element. Generated when left out.', types: ['string'] },
    { name: 'label', text: 'Label of the field.', types: ['ReactNode'] },
    {
      def: 'false',
      name: 'locked',
      text: 'The value cannot change, but the field keeps focus and is submitted.',
      types: ['boolean']
    },
    { name: 'name', text: 'Binds the field to a Form and to a plain HTML form.', types: ['string'] },
    {
      name: 'nativeProps',
      text: 'Rare native attributes. It never repeats a top-level prop.',
      types: ['object']
    },
    { name: 'onBlur', text: 'Runs when the field loses focus.', types: ['(event) => void'] },
    { name: 'onFocus', text: 'Runs when the field gets focus.', types: ['(event) => void'] },
    { name: 'onKeyDown', text: 'Runs on each key press.', types: ['(event) => void'] },
    { name: 'placeholder', text: 'Shown while the field is empty.', types: ['string'] },
    { def: 'false', name: 'required', text: 'Marks the field as required.', types: ['boolean'] },
    {
      def: "'md'",
      name: 'size',
      text: 'Height and text size. The density changes what md means.',
      types: ["'sm'", "'md'", "'lg'"]
    },
    { name: 'style', text: 'Goes to the outer wrapper.', types: ['CSSProperties'] },
    {
      name: 'validate',
      text: 'Inside a Form, with a name: returns the error message, or nothing when valid. May be async.',
      types: ['(value, values) => string | undefined']
    }
  ]
  const skipped: FieldRowName[] = omitted

  const shared = rows.filter(
    (row): row is ApiRow<Exclude<FieldRowName, Omitted>> => !skipped.includes(row.name)
  )

  return [...own, ...shared].sort((a, b) => a.name.localeCompare(b.name))
}
