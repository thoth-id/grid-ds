import { Waveform } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { WaveformProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type WaveformValues = {
  disabled: boolean
  format: NonNullable<WaveformProps['format']>
  height: '64' | '96' | '144'
  selectable: boolean
  showTime: boolean
}

const PEAKS = Array.from({ length: 600 }, (_, index) => {
  return 0.1 + 0.8 * Math.abs(Math.sin(index * 0.37) * Math.sin(index * 0.043))
})

const PAIRS = PEAKS.flatMap((peak) => [-peak, peak])

function getCode(values: WaveformValues): string {
  const isPairs = values.format === 'pairs'
  const props = [
    values.selectable && 'defaultSelection={{ end: 131, start: 96 }}',
    'defaultValue={96}',
    values.disabled && 'disabled',
    'duration={252}',
    isPairs && 'format="pairs"',
    values.height !== '96' && `height={${values.height}}`,
    'label="Episode 42"',
    'peaks={PEAKS}',
    values.selectable && 'selectable',
    !values.showTime && 'showTime={false}'
  ].filter((prop): prop is string => Boolean(prop))
  const level = `const swing = Math.sin(index * 0.37) * Math.sin(index * 0.043)`
  const peaks = isPairs
    ? `// A minimum and a maximum for each point.
const PEAKS = Array.from({ length: 600 }, (_, index) => {
  ${level}
  const peak = 0.1 + 0.8 * Math.abs(swing)

  return [-peak, peak]
}).flat()`
    : `const PEAKS = Array.from({ length: 600 }, (_, index) => {
  ${level}

  return 0.1 + 0.8 * Math.abs(swing)
})`

  return `import { Waveform } from '@thoth-dev/grid-ds'

${peaks}

${formatTag('Waveform', props, true)}`
}

function WaveformPreview(props: { values: WaveformValues }): ReactElement {
  const {
    disabled,
    format,
    height,
    selectable,
    showTime
  } = props.values

  return (
    <div style={{ maxWidth: 640, width: '100%' }}>
      <Waveform
        // A new first selection needs a new element.
        key={String(selectable)}
        defaultSelection={selectable ? { end: 131, start: 96 } : null}
        defaultValue={96}
        disabled={disabled}
        duration={252}
        format={format}
        height={Number(height)}
        label={'Episode 42'}
        peaks={format === 'pairs' ? PAIRS : PEAKS}
        selectable={selectable}
        showTime={showTime}
      />
    </div>
  )
}

export const playground = definePlayground<WaveformValues>({
  controls: [
    { name: 'format', options: ['abs', 'pairs'], type: 'segmented' },
    { name: 'height', options: ['64', '96', '144'], type: 'segmented' },
    { name: 'selectable', type: 'switch' },
    { name: 'showTime', type: 'switch' },
    { name: 'disabled', type: 'switch' }
  ],
  initial: {
    disabled: false,
    format: 'abs',
    height: '96',
    selectable: true,
    showTime: true
  },
  preview: WaveformPreview,
  code: getCode
})
