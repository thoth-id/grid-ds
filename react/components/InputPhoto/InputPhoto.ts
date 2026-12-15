import { cameraConstraints, cameraError, cameraStop } from '../../../core/lib/camera';
import type { GridStringKey } from '../../../core/lib/i18n';
import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import { Input } from '../Input/Input';
import { Spinner } from '../Spinner/Spinner';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { inputChain, inputField, inputId, inputRef, inputWrap } from '../../shared/input';
import type { InputBaseProps } from '../../shared/input';
import { pickerAttrs } from '../../shared/pickers';
import { h, useEffect, useRef, useState } from '../../shared/react';
import type { Attributes, ButtonHTMLAttributes, ChangeEvent, ForwardRefExoticComponent, ReactNode, RefAttributes } from 'react';

/** A camera the browser can use. `id` works as a `camera` value. */
export interface InputPhotoCamera {
  id: string;
  label: string;
}
export interface InputPhotoOwnProps {
  /** `'back'` (default) or `'front'` pick by direction; any other string is a camera `id` from `onCamerasChange`. Desktops use the camera they have. */
  camera?: 'front' | 'back' | (string & Record<never, never>);
  /** Cameras the browser reports. Runs after the camera is allowed, since names are hidden before. Use it for your own picker. */
  onCamerasChange?: (cameras: InputPhotoCamera[]) => void;
}
/** Native attributes of the main button */
export type InputPhotoNative = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'>;
/** The value is the `File` (JPEG) taken, or `null` */
export type InputPhotoProps = InputBaseProps<File | null, HTMLButtonElement, InputPhotoOwnProps, InputPhotoNative>;

type InputPhotoStage = 'idle' | 'starting' | 'live';
type InputPhotoButton = ButtonHTMLAttributes<HTMLButtonElement> & RefAttributes<HTMLButtonElement>;

