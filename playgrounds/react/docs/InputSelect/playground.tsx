import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { InputOption, InputSelectProps, InputSize } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type InputSelectValues = Required<Pick<InputSelectProps, 'disabled' | 'locked' | 'native'>> & {
  error: string
  label: string
  placeholder: string
  size: InputSize
}

const INITIAL: InputSelectValues = {
  disabled: false,
  error: '',
  label: 'Plan',
  locked: false,
  native: false,
  placeholder: 'Choose a plan',
  size: 'md'
}

const PLANS: InputOption[] = [
  { label: 'Free', value: 'free' },
  { label: 'Pro', value: 'pro' },
  { label: 'Team', value: 'team' },
  { label: 'Business', value: 'business' }
]

function getCode(values: InputSelectValues): string {
  const props = [
    values.disabled && 'disabled',
    values.error !== '' && formatAttribute('error', values.error),
    values.label !== '' && formatAttribute('label', values.label),
    values.locked && 'locked',
    values.native && 'native',
    'options={PLANS}',
    values.placeholder !== '' && formatAttribute('placeholder', values.placeholder),
    values.size !== 'md' && `size="${values.size}"`
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    'const PLANS = [',
    PLANS.map((plan) => `  { label: '${plan.label}', value: '${plan.value}' }`).join(',\n'),
    ']',
    '',
    formatTag('Input.Select', props, true)
  ].join('\n')
}

function InputSelectPreview(props: { values: InputSelectValues }): ReactElement {
  const {
    native,
    ...rest
  } = props.values

  return (
    <div style={{ width: 280 }}>
      {native ? (
        <Input.Select
          {...rest}
          native
          options={PLANS}
        />
      ) : (
        <Input.Select
          {...rest}
          options={PLANS}
        />
      )}
    </div>
  )
}

export const playground = definePlayground<InputSelectValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'native', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' },
    { isContent: true, name: 'placeholder', type: 'text' },
    { isContent: true, name: 'error', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputSelectPreview,
  code: getCode
})
