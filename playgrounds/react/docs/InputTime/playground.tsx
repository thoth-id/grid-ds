import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { InputSize, InputTimeProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type InputTimeValues = Required<Pick<InputTimeProps, 'disabled' | 'locked'>> & {
  label: string
  limits: boolean
  placeholder: string
  size: InputSize
  step: '5' | '15' | '30'
}

const INITIAL: InputTimeValues = {
  disabled: false,
  label: 'Start',
  limits: false,
  locked: false,
  placeholder: '',
  size: 'md',
  step: '15'
}

function getCode(values: InputTimeValues): string {
  const props = [
    values.label === '' && 'aria-label="Start"',
    'defaultValue="09:30"',
    values.disabled && 'disabled',
    values.label !== '' && formatAttribute('label', values.label),
    values.locked && 'locked',
    values.limits && 'max="18:00"',
    values.limits && 'min="09:00"',
    values.placeholder !== '' && formatAttribute('placeholder', values.placeholder),
    values.size !== 'md' && `size="${values.size}"`,
    values.step !== '15' && `step={${values.step}}`
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    formatTag('Input.Time', props, true)
  ].join('\n')
}

function InputTimePreview(props: { values: InputTimeValues }): ReactElement {
  const {
    label,
    limits,
    placeholder,
    step,
    ...rest
  } = props.values

  return (
    <div style={{ width: 200 }}>
      <Input.Time
        {...rest}
        aria-label={label === '' ? 'Start' : undefined}
        defaultValue={'09:30'}
        label={label || undefined}
        max={limits ? '18:00' : undefined}
        min={limits ? '09:00' : undefined}
        placeholder={placeholder || undefined}
        step={Number(step)}
      />
    </div>
  )
}

export const playground = definePlayground<InputTimeValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'step', options: ['5', '15', '30'], type: 'segmented' },
    { name: 'limits', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' },
    { isContent: true, name: 'placeholder', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputTimePreview,
  code: getCode
})
