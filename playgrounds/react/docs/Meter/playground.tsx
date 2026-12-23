import { Button, Meter } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { MeterProps, MeterValue } from '@thoth-dev/grid-ds'
import { useEffect, useState } from 'react'
import type { ReactElement } from 'react'

type MeterValues = {
  channels: 'mono' | 'stereo'
  clip: boolean
  labels: boolean
  level: '-24' | '-9' | '0'
  orientation: NonNullable<MeterProps['orientation']>
  peak: boolean
  peakStyle: NonNullable<MeterProps['peakStyle']>
  unit: NonNullable<MeterProps['unit']>
}

function getChannel(values: MeterValues, level: number): number {
  return values.unit === 'linear' ? Math.round((level + 60) / 60 * 100) / 100 : level
}

function getValue(values: MeterValues, step: number): MeterValue {
  const level = Number(values.level)
  const move = (channel: number): number => {
    if (step === 0) {
      return level
    }

    return Math.min(0, Math.round(level - 12 + 12 * Math.sin(step * 0.4 + channel * 2)))
  }

  if (values.channels === 'mono') {
    return getChannel(values, move(0))
  }

  return [getChannel(values, move(0)), getChannel(values, move(1) - 3)]
}

function getCode(values: MeterValues): string {
  const value = getValue(values, 0)
  const props = [
    values.clip && 'clip',
    'label="Mic level"',
    values.channels === 'stereo' && values.labels && 'labels',
    values.orientation === 'horizontal' && 'orientation="horizontal"',
    !values.peak && 'peak={false}',
    values.peak && values.peakStyle === 'tick' && 'peakStyle="tick"',
    values.unit === 'linear' && 'unit="linear"',
    `value={${Array.isArray(value) ? `[${value.join(', ')}]` : value}}`
  ].filter((prop): prop is string => Boolean(prop))

  return `import { Meter } from '@thoth-dev/grid-ds'

${formatTag('Meter', props, true)}`
}

function MeterPreview(props: { values: MeterValues }): ReactElement {
  const {
    values
  } = props
  const [isRunning, setRunning] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!isRunning || '__GRID_STILL' in window) {
      return
    }

    const timer = setInterval(() => setStep((current) => current + 1), 80)

    return () => clearInterval(timer)
  }, [isRunning])

  return (
    <div style={{ alignItems: 'center', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Meter
        // A new meter forgets the peak and the clip of the one before.
        key={`${values.level}-${values.unit}-${values.clip}`}
        clip={values.clip}
        label={'Mic level'}
        labels={values.channels === 'stereo' && values.labels}
        orientation={values.orientation}
        peak={values.peak}
        peakStyle={values.peakStyle}
        unit={values.unit}
        value={getValue(values, isRunning ? step : 0)}
      />
      <Button
        size={'sm'}
        onClick={() => setRunning(!isRunning)}
      >
        {isRunning ? 'Stop sample levels' : 'Play sample levels'}
      </Button>
    </div>
  )
}

export const playground = definePlayground<MeterValues>({
  controls: [
    { name: 'orientation', options: ['vertical', 'horizontal'], type: 'segmented' },
    { name: 'channels', options: ['mono', 'stereo'], type: 'segmented' },
    { name: 'unit', options: ['db', 'linear'], type: 'segmented' },
    { name: 'level', options: ['-24', '-9', '0'], type: 'segmented' },
    { name: 'peak', type: 'switch' },
    { isDisabled: (values) => !values.peak, name: 'peakStyle', options: ['cell', 'tick'], type: 'segmented' },
    { name: 'clip', type: 'switch' },
    { isDisabled: (values) => values.channels === 'mono', name: 'labels', type: 'switch' }
  ],
  initial: {
    channels: 'stereo',
    clip: false,
    labels: true,
    level: '-9',
    orientation: 'vertical',
    peak: true,
    peakStyle: 'cell',
    unit: 'db'
  },
  preview: MeterPreview,
  code: getCode
})
