import type { GridStringKey } from './i18n'

export function cameraConstraints(camera?: string | null): MediaStreamConstraints {
  if (camera === 'front') {
    return {
      audio: false,
      video: {
        facingMode: {
          ideal: 'user'
        }
      }
    }
  }

  const isBack = camera === 'back'
  const hasNoCamera = !camera

  if (isBack || hasNoCamera) {
    return {
      audio: false,
      video: {
        facingMode: {
          ideal: 'environment'
        }
      }
    }
  }

  return {
    audio: false,
    video: {
      deviceId: {
        exact: camera
      }
    }
  }
}

export function cameraError(error: unknown, isCustom?: boolean): GridStringKey {
  const isObject = typeof error === 'object' && error !== null
  const hasName = isObject && 'name' in error
  let name: unknown

  if (hasName) {
    name = error.name
  }

  const isDenied = name === 'NotAllowedError' || name === 'SecurityError'
  const isBusy = name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError'
  const isMissing = name === 'OverconstrainedError' || name === 'NotFoundError' || name === 'DevicesNotFoundError'

  if (isDenied) {
    return 'photo.denied'
  }

  if (isBusy) {
    return 'photo.busy'
  }

  if (isMissing) {
    return isCustom ? 'photo.gone' : 'photo.noCamera'
  }

  return 'photo.failed'
}

export function cameraStop(stream?: MediaStream | null): void {
  if (!stream) {
    return
  }

  for (const track of stream.getTracks()) {
    track.stop()
  }
}
