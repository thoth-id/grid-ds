import { SegmentedControl } from '@thoth-dev/grid-ds'
import { useEffect, useState } from 'react'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

const PERIODS = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
  { label: 'Quarter', value: 'quarter' },
  { label: 'Year', value: 'year' }
]

interface SegmentedControlValues {
  disabled: boolean
  items: '3' | '4' | '5'
  value: 'day' | 'month' | 'quarter' | 'week' | 'year'
}

const INITIAL: SegmentedControlValues = {
  disabled: false,
  items: '3',
  value: 'week'
}

function getItems(values: SegmentedControlValues) {
  const count = Number(values.items)

  return PERIODS.slice(0, count).map((item, index) => ({
    ...item,
    disabled: values.disabled && index === count - 1
  }))
}

// A choice that is not shown, or is disabled, moves to the last enabled item.
function getValue(values: SegmentedControlValues, value: string): string {
  const enabled = getItems(values).filter((item) => !item.disabled)
  const isEnabled = enabled.some((item) => item.value === value)

  return isEnabled ? value : enabled[enabled.length - 1].value
}

function getCode(values: SegmentedControlValues): string {
  const items = getItems(values).map((item) => {
    const disabled = item.disabled ? 'disabled: true, ' : ''

    return `  { ${disabled}label: '${item.label}', value: '${item.value}' }`
  })
  const props = [`defaultValue="${getValue(values, values.value)}"`, 'items={items}', 'label="Period"']

  return `import { SegmentedControl } from '@thoth-dev/grid-ds'

const items = [
${items.join(',\n')}
]

${formatTag('SegmentedControl', props, true)}`
}

// Controlled, so that a choice made in the preview lasts until the value control changes.
function SegmentedControlPreview(props: { values: SegmentedControlValues }): ReactElement {
  const {
    values
  } = props
  const [value, setValue] = useState<string>(values.value)

  useEffect(() => setValue(values.value), [values.value])

  return (
    <SegmentedControl
      items={getItems(values)}
      label={'Period'}
      value={getValue(values, value)}
      onValueChange={setValue}
    />
  )
}

export const playground = definePlayground<SegmentedControlValues>({
  controls: [
    { name: 'value', options: ['day', 'week', 'month', 'quarter', 'year'], type: 'select' },
    { name: 'items', options: ['3', '4', '5'], type: 'segmented' },
    { name: 'disabled', type: 'switch' }
  ],
  initial: INITIAL,
  preview: SegmentedControlPreview,
  code: getCode
})
