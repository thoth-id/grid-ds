import { ChannelStrip } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { MeterValue } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ChannelStripValues = {
  disabled: boolean
  label: string
  length: '120' | '160' | '220'
  level: 'mono' | 'none' | 'stereo'
  muted: boolean
  solo: boolean
}

const LEVELS: Record<ChannelStripValues['level'], MeterValue | undefined> = {
  mono: -18,
  none: undefined,
  stereo: [-14, -20]
}

const DEFAULT_LABEL = 'Voice'

function getCode(values: ChannelStripValues): string {
  const level = LEVELS[values.level]
  const props = [
    values.muted && 'defaultMuted',
    values.solo && 'defaultSolo',
    values.disabled && 'disabled',
    formatAttribute('label', values.label || DEFAULT_LABEL),
    values.length !== '160' && `length={${values.length}}`,
    level !== undefined && `level={${Array.isArray(level) ? `[${level.join(', ')}]` : level}}`
  ].filter((prop) => typeof prop === 'string')

  return `import { ChannelStrip } from '@thoth-dev/grid-ds'

${formatTag('ChannelStrip', props, true)}`
}

function ChannelStripPreview(props: { values: ChannelStripValues }): ReactElement {
  const {
    disabled,
    label,
    length,
    level,
    muted,
    solo
  } = props.values

  return (
    <ChannelStrip
      // Mute and solo are pressed by hand, so a new first value needs a new element.
      key={`${muted}-${solo}`}
      defaultMuted={muted}
      defaultSolo={solo}
      disabled={disabled}
      label={label || DEFAULT_LABEL}
      length={Number(length)}
      level={LEVELS[level]}
    />
  )
}

export const playground = definePlayground<ChannelStripValues>({
  controls: [
    { name: 'level', options: ['none', 'mono', 'stereo'], type: 'segmented' },
    { name: 'length', options: ['120', '160', '220'], type: 'segmented' },
    { name: 'muted', type: 'switch' },
    { name: 'solo', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: {
    disabled: false,
    label: DEFAULT_LABEL,
    length: '160',
    level: 'stereo',
    muted: false,
    solo: false
  },
  preview: ChannelStripPreview,
  code: getCode
})
