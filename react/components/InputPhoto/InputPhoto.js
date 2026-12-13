// @exports InputPhoto
function inputPhotoConstraints(camera) {
  if (camera === 'front') return { video: { facingMode: { ideal: 'user' } }, audio: false };
  if (camera === 'back' || !camera) return { video: { facingMode: { ideal: 'environment' } }, audio: false };
  return { video: { deviceId: { exact: camera } }, audio: false };
}

function inputPhotoError(e, custom) {
  var n = e && e.name;
  if (n === 'NotAllowedError' || n === 'SecurityError') return 'photo.denied';
  if (n === 'NotReadableError' || n === 'TrackStartError' || n === 'AbortError') return 'photo.busy';
  if (n === 'OverconstrainedError' || n === 'NotFoundError' || n === 'DevicesNotFoundError') return custom ? 'photo.gone' : 'photo.noCamera';
  return 'photo.failed';
}

function inputPhotoStop(stream) {
  if (stream) stream.getTracks().forEach(function (tr) { tr.stop(); });
}

var InputPhoto = inputField(function InputPhoto(p, ref) {
  var t = useT();
  var id = inputId(p);
  var vs = useControlled(p.value, p.defaultValue === undefined ? null : p.defaultValue), file = vs[0], setValue = vs[1];
  var ss = useState('idle'), stage = ss[0], setStage = ss[1];
  var es = useState(null), err = es[0], setErr = es[1];
  var cs = useState([]), cams = cs[0], setCams = cs[1];
  var as = useState(''), active = as[0], setActive = as[1];
  var shs = useState(null), shot = shs[0], setShot = shs[1];
  var us = useState(null), url = us[0], setUrl = us[1];
  var rs = useState(false), ready = rs[0], setReady = rs[1];
  var ms = useState(false), mirror = ms[0], setMirror = ms[1];
  var frozen = !!(p.locked || p.disabled);
  var input = useRef(null), main = useRef(null), video = useRef(null), stream = useRef(null);
  var run = useRef(0), focusNext = useRef(false), seen = useRef('');
  var cam = useRef(p.camera), running = useRef(null), track = useRef({ id: '', label: '' });
  var setMain = inputRef(ref, main);
  var onCams = useRef(null);
  onCams.current = p.onCamerasChange;

  function stop() {
    run.current++;
    inputPhotoStop(stream.current);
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
    var u = URL.createObjectURL(file);
    setUrl(u);
    return function () { URL.revokeObjectURL(u); };
  }, [file]);
  useEffect(function () {
    if (!shot) return undefined;
    return function () { URL.revokeObjectURL(shot.url); };
  }, [shot]);

  useEffect(function () {
    var el = input.current;
    if (!el || typeof DataTransfer === 'undefined') return;
    var cur = Array.prototype.slice.call(el.files || []);
    var list = file ? [file] : [];
    if (cur.length === list.length && cur.every(function (f, i) { return f === list[i]; })) return;
    var dt = new DataTransfer();
    list.forEach(function (f) { dt.items.add(f); });
    el.files = dt.files;
  });

  useEffect(function () {
    if (!focusNext.current) return;
    focusNext.current = false;
    if (main.current) main.current.focus();
  }, [stage, shot, file]);

  function listCameras(mine) {
    var md = navigator.mediaDevices;
    if (!md || !md.enumerateDevices) return;
    md.enumerateDevices().then(function (all) {
      if (mine !== run.current) return;
      var list = all.filter(function (d) { return d.kind === 'videoinput'; }).map(function (d, i) {
        return { id: d.deviceId, label: d.label || t('photo.camera', { n: i + 1 }) };
      });
      setCams(list);
      if (!track.current.id && track.current.label) {
        var hit = list.filter(function (c) { return c.label === track.current.label; })[0];
        if (hit) setActive(hit.id);
      }
      var key = JSON.stringify(list);
      if (key !== seen.current) {
        seen.current = key;
        if (onCams.current) onCams.current(list);
      }
    }, function () {});
  }

  function lost(mine, key) {
    if (mine !== run.current) return;
    stop();
    setShot(null);
    setStage('idle');
    setErr(key);
  }

  function start(camera) {
    if (frozen) return;
    var md = typeof navigator !== 'undefined' ? navigator.mediaDevices : null;
    stop();
    setShot(null);
    setReady(false);
    if (!md || !md.getUserMedia) {
      setErr(window.isSecureContext === false ? 'photo.insecure' : 'photo.noCamera');
      setStage('idle');
      return;
    }
    var want = camera === undefined ? cam.current : camera;
    var custom = want !== 'front' && want !== 'back' && !!want;
    cam.current = want;
    var mine = ++run.current;
    setErr(null);
    setStage('starting');
    var req;
    try { req = md.getUserMedia(inputPhotoConstraints(want)); } catch (e) { req = Promise.reject(e); }
    req.then(function (s) {
      if (mine !== run.current) { inputPhotoStop(s); return; }
      stream.current = s;
      running.current = want;
      var tr = s.getVideoTracks()[0], st = tr && tr.getSettings ? tr.getSettings() : {};
      track.current = { id: st.deviceId || '', label: (tr && tr.label) || '' };
      setActive(track.current.id);
      setMirror(st.facingMode === 'user');
      if (tr && tr.addEventListener) tr.addEventListener('ended', function () { lost(mine, 'photo.noCamera'); });
      setStage('live');
      listCameras(mine);
    }, function (e) {
      if (mine !== run.current) return;
      if (custom) cam.current = p.camera;
      setErr(inputPhotoError(e, custom));
      setStage('idle');
    });
  }

  var camProp = useRef(p.camera);
  useEffect(function () {
    if (camProp.current === p.camera) return;
    camProp.current = p.camera;
    cam.current = p.camera;
    if ((stage === 'live' || stage === 'starting') && !shot) start(p.camera);
  }, [p.camera]);

  useEffect(function () {
    var md = typeof navigator !== 'undefined' ? navigator.mediaDevices : null;
    if (stage !== 'live' || !md || !md.addEventListener) return undefined;
    function changed() { listCameras(run.current); }
    md.addEventListener('devicechange', changed);
    return function () { md.removeEventListener('devicechange', changed); };
  }, [stage]);

  function attach(el) {
    video.current = el;
    if (el && stream.current && el.srcObject !== stream.current) {
      el.srcObject = stream.current;
      var pl = el.play && el.play();
      if (pl && pl.catch) pl.catch(function () {});
    }
  }

  function capture() {
    var v = video.current;
    if (frozen || !ready) return;
    if (!v || !v.videoWidth) { setErr('photo.failed'); return; }
    var mine = run.current;
    var cv = document.createElement('canvas');
    cv.width = v.videoWidth;
    cv.height = v.videoHeight;
    cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
    cv.toBlob(function (blob) {
      if (mine !== run.current) return;
      if (!blob) { setErr('photo.failed'); return; }
      var now = Date.now();
      var f = new File([blob], 'photo-' + now + '.jpg', { type: 'image/jpeg', lastModified: now });
      focusNext.current = true;
      setErr(null);
      setShot({ file: f, url: URL.createObjectURL(f) });
    }, 'image/jpeg', 0.92);
  }
  function confirm() {
    if (frozen || !shot) return;
    var f = shot.file;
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

  var trigger = Object.assign(pickerAttrs(p, id), { ref: setMain, type: 'button', 'aria-readonly': undefined, 'aria-disabled': p.locked || undefined });
  function btn(cls, onClick) {
    return Object.assign({}, trigger, { className: 'gds-btn gds-btn--' + cls + ' gds-btn--md', onClick: inputChain(p, 'onClick', onClick) });
  }
  function plain(cls, label, icon, onClick, extra) {
    return h('button', Object.assign({ type: 'button', className: 'gds-btn gds-btn--' + cls + ' gds-btn--md', disabled: p.disabled || undefined, 'aria-disabled': p.locked || undefined, onClick: function () { if (!frozen) onClick(); } }, extra),
      h(Icon, { name: icon }), label);
  }

  var say = err ? t(err) : (stage !== 'idle' && !ready && !shot) ? t('photo.starting') : shot ? t('photo.alt') : '';
  var frame, bar;
  if (stage === 'live' || stage === 'starting') {
    var review = !!shot;
    frame = [
      h('video', {
        key: 'v', ref: attach, className: cx('gds-photo-media', mirror && 'gds-photo-mirror'), playsInline: true, muted: true, autoPlay: true, 'aria-hidden': true,
        onLoadedMetadata: function () { setReady(true); }, onPlaying: function () { setReady(true); }
      }),
      review && h('img', { key: 'i', className: 'gds-photo-media gds-photo-shot', src: shot.url, alt: t('photo.alt') }),
      !ready && h('div', { key: 's', className: 'gds-photo-status', 'aria-hidden': true }, h(Spinner, { size: 'sm', label: null }), t('photo.starting'))
    ];
    bar = review
      ? [h('button', Object.assign(btn('primary', confirm), { key: 'u' }), h(Icon, { name: 'check' }), t('photo.use')), plain('secondary', t('photo.retake'), 'replay', retake, { key: 'r' })]
      : [
        h('button', Object.assign(btn('primary', capture), { key: 'c', 'aria-disabled': p.locked || !ready || undefined }), h(Icon, { name: 'photo_camera' }), t('photo.capture')),
        cams.length > 1 && h('div', { key: 'w', className: 'gds-native gds-photo-switch' },
          h('select', {
            className: 'gds-input gds-native-select', value: active, 'aria-label': t('photo.switch'),
            onChange: function (e) { start(e.target.value); }
          }, cams.map(function (c) { return h('option', { key: c.id, value: c.id }, c.label); })),
          h(Icon, { name: 'cameraswitch', className: 'gds-native-icon' })),
        plain('ghost', t('photo.cancel'), 'close', cancel, { key: 'x' })
      ];
  } else if (file) {
    frame = url && h('img', { className: 'gds-photo-media', src: url, alt: t('photo.alt') });
    bar = [h('button', Object.assign(btn('secondary', retake), { key: 'r' }), h(Icon, { name: 'replay' }), t('photo.retake')),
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
