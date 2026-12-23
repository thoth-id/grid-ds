import { Knob } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { KnobProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type KnobValues = {
  bipolar: boolean
  disabled: boolean
  label: string
  layout: NonNullable<KnobProps['layout']>
  showValue: boolean
  size: NonNullable<KnobProps['size']>
}

const DEFAULT_NAME = 'Gain'

const FORMAT_PAN = `function formatPan(value: number): string {
  if (value === 0) {
    return 'C'
  }

  return value < 0 ? \`L\${-value}\` : \`R\${value}\`
}`

function formatPan(value: number): string {
  if (value === 0) {
    return 'C'
  }

  return value < 0 ? `L${-value}` : `R${value}`
}

function getFirstValue(isBipolar: boolean): number {
  return isBipolar ? -30 : 60
}

function getCode(values: KnobValues): string {
  const props = [
    !values.label && `aria-label="${DEFAULT_NAME}"`,
    values.bipolar && 'bipolar',
    `defaultValue={${getFirstValue(values.bipolar)}}`,
    values.disabled && 'disabled',
    values.bipolar && 'format={formatPan}',
    values.label && formatAttribute('label', values.label),
    values.layout === 'inline' && 'layout="inline"',
    values.bipolar && 'max={100}',
    values.bipolar && 'min={-100}',
    !values.showValue && 'showValue={false}',
    values.size !== 'md' && `size="${values.size}"`
  ].filter((prop): prop is string => Boolean(prop))
  const format = values.bipolar ? `\n\n${FORMAT_PAN}` : ''

  return `import { Knob } from '@thoth-dev/grid-ds'${format}

${formatTag('Knob', props, true)}`
}

function KnobPreview(props: { values: KnobValues }): ReactElement {
  const {
    bipolar,
    disabled,
    label,
    layout,
    showValue,
    size
  } = props.values

  return (
    <Knob
      // The two ranges start at different values.
      key={String(bipolar)}
      aria-label={label ? undefined : DEFAULT_NAME}
      bipolar={bipolar}
      defaultValue={getFirstValue(bipolar)}
      disabled={disabled}
      format={bipolar ? formatPan : undefined}
      label={label || undefined}
      layout={layout}
      max={100}
      min={bipolar ? -100 : 0}
      showValue={showValue}
      size={size}
    />
  )
}

export const playground = definePlayground<KnobValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'layout', options: ['stack', 'inline'], type: 'segmented' },
    { name: 'bipolar', type: 'switch' },
    { name: 'showValue', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: {
    bipolar: false,
    disabled: false,
    label: DEFAULT_NAME,
    layout: 'stack',
    showValue: true,
    size: 'md'
  },
  preview: KnobPreview,
  code: getCode
})
