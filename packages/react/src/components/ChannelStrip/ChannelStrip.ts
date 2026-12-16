import { audioPan } from '../../../../core/src/audio'
import { cx } from '../../../../core/src/utils'
import { Fader } from '../Fader/Fader'
import { Group } from '../Group/Group'
import { Knob } from '../Knob/Knob'
import { Toggle } from '../Toggle/Toggle'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { h } from '../../shared/react'
import type { MeterValue } from '../Meter/Meter'
import type { ReactElement } from 'react'

export interface ChannelStripProps {
  className?: string
  defaultMuted?: boolean
  defaultPan?: number
  defaultSolo?: boolean
  defaultVolume?: number
  disabled?: boolean
  label: string
  length?: number
  level?: MeterValue
  muted?: boolean
  pan?: number
  solo?: boolean
  volume?: number
  onMutedChange?: (muted: boolean) => void
  onPanChange?: (pan: number) => void
  onSoloChange?: (solo: boolean) => void
  onVolumeChange?: (db: number) => void
}

function ChannelStrip(props: ChannelStripProps): ReactElement {
  const {
    className,
    defaultMuted: defaultMutedProp,
    defaultPan: defaultPanProp,
    defaultSolo: defaultSoloProp,
    defaultVolume: defaultVolumeProp,
    disabled,
    label: name,
    length,
    level,
    muted,
    pan: panProp,
    solo: soloProp,
    volume: volumeProp,
    onMutedChange,
    onPanChange,
    onSoloChange,
    onVolumeChange
  } = props
  const defaultMuted = Boolean(defaultMutedProp)
  const defaultPan = defaultPanProp || 0
  const defaultSolo = Boolean(defaultSoloProp)
  const defaultVolume = defaultVolumeProp ?? 0
  const t = useT()
  const [volume, setVolume] = useControlled(volumeProp, defaultVolume)
  const [pan, setPan] = useControlled(panProp, defaultPan)
  const [isMuted, setMuted] = useControlled(muted, defaultMuted)
  const [isSolo, setSolo] = useControlled(soloProp, defaultSolo)

  function onChangePan(value: number): void {
    setPan(value)
    onPanChange?.(value)
  }

  function onChangeVolume(value: number): void {
    setVolume(value)
    onVolumeChange?.(value)
  }

  function onChangeMuted(value: boolean): void {
    setMuted(value)
    onMutedChange?.(value)
  }

  function onChangeSolo(value: boolean): void {
    setSolo(value)
    onSoloChange?.(value)
  }

  return h('div', {
    'aria-label': name,
    className: cx('gds-strip', isMuted && 'is-muted', className),
    role: 'group'
  },
    h('div', {
      className: 'gds-strip-name',
      title: name
    },
      name
    ),
    h('div', { className: 'gds-strip-pan' },
      h(Knob, {
        'aria-label': t('strip.panOf', { name }),
        bipolar: true,
        disabled,
        format: (value) => audioPan(value, t),
        label: t('strip.pan'),
        max: 100,
        min: -100,
        size: 'sm',
        value: pan,
        onValueChange: onChangePan
      })
    ),
    h('div', { className: 'gds-strip-fader' },
      h(Fader, {
        disabled,
        label: t('strip.volume', { name }),
        length: length || 160,
        meter: level,
        meterProps: {
          label: t('strip.level', { name }),
          thickness: 8
        },
        value: volume,
        onValueChange: onChangeVolume
      })
    ),
    h(Group, {
      className: 'gds-strip-btns',
      label: t('strip.switches', { name })
    },
      h(Toggle, {
        'aria-label': t('strip.mute', { name }),
        disabled,
        pressed: isMuted,
        size: 'sm',
        onPressedChange: onChangeMuted
      },
        t('strip.muteShort')
      ),
      h(Toggle, {
        'aria-label': t('strip.solo', { name }),
        disabled,
        pressed: isSolo,
        size: 'sm',
        onPressedChange: onChangeSolo
      },
        t('strip.soloShort')
      )
    )
  )
}

export { ChannelStrip }
