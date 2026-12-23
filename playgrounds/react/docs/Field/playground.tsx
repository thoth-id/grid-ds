import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

interface FieldValues {
  error: string
  hint: string
  label: string
}

const INITIAL: FieldValues = {
  error: '',
  hint: 'Shown on invoices.',
  label: 'Project name'
}

function getCode(values: FieldValues): string {
  const props = [
    values.label === '' && 'aria-label="Project name"',
    values.error !== '' && formatAttribute('error', values.error),
    values.hint !== '' && formatAttribute('hint', values.hint),
    values.label !== '' && formatAttribute('label', values.label)
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    formatTag('Input', props, true)
  ].join('\n')
}

function FieldPreview(props: { values: FieldValues }): ReactElement {
  const {
    error,
    hint,
    label
  } = props.values

  return (
    <div style={{ width: 280 }}>
      <Input
        aria-label={label === '' ? 'Project name' : undefined}
        error={error || undefined}
        hint={hint || undefined}
        label={label || undefined}
      />
    </div>
  )
}

export const playground = definePlayground<FieldValues>({
  controls: [
    { isContent: true, name: 'label', type: 'text' },
    { isContent: true, name: 'hint', type: 'text' },
    { isContent: true, name: 'error', type: 'text' }
  ],
  initial: INITIAL,
  preview: FieldPreview,
  code: getCode
})
