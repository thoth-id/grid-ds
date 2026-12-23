import { InputSlider } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { InputSliderProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type SliderValues = Required<Pick<InputSliderProps, 'disabled' | 'locked' | 'showValue'>> & {
  error: boolean
  format: boolean
  step: '1' | '10'
}

const ERROR = 'Keep it at 30 or more.'

function formatPercent(value: number): string {
  return `${value}%`
}

function getCode(values: SliderValues): string {
  const props = [
    'defaultValue={20}',
    values.disabled && 'disabled',
    values.error && `error="${ERROR}"`,
    values.format && 'format={(value) => `${value}%`}',
    'label="Opacity"',
    values.locked && 'locked',
    !values.showValue && 'showValue={false}',
    values.step !== '1' && `step={${values.step}}`
  ].filter((prop) => typeof prop === 'string')

  return `import { InputSlider } from '@thoth-dev/grid-ds'

${formatTag('InputSlider', props, true)}`
}

function SliderPreview(props: { values: SliderValues }): ReactElement {
  const {
    disabled,
    error,
    format,
    locked,
    showValue,
    step
  } = props.values

  return (
    <div style={{ maxWidth: 360, width: '100%' }}>
      <InputSlider
        defaultValue={20}
        disabled={disabled}
        error={error ? ERROR : undefined}
        format={format ? formatPercent : undefined}
        label={'Opacity'}
        locked={locked}
        showValue={showValue}
        step={Number(step)}
      />
    </div>
  )
}

export const playground = definePlayground<SliderValues>({
  controls: [
    { name: 'step', options: ['1', '10'], type: 'segmented' },
    { name: 'format', type: 'switch' },
    { name: 'showValue', type: 'switch' },
    { name: 'error', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' }
  ],
  initial: {
    disabled: false,
    error: false,
    format: false,
    locked: false,
    showValue: true,
    step: '1'
  },
  preview: SliderPreview,
  code: getCode
})
