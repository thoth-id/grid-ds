import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { InputSwitchProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type InputSwitchValues = Required<Pick<InputSwitchProps, 'disabled' | 'locked'>> & {
  hint: string
  label: string
  value: boolean
}

const INITIAL: InputSwitchValues = {
  disabled: false,
  hint: '',
  label: 'Email notifications',
  locked: false,
  value: true
}

function getCode(values: InputSwitchValues): string {
  const props = [
    values.label === '' && 'aria-label="Setting"',
    values.value && 'defaultValue',
    values.disabled && 'disabled',
    values.hint !== '' && formatAttribute('hint', values.hint),
    values.label !== '' && formatAttribute('label', values.label),
    values.locked && 'locked'
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    formatTag('Input.Switch', props, true)
  ].join('\n')
}

function InputSwitchPreview(props: { values: InputSwitchValues }): ReactElement {
  const {
    value,
    ...rest
  } = props.values

  return (
    <Input.Switch
      {...rest}
      key={String(value)}
      aria-label={rest.label ? undefined : 'Setting'}
      defaultValue={value}
    />
  )
}

export const playground = definePlayground<InputSwitchValues>({
  controls: [
    { name: 'value', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' },
    { isContent: true, name: 'hint', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputSwitchPreview,
  code: getCode
})
