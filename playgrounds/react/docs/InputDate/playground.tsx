import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { InputDateProps, InputSize } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type InputDateValues = Required<Pick<InputDateProps, 'disabled' | 'locked'>> & {
  label: string
  limits: boolean
  locale: 'en-US' | 'pt-BR'
  placeholder: string
  size: InputSize
  weekStart: 'monday' | 'sunday'
}

const INITIAL: InputDateValues = {
  disabled: false,
  label: 'Due date',
  limits: false,
  locale: 'en-US',
  locked: false,
  placeholder: '',
  size: 'md',
  weekStart: 'sunday'
}

function getCode(values: InputDateValues): string {
  const props = [
    'defaultValue="2026-12-18"',
    values.disabled && 'disabled',
    values.label !== '' && formatAttribute('label', values.label),
    values.locale !== 'en-US' && `locale="${values.locale}"`,
    values.locked && 'locked',
    values.limits && 'max="2026-12-24"',
    values.limits && 'min="2026-12-10"',
    values.placeholder !== '' && formatAttribute('placeholder', values.placeholder),
    values.size !== 'md' && `size="${values.size}"`,
    values.weekStart === 'monday' && 'weekStart={1}'
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    formatTag('Input.Date', props, true)
  ].join('\n')
}

function InputDatePreview(props: { values: InputDateValues }): ReactElement {
  const {
    limits,
    placeholder,
    weekStart,
    ...rest
  } = props.values

  return (
    <div style={{ width: 280 }}>
      <Input.Date
        {...rest}
        defaultValue={'2026-12-18'}
        max={limits ? '2026-12-24' : undefined}
        min={limits ? '2026-12-10' : undefined}
        placeholder={placeholder || undefined}
        weekStart={weekStart === 'monday' ? 1 : 0}
      />
    </div>
  )
}

export const playground = definePlayground<InputDateValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'locale', options: ['en-US', 'pt-BR'], type: 'segmented' },
    { name: 'weekStart', options: ['sunday', 'monday'], type: 'segmented' },
    { name: 'limits', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' },
    { isContent: true, name: 'placeholder', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputDatePreview,
  code: getCode
})
