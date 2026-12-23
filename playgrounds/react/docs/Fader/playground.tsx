import { Fader } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { FaderProps, MeterValue } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type FaderValues = {
  disabled: boolean
  label: string
  meter: 'mono' | 'none' | 'stereo'
  orientation: NonNullable<FaderProps['orientation']>
  showValue: boolean
  unit: NonNullable<FaderProps['unit']>
}

const METERS: Record<FaderValues['meter'], MeterValue | undefined> = {
  mono: -18,
  none: undefined,
  stereo: [-14, -20]
}

function getFirstValue(unit: FaderValues['unit']): number {
  return unit === 'percent' ? 60 : -4
}

function getCode(values: FaderValues): string {
  const meter = METERS[values.meter]
  const props = [
    `defaultValue={${getFirstValue(values.unit)}}`,
    values.disabled && 'disabled',
    values.label && formatAttribute('label', values.label),
    meter !== undefined && `meter={${Array.isArray(meter) ? `[${meter.join(', ')}]` : meter}}`,
    values.orientation === 'horizontal' && 'orientation="horizontal"',
    !values.showValue && 'showValue={false}',
    values.unit === 'percent' && 'unit="percent"'
  ].filter((prop): prop is string => Boolean(prop))

  return `import { Fader } from '@thoth-dev/grid-ds'

${formatTag('Fader', props, true)}`
}

function FaderPreview(props: { values: FaderValues }): ReactElement {
  const {
    disabled,
    label,
    meter,
    orientation,
    showValue,
    unit
  } = props.values

  return (
    <Fader
      // The two units have different ranges, so each starts at its own value.
      key={unit}
      defaultValue={getFirstValue(unit)}
      disabled={disabled}
      label={label || undefined}
      meter={METERS[meter]}
      orientation={orientation}
      showValue={showValue}
      unit={unit}
    />
  )
}

export const playground = definePlayground<FaderValues>({
  controls: [
    { name: 'orientation', options: ['vertical', 'horizontal'], type: 'segmented' },
    { name: 'unit', options: ['db', 'percent'], type: 'segmented' },
    { name: 'meter', options: ['none', 'mono', 'stereo'], type: 'segmented' },
    { name: 'showValue', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: {
    disabled: false,
    label: 'Mic volume',
    meter: 'mono',
    orientation: 'vertical',
    showValue: true,
    unit: 'db'
  },
  preview: FaderPreview,
  code: getCode
})
