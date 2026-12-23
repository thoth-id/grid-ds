import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { InputMultiSelectProps, InputSize } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type InputMultiSelectValues = Required<Pick<InputMultiSelectProps, 'creatable' | 'disabled' | 'locked'>> & {
  label: string
  max: '2' | '3' | 'none'
  placeholder: string
  size: InputSize
}

const OPTIONS = [
  { value: 'design', label: 'Design' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'finance', label: 'Finance' },
  { value: 'legal', label: 'Legal' }
]

const INITIAL: InputMultiSelectValues = {
  creatable: false,
  disabled: false,
  label: 'Teams',
  locked: false,
  max: 'none',
  placeholder: 'Add a team',
  size: 'md'
}

function getCode(values: InputMultiSelectValues): string {
  const props = [
    values.label === '' && 'aria-label="Teams"',
    values.creatable && 'creatable',
    values.disabled && 'disabled',
    values.label !== '' && formatAttribute('label', values.label),
    values.locked && 'locked',
    values.max !== 'none' && `max={${values.max}}`,
    'options={teams}',
    values.placeholder !== '' && formatAttribute('placeholder', values.placeholder),
    values.size !== 'md' && `size="${values.size}"`
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    'const teams = [',
    ...OPTIONS.map((option) => `  { value: '${option.value}', label: '${option.label}' },`),
    ']',
    '',
    formatTag('Input.MultiSelect', props, true)
  ].join('\n')
}

function InputMultiSelectPreview(props: { values: InputMultiSelectValues }): ReactElement {
  const {
    label,
    max,
    placeholder,
    ...rest
  } = props.values

  return (
    <div style={{ width: 320 }}>
      <Input.MultiSelect
        {...rest}
        aria-label={label === '' ? 'Teams' : undefined}
        label={label || undefined}
        max={max === 'none' ? undefined : Number(max)}
        options={OPTIONS}
        placeholder={placeholder || undefined}
      />
    </div>
  )
}

export const playground = definePlayground<InputMultiSelectValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'max', options: ['none', '2', '3'], type: 'segmented' },
    { name: 'creatable', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' },
    { isContent: true, name: 'placeholder', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputMultiSelectPreview,
  code: getCode
})
