import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { InputDateRangeProps, InputSize } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type InputDateRangeValues = Required<Pick<InputDateRangeProps, 'disabled' | 'locked'>> & {
  label: string
  limits: boolean
  locale: 'en-US' | 'pt-BR'
  placeholder: string
  presets: boolean
  size: InputSize
  weekStart: 'monday' | 'sunday'
}

const PERIOD = { start: '2026-12-10', end: '2026-12-18' }

const INITIAL: InputDateRangeValues = {
  disabled: false,
  label: 'Report period',
  limits: false,
  locale: 'en-US',
  locked: false,
  placeholder: '',
  presets: true,
  size: 'md',
  weekStart: 'sunday'
}

function getCode(values: InputDateRangeValues): string {
  const props = [
    values.label === '' && 'aria-label="Report period"',
    "defaultValue={{ start: '2026-12-10', end: '2026-12-18' }}",
    values.disabled && 'disabled',
    values.label !== '' && formatAttribute('label', values.label),
    values.locale !== 'en-US' && `locale="${values.locale}"`,
    values.locked && 'locked',
    values.limits && 'max="2026-12-24"',
    values.limits && 'min="2026-12-01"',
    values.placeholder !== '' && formatAttribute('placeholder', values.placeholder),
    !values.presets && 'presets={false}',
    values.size !== 'md' && `size="${values.size}"`,
    values.weekStart === 'monday' && 'weekStart={1}'
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    formatTag('Input.DateRange', props, true)
  ].join('\n')
}

function InputDateRangePreview(props: { values: InputDateRangeValues }): ReactElement {
  const {
    label,
    limits,
    placeholder,
    presets,
    weekStart,
    ...rest
  } = props.values

  return (
    <div style={{ width: 320 }}>
      <Input.DateRange
        {...rest}
        key={String(limits)}
        aria-label={label === '' ? 'Report period' : undefined}
        defaultValue={PERIOD}
        label={label || undefined}
        max={limits ? '2026-12-24' : undefined}
        min={limits ? '2026-12-01' : undefined}
        placeholder={placeholder || undefined}
        presets={presets ? undefined : false}
        weekStart={weekStart === 'monday' ? 1 : 0}
      />
    </div>
  )
}

export const playground = definePlayground<InputDateRangeValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'locale', options: ['en-US', 'pt-BR'], type: 'segmented' },
    { name: 'weekStart', options: ['sunday', 'monday'], type: 'segmented' },
    { name: 'presets', type: 'switch' },
    { name: 'limits', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' },
    { isContent: true, name: 'placeholder', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputDateRangePreview,
  code: getCode
})
