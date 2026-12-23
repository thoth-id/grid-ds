import { Transport } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { TransportControl, TransportProps } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { ReactElement } from 'react'

type TransportValues = {
  controls: 'all' | 'none' | 'no record'
  disabled: boolean
  size: NonNullable<TransportProps['size']>
  time: boolean
}

const CONTROLS: Record<TransportValues['controls'], TransportControl[] | undefined> = {
  all: undefined,
  none: [],
  'no record': ['back', 'forward', 'loop']
}

const TIME = 83.4

const DURATION = 252

function getCode(values: TransportValues): string {
  const controls = CONTROLS[values.controls]
  const hasSkip = values.controls !== 'none'
  const hasClock = hasSkip && values.time
  const props = [
    controls && `controls={[${controls.map((control) => `'${control}'`).join(', ')}]}`,
    values.disabled && 'disabled',
    values.time && `duration={${DURATION}}`,
    values.size !== 'md' && `size="${values.size}"`,
    values.time && (hasClock ? 'time={time}' : `time={${TIME}}`),
    hasSkip && (hasClock ? 'onBack={() => setTime(Math.max(time - 5, 0))}' : 'onBack={goBack}'),
    hasSkip && (hasClock ? `onForward={() => setTime(Math.min(time + 5, ${DURATION}))}` : 'onForward={goForward}')
  ].filter((prop): prop is string => Boolean(prop))
  const element = formatTag('Transport', props, true)

  if (hasClock) {
    return `import { Transport } from '@thoth-dev/grid-ds'
import { useState } from 'react'

export default function Player() {
  const [time, setTime] = useState(${TIME})

  return (
${element.replace(/^/gm, '    ')}
  )
}`
  }

  const handlers = hasSkip
    ? `

function goBack(): void {
  // Move your audio back.
}

function goForward(): void {
  // Move your audio forward.
}`
    : ''

  return `import { Transport } from '@thoth-dev/grid-ds'${handlers}

${element}`
}

function TransportDemo(props: { values: TransportValues }): ReactElement {
  const {
    controls,
    disabled,
    size,
    time: hasTime
  } = props.values
  const [time, setTime] = useState(TIME)

  return (
    <Transport
      controls={CONTROLS[controls]}
      disabled={disabled}
      duration={DURATION}
      size={size}
      time={hasTime ? time : undefined}
      onBack={() => setTime(Math.max(time - 5, 0))}
      onForward={() => setTime(Math.min(time + 5, DURATION))}
    />
  )
}

function TransportPreview(props: { values: TransportValues }): ReactElement {
  const {
    values
  } = props

  return (
    // Back and Forward move the time, so turning the readout on starts it over.
    <TransportDemo
      key={String(values.time)}
      values={values}
    />
  )
}

export const playground = definePlayground<TransportValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'controls', options: ['all', 'no record', 'none'], type: 'select' },
    { name: 'time', type: 'switch' },
    { name: 'disabled', type: 'switch' }
  ],
  initial: {
    controls: 'all',
    disabled: false,
    size: 'md',
    time: true
  },
  preview: TransportPreview,
  code: getCode
})
