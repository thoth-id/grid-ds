import { cameraConstraints, cameraError, cameraStop } from '../../../core/lib/camera'
import type { GridStringKey } from '../../../core/lib/i18n'
import type { IconName } from '../../../core/lib/icons'
import { cx } from '../../../core/lib/utils'
import { Input } from '../Input/Input'
import { Spinner } from '../Spinner/Spinner'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { inputChain, inputField, inputId, inputRef, inputWrap } from '../../shared/input'
import type { InputBaseProps } from '../../shared/input'
import { pickerAttrs } from '../../shared/pickers'
import { h, useEffect, useRef, useState } from '../../shared/react'
import type {
  Attributes,
  ButtonHTMLAttributes,
  ChangeEvent,
  ForwardedRef,
  ForwardRefExoticComponent,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

/** A camera the browser can use. `id` works as a `camera` value. */
export interface InputPhotoCamera {
  id: string
  label: string
}

export type InputPhotoCameraName =
  | 'back'
  | 'front'
  | (string & Record<never, never>)

export interface InputPhotoOwnProps {
  /**
   * `'back'` (default) or `'front'` pick by direction; any other string is a camera `id` from
   * `onCamerasChange`. Desktops use the camera they have.
   */
  camera?: InputPhotoCameraName
  /**
   * Cameras the browser reports. Runs after the camera is allowed, since names are hidden before.
   * Use it for your own picker.
   */
  onCamerasChange?: (cameras: InputPhotoCamera[]) => void
}

/** Native attributes of the main button */
export type InputPhotoNative = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'>

/** The value is the `File` (JPEG) taken, or `null` */
export type InputPhotoProps = InputBaseProps<File | null, HTMLButtonElement, InputPhotoOwnProps, InputPhotoNative>

type InputPhotoStage =
  | 'idle'
  | 'starting'
  | 'live'

type InputPhotoButton = ButtonHTMLAttributes<HTMLButtonElement> & RefAttributes<HTMLButtonElement>

interface InputPhotoShot {
  file: File
  url: string
}

interface InputPhotoParts {
  bar: ReactNode
  frame: ReactNode
}

function getInputPhotoSettings(track: MediaStreamTrack | undefined): MediaTrackSettings {
  if (track && track.getSettings) {
    return track.getSettings()
  }

  return {}
}

function InputPhotoField(
  props: InputPhotoProps,
  ref: ForwardedRef<HTMLButtonElement>
): ReactElement {
  const {
    camera: cameraProp,
    defaultValue = null,
    disabled,
    locked,
    name,
    value: controlledValue,
    onCamerasChange,
    onValueChange
  } = props
  const t = useT()
  const id = inputId(props)
  const [file, setValue] = useControlled(controlledValue, defaultValue)
  const [stage, setStage] = useState<InputPhotoStage>('idle')
  const [error, setError] = useState<GridStringKey | null>(null)
  const [cameras, setCameras] = useState<InputPhotoCamera[]>([])
  const [active, setActive] = useState('')
  const [shot, setShot] = useState<InputPhotoShot | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [isMirrored, setIsMirrored] = useState(false)
  const isFrozen = Boolean(locked || disabled)
  const nativeRef = useRef<HTMLInputElement>(null)
  const mainRef = useRef<HTMLButtonElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const runRef = useRef(0)
  const focusNextRef = useRef(false)
  const seenRef = useRef('')
  const cameraRef = useRef<string | undefined>(cameraProp)
  const runningRef = useRef<string | null | undefined>(null)
  const trackRef = useRef({
    id: '',
    label: ''
  })
  const setMain = inputRef(ref, mainRef)
  const onCamerasRef = useRef<InputPhotoOwnProps['onCamerasChange']>(undefined)
  const cameraPropRef = useRef(cameraProp)

  onCamerasRef.current = onCamerasChange

  function stop(): void {
    runRef.current++
    cameraStop(streamRef.current)
    streamRef.current = null
  }

  function reset(): void {
    stop()
    setStage('idle')
    setShot(null)
  }

  useEffect(() => stop, [])

  useEffect(() => {
    if (isFrozen) {
      reset()
    }
  }, [isFrozen])

  useEffect(() => {
    if (!file) {
      setUrl(null)

      return undefined
    }

    const objectUrl = URL.createObjectURL(file)

    setUrl(objectUrl)

    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [file])

  useEffect(() => {
    if (!shot) {
      return undefined
    }

    return () => {
      URL.revokeObjectURL(shot.url)
    }
  }, [shot])

  useEffect(() => {
    const element = nativeRef.current

    if (!element || typeof DataTransfer === 'undefined') {
      return
    }

    const current = Array.from(element.files || [])
    const list = file ? [file] : []
    const isSame = current.length === list.length && current.every((item, index) => item === list[index])

    if (isSame) {
      return
    }

    const transfer = new DataTransfer()

    for (const item of list) {
      transfer.items.add(item)
    }

    element.files = transfer.files
  })

  useEffect(() => {
    if (!focusNextRef.current) {
      return
    }

    focusNextRef.current = false
    mainRef.current?.focus()
  }, [stage, shot, file])

  function listCameras(mine: number): void {
    const devices = navigator.mediaDevices

    if (!devices || !devices.enumerateDevices) {
      return
    }

    function onDevices(all: MediaDeviceInfo[]): void {
      if (mine !== runRef.current) {
        return
      }

      const inputs = all.filter((device) => device.kind === 'videoinput')
      const list = inputs.map((device, index) => ({
        id: device.deviceId,
        label: device.label || t('photo.camera', { n: index + 1 })
      }))

      setCameras(list)

      if (!trackRef.current.id && trackRef.current.label) {
        const hit = list.find((camera) => camera.label === trackRef.current.label)

        if (hit) {
          setActive(hit.id)
        }
      }

      const key = JSON.stringify(list)

      if (key !== seenRef.current) {
        seenRef.current = key
        onCamerasRef.current?.(list)
      }
    }

    devices.enumerateDevices().then(onDevices, () => {})
  }

  function onLost(mine: number, key: GridStringKey): void {
    if (mine !== runRef.current) {
      return
    }

    stop()
    setShot(null)
    setStage('idle')
    setError(key)
  }

  function start(camera?: string): void {
    if (isFrozen) {
      return
    }

    const devices = typeof navigator !== 'undefined' ? navigator.mediaDevices : null

    stop()
    setShot(null)
    setIsReady(false)

    if (!devices || !devices.getUserMedia) {
      setError(window.isSecureContext === false ? 'photo.insecure' : 'photo.noCamera')
      setStage('idle')

      return
    }

    const want = camera === undefined ? cameraRef.current : camera
    const isFront = want === 'front'
    const isBack = want === 'back'
    const isCustom = !isFront && !isBack && Boolean(want)
    const mine = ++runRef.current

    cameraRef.current = want
    setError(null)
    setStage('starting')

    function onStream(stream: MediaStream): void {
      if (mine !== runRef.current) {
        cameraStop(stream)

        return
      }

      streamRef.current = stream
      runningRef.current = want

      const videoTrack = stream.getVideoTracks()[0]
      const settings = getInputPhotoSettings(videoTrack)

      trackRef.current = {
        id: settings.deviceId || '',
        label: videoTrack?.label || ''
      }
      setActive(trackRef.current.id)
      setIsMirrored(settings.facingMode === 'user')

      if (videoTrack && videoTrack.addEventListener) {
        videoTrack.addEventListener('ended', () => {
          onLost(mine, 'photo.noCamera')
        })
      }

      setStage('live')
      listCameras(mine)
    }

    function onFailure(failure: unknown): void {
      if (mine !== runRef.current) {
        return
      }

      if (isCustom) {
        cameraRef.current = cameraProp
      }

      setError(cameraError(failure, isCustom))
      setStage('idle')
    }

    let request: Promise<MediaStream>

    try {
      request = devices.getUserMedia(cameraConstraints(want))
    } catch (failure) {
      request = Promise.reject(failure)
    }

    request.then(onStream, onFailure)
  }

  useEffect(() => {
    if (cameraPropRef.current === cameraProp) {
      return
    }

    cameraPropRef.current = cameraProp
    cameraRef.current = cameraProp

    const isActive = stage === 'live' || stage === 'starting'

    if (isActive && !shot) {
      start(cameraProp)
    }
  }, [cameraProp])

  useEffect(() => {
    const devices = typeof navigator !== 'undefined' ? navigator.mediaDevices : null

    if (stage !== 'live' || !devices || !devices.addEventListener) {
      return undefined
    }

    function onChange(): void {
      listCameras(runRef.current)
    }

    devices.addEventListener('devicechange', onChange)

    return () => {
      devices.removeEventListener('devicechange', onChange)
    }
  }, [stage])

  function attach(element: HTMLVideoElement | null): void {
    videoRef.current = element

    if (element && streamRef.current && element.srcObject !== streamRef.current) {
      element.srcObject = streamRef.current

      const playing = element.play && element.play()

      if (playing && playing.catch) {
        playing.catch(() => {})
      }
    }
  }

  function onCapture(): void {
    const video = videoRef.current

    if (isFrozen || !isReady) {
      return
    }

    if (!video || !video.videoWidth) {
      setError('photo.failed')

      return
    }

    const mine = runRef.current
    const canvas = document.createElement('canvas')

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const context = canvas.getContext('2d')

    context?.drawImage(video, 0, 0, canvas.width, canvas.height)

    function onBlob(blob: Blob | null): void {
      if (mine !== runRef.current) {
        return
      }

      if (!blob) {
        setError('photo.failed')

        return
      }

      const now = Date.now()
      const taken = new File([blob], `photo-${now}.jpg`, {
        lastModified: now,
        type: 'image/jpeg'
      })

      focusNextRef.current = true
      setError(null)
      setShot({
        file: taken,
        url: URL.createObjectURL(taken)
      })
    }

    canvas.toBlob(onBlob, 'image/jpeg', 0.92)
  }

  function onConfirm(): void {
    if (isFrozen || !shot) {
      return
    }

    const taken = shot.file

    stop()
    focusNextRef.current = true
    setShot(null)
    setStage('idle')
    setValue(taken)
    onValueChange?.(taken)
  }

  function onRetake(): void {
    if (isFrozen) {
      return
    }

    focusNextRef.current = true

    const shouldRestart = !shot || runningRef.current !== cameraRef.current

    if (shouldRestart) {
      start()
    } else {
      setShot(null)
    }
  }

  function onCancel(): void {
    focusNextRef.current = true
    reset()
  }

  function onRemove(): void {
    if (locked) {
      return
    }

    focusNextRef.current = true
    setValue(null)
    onValueChange?.(null)
  }

  function onTake(): void {
    focusNextRef.current = true
    start()
  }

  function onReady(): void {
    setIsReady(true)
  }

  function onCameraChange(event: ChangeEvent<HTMLSelectElement>): void {
    start(event.target.value)
  }

  const trigger: InputPhotoButton = {
    ...pickerAttrs(props, id),
    ref: setMain,
    'aria-disabled': locked || undefined,
    'aria-readonly': undefined,
    type: 'button'
  }

  function getButtonProps(variant: string, onClick: () => void): InputPhotoButton {
    return {
      ...trigger,
      className: `gds-btn gds-btn--${variant} gds-btn--md`,
      onClick: inputChain(props, 'onClick', onClick)
    }
  }

  function renderButton(
    variant: string,
    label: string,
    icon: IconName,
    onClick: () => void,
    extra: Attributes
  ): ReactElement {
    function onPlainClick(): void {
      if (!isFrozen) {
        onClick()
      }
    }

    return h('button', {
      ...extra,
      'aria-disabled': locked || undefined,
      className: `gds-btn gds-btn--${variant} gds-btn--md`,
      disabled: disabled || undefined,
      type: 'button',
      onClick: onPlainClick
    },
      h(Icon, { name: icon }),
      label
    )
  }

  function getMessage(): string {
    if (error) {
      return t(error)
    }

    const isStarting = stage !== 'idle' && !isReady && !shot

    if (isStarting) {
      return t('photo.starting')
    }

    if (shot) {
      return t('photo.alt')
    }

    return ''
  }

  function renderCameraOption(camera: InputPhotoCamera): ReactElement {
    return h('option', {
      key: camera.id,
      value: camera.id
    }, camera.label)
  }

  function renderLive(): InputPhotoParts {
    const frame = [
      h('video', {
        key: 'v',
        ref: attach,
        'aria-hidden': true,
        autoPlay: true,
        className: cx('gds-photo-media', isMirrored && 'gds-photo-mirror'),
        muted: true,
        playsInline: true,
        onLoadedMetadata: onReady,
        onPlaying: onReady
      }),
      shot && h('img', {
        key: 'i',
        alt: t('photo.alt'),
        className: 'gds-photo-media gds-photo-shot',
        src: shot.url
      }),
      !isReady && h('div', {
        key: 's',
        'aria-hidden': true,
        className: 'gds-photo-status'
      },
        h(Spinner, {
          label: null,
          size: 'sm'
        }),
        t('photo.starting')
      )
    ]

    if (shot) {
      const bar = [
        h('button', {
          key: 'u',
          ...getButtonProps('primary', onConfirm)
        },
          h(Icon, { name: 'check' }),
          t('photo.use')
        ),
        renderButton('secondary', t('photo.retake'), 'replay', onRetake, { key: 'r' })
      ]

      return {
        bar,
        frame
      }
    }

    const bar = [
      h('button', {
        key: 'c',
        ...getButtonProps('primary', onCapture),
        'aria-disabled': locked || !isReady || undefined
      },
        h(Icon, { name: 'photo_camera' }),
        t('photo.capture')
      ),
      cameras.length > 1 && h('div', {
        key: 'w',
        className: 'gds-native gds-photo-switch'
      },
        h('select', {
          'aria-label': t('photo.switch'),
          className: 'gds-input gds-native-select',
          value: active,
          onChange: onCameraChange
        }, cameras.map(renderCameraOption)),
        h(Icon, {
          className: 'gds-native-icon',
          name: 'cameraswitch'
        })
      ),
      renderButton('ghost', t('photo.cancel'), 'close', onCancel, { key: 'x' })
    ]

    return {
      bar,
      frame
    }
  }

  function renderTaken(): InputPhotoParts {
    const frame = url && h('img', {
      alt: t('photo.alt'),
      className: 'gds-photo-media',
      src: url
    })
    const bar = [
      h('button', {
        key: 'r',
        ...getButtonProps('secondary', onRetake)
      },
        h(Icon, { name: 'replay' }),
        t('photo.retake')
      ),
      !locked && renderButton('ghost', t('photo.remove'), 'delete', onRemove, { key: 'd' })
    ]

    return {
      bar,
      frame
    }
  }

  function renderEmpty(): InputPhotoParts {
    const frame = h('div', { className: 'gds-photo-empty' },
      h(Icon, {
        className: 'gds-photo-icon',
        name: 'photo_camera'
      }),
      h('button', getButtonProps('secondary', onTake), t('photo.take'))
    )

    return {
      bar: null,
      frame
    }
  }

  function getParts(): InputPhotoParts {
    if (stage === 'live' || stage === 'starting') {
      return renderLive()
    }

    if (file) {
      return renderTaken()
    }

    return renderEmpty()
  }

  const {
    bar,
    frame
  } = getParts()
  const message = getMessage()
  const frameClassName = cx(
    'gds-photo-frame',
    stage !== 'idle' && 'is-live',
    stage === 'idle' && !file && 'is-empty'
  )

  return inputWrap(props, id, h('div', { className: cx('gds-photo', disabled && 'is-disabled') },
    h('input', {
      ref: nativeRef,
      accept: 'image/jpeg',
      'aria-hidden': true,
      className: 'gds-file-native',
      disabled: disabled || undefined,
      name,
      tabIndex: -1,
      type: 'file'
    }),
    h('div', { className: frameClassName }, frame),
    bar && h('div', { className: 'gds-photo-bar' }, bar),
    h('p', {
      'aria-live': 'polite',
      className: cx('gds-photo-msg', error ? 'gds-error' : 'gds-sr')
    }, message)
  ))
}

const InputPhoto: ForwardRefExoticComponent<InputPhotoProps & RefAttributes<HTMLButtonElement>> =
  inputField<File | null, HTMLButtonElement, InputPhotoProps>(InputPhotoField, {
    empty: null,
    pick: true
  })

Input.Photo = InputPhoto

export { InputPhoto }
