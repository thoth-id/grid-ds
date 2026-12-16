import type { GridStringKey } from './i18n'

export function cameraConstraints(camera?: string | null): MediaStreamConstraints {
  if (camera === 'front') {
    return {
      audio: false,
      video: { facingMode: { ideal: 'user' } }
    }
  }

  if (camera === 'back' || !camera) {
    return {
      audio: false,
      video: { facingMode: { ideal: 'environment' } }
    }
  }

  return {
    audio: false,
    video: { deviceId: { exact: camera } }
  }
}

export function cameraError(error: unknown, isCustom?: boolean): GridStringKey {
  const name = typeof error === 'object' && error !== null && 'name' in error ? error.name : undefined

  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'photo.denied'
  }

  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
    return 'photo.busy'
  }

  if (name === 'OverconstrainedError' || name === 'NotFoundError' || name === 'DevicesNotFoundError') {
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