const InputPhoto: ForwardRefExoticComponent<InputPhotoProps & RefAttributes<HTMLButtonElement>> = inputField<File | null, HTMLButtonElement, InputPhotoProps>(function InputPhoto(p, ref) {
  const t = useT();
  const id = inputId(p);
  const vs = useControlled(p.value, p.defaultValue === undefined ? null : p.defaultValue), file = vs[0], setValue = vs[1];
  const ss = useState<InputPhotoStage>('idle'), stage = ss[0], setStage = ss[1];
  const es = useState<GridStringKey | null>(null), err = es[0], setErr = es[1];
  const cs = useState<InputPhotoCamera[]>([]), cams = cs[0], setCams = cs[1];
  const as = useState(''), active = as[0], setActive = as[1];
  const shs = useState<{ file: File; url: string } | null>(null), shot = shs[0], setShot = shs[1];
  const us = useState<string | null>(null), url = us[0], setUrl = us[1];
  const rs = useState(false), ready = rs[0], setReady = rs[1];
  const ms = useState(false), mirror = ms[0], setMirror = ms[1];
  const frozen = !!(p.locked || p.disabled);
  const input = useRef<HTMLInputElement>(null), main = useRef<HTMLButtonElement | null>(null), video = useRef<HTMLVideoElement | null>(null), stream = useRef<MediaStream | null>(null);
  const run = useRef(0), focusNext = useRef(false), seen = useRef('');
  const cam = useRef<string | undefined>(p.camera), running = useRef<string | null | undefined>(null), track = useRef({ id: '', label: '' });
  const setMain = inputRef(ref, main);
  const onCams = useRef<InputPhotoOwnProps['onCamerasChange']>(undefined);
  onCams.current = p.onCamerasChange;

  function stop() {
    run.current++;
    cameraStop(stream.current);
    stream.current = null;
  }
  function reset() {
    stop();
    setStage('idle');
    setShot(null);
  }
  useEffect(function () { return stop; }, []);
  useEffect(function () { if (frozen) reset(); }, [frozen]);

  useEffect(function () {
    if (!file) { setUrl(null); return undefined; }
    const u = URL.createObjectURL(file);
    setUrl(u);
    return function () { URL.revokeObjectURL(u); };
  }, [file]);
  useEffect(function () {
    if (!shot) return undefined;
    return function () { URL.revokeObjectURL(shot.url); };
  }, [shot]);

  useEffect(function () {
    const el = input.current;
    if (!el || typeof DataTransfer === 'undefined') return;
    const cur = Array.from(el.files || []);
    const list = file ? [file] : [];
    if (cur.length === list.length && cur.every(function (f, i) { return f === list[i]; })) return;
    const dt = new DataTransfer();
    list.forEach(function (f) { dt.items.add(f); });
    el.files = dt.files;
  });

  useEffect(function () {
    if (!focusNext.current) return;
    focusNext.current = false;
    if (main.current) main.current.focus();
  }, [stage, shot, file]);

  function listCameras(mine: number) {
    const md = navigator.mediaDevices;
    if (!md || !md.enumerateDevices) return;
    md.enumerateDevices().then(function (all) {
      if (mine !== run.current) return;
      const list = all.filter(function (d) { return d.kind === 'videoinput'; }).map(function (d, i) {
        return { id: d.deviceId, label: d.label || t('photo.camera', { n: i + 1 }) };
      });
      setCams(list);
      if (!track.current.id && track.current.label) {
        const hit = list.filter(function (c) { return c.label === track.current.label; })[0];
        if (hit) setActive(hit.id);
      }
      const key = JSON.stringify(list);
      if (key !== seen.current) {
        seen.current = key;
        if (onCams.current) onCams.current(list);
      }
    }, function () {});
  }

  function lost(mine: number, key: GridStringKey) {
    if (mine !== run.current) return;
    stop();
    setShot(null);
    setStage('idle');
    setErr(key);
  }

  function start(camera?: string) {
    if (frozen) return;
    const md = typeof navigator !== 'undefined' ? navigator.mediaDevices : null;
    stop();
    setShot(null);
    setReady(false);
    if (!md || !md.getUserMedia) {
      setErr(window.isSecureContext === false ? 'photo.insecure' : 'photo.noCamera');
      setStage('idle');
      return;
    }
    const want = camera === undefined ? cam.current : camera;
    const custom = want !== 'front' && want !== 'back' && !!want;
    cam.current = want;
    const mine = ++run.current;
    setErr(null);
    setStage('starting');
    let req: Promise<MediaStream>;
    try { req = md.getUserMedia(cameraConstraints(want)); } catch (e) { req = Promise.reject(e); }
    req.then(function (s) {
      if (mine !== run.current) { cameraStop(s); return; }
      stream.current = s;
      running.current = want;
      const tr = s.getVideoTracks()[0], st: MediaTrackSettings = tr && tr.getSettings ? tr.getSettings() : {};
      track.current = { id: st.deviceId || '', label: (tr && tr.label) || '' };
      setActive(track.current.id);
      setMirror(st.facingMode === 'user');
      if (tr && tr.addEventListener) tr.addEventListener('ended', function () { lost(mine, 'photo.noCamera'); });
      setStage('live');
      listCameras(mine);
    }, function (e) {
      if (mine !== run.current) return;
      if (custom) cam.current = p.camera;
      setErr(cameraError(e, custom));
      setStage('idle');
    });
  }

  const camProp = useRef(p.camera);
  useEffect(function () {
    if (camProp.current === p.camera) return;
    camProp.current = p.camera;
    cam.current = p.camera;
    if ((stage === 'live' || stage === 'starting') && !shot) start(p.camera);
  }, [p.camera]);

  useEffect(function () {
    const md = typeof navigator !== 'undefined' ? navigator.mediaDevices : null;
    if (stage !== 'live' || !md || !md.addEventListener) return undefined;
    function changed() { listCameras(run.current); }
    md.addEventListener('devicechange', changed);
    return function () { md.removeEventListener('devicechange', changed); };
  }, [stage]);

  function attach(el: HTMLVideoElement | null) {
    video.current = el;
    if (el && stream.current && el.srcObject !== stream.current) {
      el.srcObject = stream.current;
      const pl = el.play && el.play();
      if (pl && pl.catch) pl.catch(function () {});
    }
  }

  function capture() {
    const v = video.current;
    if (frozen || !ready) return;
    if (!v || !v.videoWidth) { setErr('photo.failed'); return; }
    const mine = run.current;
    const cv = document.createElement('canvas');
    cv.width = v.videoWidth;
    cv.height = v.videoHeight;
    const ctx = cv.getContext('2d');
    if (ctx) ctx.drawImage(v, 0, 0, cv.width, cv.height);
    cv.toBlob(function (blob) {
      if (mine !== run.current) return;
      if (!blob) { setErr('photo.failed'); return; }
      const now = Date.now();
      const f = new File([blob], 'photo-' + now + '.jpg', { type: 'image/jpeg', lastModified: now });
      focusNext.current = true;
      setErr(null);
      setShot({ file: f, url: URL.createObjectURL(f) });
    }, 'image/jpeg', 0.92);
  }
  function confirm() {
    if (frozen || !shot) return;
    const f = shot.file;
    stop();
    focusNext.current = true;
    setShot(null);
    setStage('idle');
    setValue(f);
    if (p.onValueChange) p.onValueChange(f);
  }
  function retake() {
    if (frozen) return;
    focusNext.current = true;
    if (!shot) start();
    else if (running.current !== cam.current) start();
    else setShot(null);
  }
  function cancel() {
    focusNext.current = true;
    reset();
  }
  function remove() {
    if (p.locked) return;
    focusNext.current = true;
    setValue(null);
    if (p.onValueChange) p.onValueChange(null);
  }

  const trigger: InputPhotoButton = { ...pickerAttrs(p, id), ref: setMain, type: 'button', 'aria-readonly': undefined, 'aria-disabled': p.locked || undefined };
  function btn(cls: string, onClick: () => void): InputPhotoButton {
    return { ...trigger, className: 'gds-btn gds-btn--' + cls + ' gds-btn--md', onClick: inputChain(p, 'onClick', onClick) };
  }
  function plain(cls: string, label: string, icon: IconName, onClick: () => void, extra: Attributes) {
    return h('button', { type: 'button', className: 'gds-btn gds-btn--' + cls + ' gds-btn--md', disabled: p.disabled || undefined, 'aria-disabled': p.locked || undefined, onClick: function () { if (!frozen) onClick(); }, ...extra },
      h(Icon, { name: icon }), label);
  }

  const say = err ? t(err) : (stage !== 'idle' && !ready && !shot) ? t('photo.starting') : shot ? t('photo.alt') : '';
  let frame: ReactNode, bar: ReactNode;
  if (stage === 'live' || stage === 'starting') {
    frame = [
      h('video', {
        key: 'v', ref: attach, className: cx('gds-photo-media', mirror && 'gds-photo-mirror'), playsInline: true, muted: true, autoPlay: true, 'aria-hidden': true,
        onLoadedMetadata: function () { setReady(true); }, onPlaying: function () { setReady(true); }
      }),
      shot && h('img', { key: 'i', className: 'gds-photo-media gds-photo-shot', src: shot.url, alt: t('photo.alt') }),
      !ready && h('div', { key: 's', className: 'gds-photo-status', 'aria-hidden': true }, h(Spinner, { size: 'sm', label: null }), t('photo.starting'))
    ];
    bar = shot
      ? [h('button', { ...btn('primary', confirm), key: 'u' }, h(Icon, { name: 'check' }), t('photo.use')), plain('secondary', t('photo.retake'), 'replay', retake, { key: 'r' })]
      : [
        h('button', { ...btn('primary', capture), key: 'c', 'aria-disabled': p.locked || !ready || undefined }, h(Icon, { name: 'photo_camera' }), t('photo.capture')),
        cams.length > 1 && h('div', { key: 'w', className: 'gds-native gds-photo-switch' },
          h('select', {
            className: 'gds-input gds-native-select', value: active, 'aria-label': t('photo.switch'),
            onChange: function (e: ChangeEvent<HTMLSelectElement>) { start(e.target.value); }
          }, cams.map(function (c) { return h('option', { key: c.id, value: c.id }, c.label); })),
          h(Icon, { name: 'cameraswitch', className: 'gds-native-icon' })),
        plain('ghost', t('photo.cancel'), 'close', cancel, { key: 'x' })
      ];
  } else if (file) {
    frame = url && h('img', { className: 'gds-photo-media', src: url, alt: t('photo.alt') });
    bar = [h('button', { ...btn('secondary', retake), key: 'r' }, h(Icon, { name: 'replay' }), t('photo.retake')),
      !p.locked && plain('ghost', t('photo.remove'), 'delete', remove, { key: 'd' })];
  } else {
    frame = h('div', { className: 'gds-photo-empty' },
      h(Icon, { name: 'photo_camera', className: 'gds-photo-icon' }),
      h('button', btn('secondary', function () { focusNext.current = true; start(); }), t('photo.take')));
    bar = null;
  }

  return inputWrap(p, id, h('div', { className: cx('gds-photo', p.disabled && 'is-disabled') },
    h('input', { type: 'file', ref: input, className: 'gds-file-native', tabIndex: -1, 'aria-hidden': true, name: p.name, accept: 'image/jpeg', disabled: p.disabled || undefined }),
    h('div', { className: cx('gds-photo-frame', stage !== 'idle' && 'is-live', stage === 'idle' && !file && 'is-empty') }, frame),
    bar && h('div', { className: 'gds-photo-bar' }, bar),
    h('p', { className: cx('gds-photo-msg', err ? 'gds-error' : 'gds-sr'), 'aria-live': 'polite' }, say)));
}, { empty: null, pick: true });
Input.Photo = InputPhoto;

export { InputPhoto };
