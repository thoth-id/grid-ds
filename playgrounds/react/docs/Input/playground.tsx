import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { InputProps, InputSize } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type InputValues = Required<Pick<InputProps, 'disabled' | 'locked' | 'required'>> & {
  error: string
  hint: string
  label: string
  placeholder: string
  size: InputSize
}

const INITIAL: InputValues = {
  disabled: false,
  error: '',
  hint: 'Shown on invoices.',
  label: 'Project name',
  locked: false,
  placeholder: 'Q4 report',
  required: false,
  size: 'md'
}

function getCode(values: InputValues): string {
  const props = [
    values.disabled && 'disabled',
    values.error !== '' && formatAttribute('error', values.error),
    values.hint !== '' && formatAttribute('hint', values.hint),
    values.label !== '' && formatAttribute('label', values.label),
    values.locked && 'locked',
    values.placeholder !== '' && formatAttribute('placeholder', values.placeholder),
    values.required && 'required',
    values.size !== 'md' && `size="${values.size}"`
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    formatTag('Input', props, true)
  ].join('\n')
}

function InputPreview(props: { values: InputValues }): ReactElement {
  const {
    values
  } = props

  return (
    <div style={{ width: 280 }}>
      <Input {...values} />
    </div>
  )
}

export const playground = definePlayground<InputValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'required', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' },
    { isContent: true, name: 'placeholder', type: 'text' },
    { isContent: true, name: 'hint', type: 'text' },
    { isContent: true, name: 'error', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputPreview,
  code: getCode
})
