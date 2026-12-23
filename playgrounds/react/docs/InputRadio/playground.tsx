import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

interface InputRadioValues {
  descriptions: boolean
  disabled: boolean
  label: string
  layout: 'cells' | 'list'
  locked: boolean
  orientation: 'horizontal' | 'vertical'
}

const INITIAL: InputRadioValues = {
  descriptions: false,
  disabled: false,
  label: 'Delivery',
  layout: 'list',
  locked: false,
  orientation: 'vertical'
}

const OPTIONS = [
  { description: 'Three to five days.', label: 'Standard', value: 'standard' },
  { description: 'The next day.', label: 'Express', value: 'express' },
  { description: 'At the counter.', label: 'Pickup', value: 'pickup' }
]

function getOptions(hasDescriptions: boolean): { description?: string, label: string, value: string }[] {
  return OPTIONS.map(({ description, ...option }) => (hasDescriptions ? { description, ...option } : option))
}

function getCode(values: InputRadioValues): string {
  const isRow = values.layout === 'list' && values.orientation === 'horizontal'
  const props = [
    'defaultValue="standard"',
    values.disabled && 'disabled',
    values.label !== '' && formatAttribute('label', values.label),
    values.layout === 'cells' && 'layout="cells"',
    values.locked && 'locked',
    'options={DELIVERY}',
    isRow && 'orientation="horizontal"'
  ].filter((prop) => typeof prop === 'string')
  const rows = getOptions(values.descriptions).map((option) => {
    const description = option.description ? `description: '${option.description}', ` : ''

    return `  { ${description}label: '${option.label}', value: '${option.value}' }`
  })

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    'const DELIVERY = [',
    rows.join(',\n'),
    ']',
    '',
    formatTag('Input.Radio', props, true)
  ].join('\n')
}

function InputRadioPreview(props: { values: InputRadioValues }): ReactElement {
  const {
    descriptions,
    ...rest
  } = props.values

  return (
    <div style={{ width: rest.layout === 'cells' ? 420 : 320 }}>
      <Input.Radio
        {...rest}
        defaultValue={'standard'}
        options={getOptions(descriptions)}
      />
    </div>
  )
}

export const playground = definePlayground<InputRadioValues>({
  controls: [
    { name: 'layout', options: ['list', 'cells'], type: 'segmented' },
    {
      name: 'orientation',
      options: ['vertical', 'horizontal'],
      type: 'select',
      isDisabled: (values) => values.layout === 'cells'
    },
    { name: 'descriptions', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputRadioPreview,
  code: getCode
})
