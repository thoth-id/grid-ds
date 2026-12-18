import { audioTime } from '../../../../web/src/audio'
import type { IconName } from '../../../../web/src/icons'
import { cx } from '../../../../web/src/utils'
import { Button } from '../Button/Button'
import { Group } from '../Group/Group'
import { Toggle } from '../Toggle/Toggle'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { Size } from '../../shared/types'
import type { KeyboardEvent as ReactKeyboardEvent, ReactElement } from 'react'

export type TransportControl =
  | 'back'
  | 'forward'
  | 'loop'
  | 'record'

export type TransportSize = Size

export interface TransportProps {
  className?: string
  controls?: TransportControl[]
  defaultLoop?: boolean
  defaultPlaying?: boolean
  defaultRecording?: boolean
  disabled?: boolean
  duration?: number
  label?: string
  loop?: boolean
  playing?: boolean
  recording?: boolean
  size?: TransportSize
  time?: number
  onBack?: () => void
  onForward?: () => void
  onLoopChange?: (loop: boolean) => void
  onPlayingChange?: (playing: boolean) => void
  onRecordingChange?: (recording: boolean) => void
  onStop?: () => void
}

type TransportGlyph =
  | 'loop'
  | 'next'
  | 'pause'
  | 'play'
  | 'prev'
  | 'rec'
  | 'stop'

const TRANSPORT_ICONS: Record<TransportGlyph, IconName> = {
  loop: 'repeat',
  next: 'skip_next',
  pause: 'pause',
  play: 'play_arrow',
  prev: 'skip_previous',
  rec: 'fiber_manual_record',
  stop: 'stop'
}

const TRANSPORT_CONTROLS: TransportControl[] = ['back', 'record', 'forward', 'loop']

function renderTransportGlyph(name: TransportGlyph): ReactElement {
  return h(Icon, {
    name: TRANSPORT_ICONS[name],
    size: 16
  })
}

function Transport(props: TransportProps): ReactElement {
  const {
    className,
    controls: controlsProp,
    defaultLoop: defaultLoopProp,
    defaultPlaying: defaultPlayingProp,
    defaultRecording: defaultRecordingProp,
    disabled: isDisabled,
    duration,
    label,
    loop: loopProp,
    playing: playingProp,
    recording: recordingProp,
    size: sizeProp,
    time,
    onBack,
    onForward,
    onLoopChange,
    onPlayingChange,
    onRecordingChange,
    onStop
  } = props
  const controls = controlsProp || TRANSPORT_CONTROLS
  const defaultLoop = Boolean(defaultLoopProp)
  const defaultPlaying = Boolean(defaultPlayingProp)
  const defaultRecording = Boolean(defaultRecordingProp)
  const size = sizeProp || 'md'
  const t = useT()
  const [isPlaying, setPlaying] = useControlled(playingProp, defaultPlaying)
  const [isRecording, setRecording] = useControlled(
    recordingProp,
    defaultRecording
  )
  const [isLooping, setLooping] = useControlled(loopProp, defaultLoop)

  function hasControl(control: TransportControl): boolean {
    return controls.indexOf(control) >= 0
  }

  function togglePlay(): void {
    const next = !isPlaying

    setPlaying(next)
    onPlayingChange?.(next)
  }

  function onStopClick(): void {
    setPlaying(false)

    if (isRecording) {
      setRecording(false)
      onRecordingChange?.(false)
    }

    if (isPlaying) {
      onPlayingChange?.(false)
    }

    onStop?.()
  }

  function onRecordChange(next: boolean): void {
    setRecording(next)
    onRecordingChange?.(next)
  }

  function onLoopToggle(next: boolean): void {
    setLooping(next)
    onLoopChange?.(next)
  }

  function onSpace(event: ReactKeyboardEvent<HTMLDivElement>): void {
    const isNotSpace = event.key !== ' '

    if (isNotSpace || isDisabled) {
      return
    }

    const target = event.target

    if (!(target instanceof Element)) {
      return
    }

    const isField = /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
    const isControl = Boolean(target.closest('button, a, [role="button"]'))

    if (isField || isControl) {
      return
    }

    event.preventDefault()

    if (event.type === 'keydown' && !event.repeat) {
      togglePlay()
    }
  }

  const playKey = isPlaying ? 'transport.pause' : 'transport.play'
  const playGlyph = isPlaying ? 'pause' : 'play'
  const hasTime = time !== undefined && time !== null

  return h('div', {
    className: cx('gds-transport', className),
    onKeyDown: onSpace,
    onKeyUp: onSpace
  },
    h(Group, { label: label || t('transport.label') },
      hasControl('back') && h(Button, {
        'aria-label': t('transport.back'),
        className: 'gds-btn--icon',
        disabled: isDisabled,
        size,
        onClick: onBack
      },
        renderTransportGlyph('prev')
      ),
      h(Button, {
        'aria-label': t(playKey),
        className: 'gds-btn--icon gds-tr-play',
        disabled: isDisabled,
        size,
        onClick: togglePlay
      },
        renderTransportGlyph(playGlyph)
      ),
      h(Button, {
        'aria-label': t('transport.stop'),
        className: 'gds-btn--icon',
        disabled: isDisabled,
        size,
        onClick: onStopClick
      },
        renderTransportGlyph('stop')
      ),
      hasControl('record') && h(Toggle, {
        'aria-label': t('transport.record'),
        className: 'gds-btn--icon gds-tr-rec',
        disabled: isDisabled,
        pressed: isRecording,
        size,
        onPressedChange: onRecordChange
      },
        renderTransportGlyph('rec')
      ),
      hasControl('forward') && h(Button, {
        'aria-label': t('transport.forward'),
        className: 'gds-btn--icon',
        disabled: isDisabled,
        size,
        onClick: onForward
      },
        renderTransportGlyph('next')
      ),
      hasControl('loop') && h(Toggle, {
        'aria-label': t('transport.loop'),
        className: 'gds-btn--icon',
        disabled: isDisabled,
        pressed: isLooping,
        size,
        onPressedChange: onLoopToggle
      },
        renderTransportGlyph('loop')
      ),
      hasTime && h('output', {
        'aria-disabled': isDisabled || undefined,
        'aria-label': t('transport.position'),
        className: cx('gds-transport-time', `gds-btn--${size}`, isDisabled && 'is-disabled')
      },
        audioTime(time, true, duration)
      )
    )
  )
}

export { Transport }
