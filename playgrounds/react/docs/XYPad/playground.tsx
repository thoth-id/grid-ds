import { XYPad } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type XYPadValues = {
  disabled: boolean
  showValue: boolean
  size: '160' | '200' | '280'
  xLabel: string
  yLabel: string
}

function getCode(values: XYPadValues): string {
  const props = [
    'defaultValue={{ x: -30, y: 25 }}',
    values.disabled && 'disabled',
    !values.showValue && 'showValue={false}',
    values.size !== '200' && `size={${values.size}}`,
    values.xLabel && values.xLabel !== 'Pan' && formatAttribute('xLabel', values.xLabel),
    values.yLabel && values.yLabel !== 'Send' && formatAttribute('yLabel', values.yLabel)
  ].filter((prop): prop is string => Boolean(prop))

  return `import { XYPad } from '@thoth-dev/grid-ds'

${formatTag('XYPad', props, true)}`
}

function XYPadPreview(props: { values: XYPadValues }): ReactElement {
  const {
    disabled,
    showValue,
    size,
    xLabel,
    yLabel
  } = props.values

  return (
    <XYPad
      defaultValue={{ x: -30, y: 25 }}
      disabled={disabled}
      showValue={showValue}
      size={Number(size)}
      xLabel={xLabel || undefined}
      yLabel={yLabel || undefined}
    />
  )
}

export const playground = definePlayground<XYPadValues>({
  controls: [
    { name: 'size', options: ['160', '200', '280'], type: 'segmented' },
    { name: 'showValue', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'xLabel', type: 'text' },
    { isContent: true, name: 'yLabel', type: 'text' }
  ],
  initial: {
    disabled: false,
    showValue: true,
    size: '200',
    xLabel: 'Pan',
    yLabel: 'Send'
  },
  preview: XYPadPreview,
  code: getCode
})
