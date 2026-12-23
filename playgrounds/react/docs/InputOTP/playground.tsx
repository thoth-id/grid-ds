import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { InputOTPProps, InputSize } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type InputOTPValues = Required<Pick<InputOTPProps, 'disabled' | 'locked' | 'pattern'>> & {
  groupSize: '2' | '3' | '4' | 'none'
  label: string
  length: '4' | '6' | '8'
  size: InputSize
}

const INITIAL: InputOTPValues = {
  disabled: false,
  groupSize: 'none',
  label: 'Verification code',
  length: '6',
  locked: false,
  pattern: 'numeric',
  size: 'md'
}

function getCode(values: InputOTPValues): string {
  const props = [
    values.disabled && 'disabled',
    values.groupSize !== 'none' && `groupSize={${values.groupSize}}`,
    values.label !== '' && formatAttribute('label', values.label),
    values.length !== '6' && `length={${values.length}}`,
    values.locked && 'locked',
    values.pattern !== 'numeric' && `pattern="${values.pattern}"`,
    values.size !== 'md' && `size="${values.size}"`
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    formatTag('Input.OTP', props, true)
  ].join('\n')
}

function InputOTPPreview(props: { values: InputOTPValues }): ReactElement {
  const {
    groupSize,
    label,
    length,
    ...rest
  } = props.values

  return (
    <Input.OTP
      {...rest}
      key={`${length}-${rest.pattern}`}
      groupSize={groupSize === 'none' ? undefined : Number(groupSize)}
      label={label || undefined}
      length={Number(length)}
    />
  )
}

export const playground = definePlayground<InputOTPValues>({
  controls: [
    { name: 'length', options: ['4', '6', '8'], type: 'segmented' },
    { name: 'groupSize', options: ['none', '2', '3', '4'], type: 'segmented' },
    { name: 'pattern', options: ['numeric', 'alphanumeric'], type: 'select' },
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputOTPPreview,
  code: getCode
})
