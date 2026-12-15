import type { GridStringKey } from './i18n';

export function cameraConstraints(camera?: string | null): MediaStreamConstraints {
  if (camera === 'front') return { video: { facingMode: { ideal: 'user' } }, audio: false };
  if (camera === 'back' || !camera) return { video: { facingMode: { ideal: 'environment' } }, audio: false };
  return { video: { deviceId: { exact: camera } }, audio: false };
}

export function cameraError(e: unknown, custom?: boolean): GridStringKey {
  const n = typeof e === 'object' && e !== null && 'name' in e ? e.name : undefined;
  if (n === 'NotAllowedError' || n === 'SecurityError') return 'photo.denied';
  if (n === 'NotReadableError' || n === 'TrackStartError' || n === 'AbortError') return 'photo.busy';
  if (n === 'OverconstrainedError' || n === 'NotFoundError' || n === 'DevicesNotFoundError') return custom ? 'photo.gone' : 'photo.noCamera';
  return 'photo.failed';
}

export function cameraStop(stream?: MediaStream | null): void {
  if (stream) stream.getTracks().forEach((tr) => { tr.stop(); });
}
