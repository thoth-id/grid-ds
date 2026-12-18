window.__tests = window.__tests || {};

window.__tests['input_photo'] = async function () {
  var out = {}, failed = [];
  function until(fn) {
    return new Promise(function (r) {
      var n = 0, i = setInterval(function () { if (fn() || ++n > 100) { clearInterval(i); r(); } }, 50);
    });
  }
  function ready(b) {
    return until(function () { var c = by(b, 'Capture'); return c && !c.hasAttribute('aria-disabled'); });
  }
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };
  function is(name, got, want) {
    out[name] = got;
    if (JSON.stringify(got) !== JSON.stringify(want)) failed.push(name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want));
  }
  var w = frame('InputPhoto'), d = w.document, G = w.Grid, h = w.React.createElement;
  function mount(node) {
    var box = d.createElement('div'), root = w.ReactDOM.createRoot(box);
    d.body.appendChild(box);
    root.render(node);
    return { box: box, root: root };
  }
  function label(b) { return b.textContent.replace(/^[a-z_]+/, ''); }
  function by(box, text) {
    return Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return label(b) === text; })[0];
  }

  function fake(opts) {
    opts = opts || {};
    var f = { calls: [], streams: [], devices: opts.devices || [
      { kind: 'videoinput', deviceId: 'cam-back', label: 'Back camera' },
      { kind: 'videoinput', deviceId: 'cam-front', label: 'Front camera' },
      { kind: 'audioinput', deviceId: 'mic', label: 'Mic' }
    ] };
    f.api = {
      getUserMedia: function (c) {
        f.calls.push(c);
        if (opts.fail) return Promise.reject(new w.DOMException('x', opts.fail));
        if (opts.hold) return new Promise(function (res) { f.release = function () { res(make(c)); }; });
        return Promise.resolve(make(c));
      },
      enumerateDevices: function () { return Promise.resolve(f.devices); },
      addEventListener: function () {},
      removeEventListener: function () {}
    };
    function make(c) {
        var cv = d.createElement('canvas');
        cv.width = 320; cv.height = 240;
        var x = cv.getContext('2d'), n = 0;
        function paint() { x.fillStyle = n++ % 2 ? '#468' : '#864'; x.fillRect(0, 0, 320, 240); }
        paint();
        var timer = w.setInterval(paint, 40);
        var s = cv.captureStream(15), tr = s.getVideoTracks()[0];
        var id = c.video.deviceId ? c.video.deviceId.exact : 'cam-back';
        tr.getSettings = function () { return { deviceId: id, facingMode: opts.facing }; };
        var stop = tr.stop.bind(tr);
        tr.stop = function () { w.clearInterval(timer); stop(); };
        f.streams.push(s);
        return s;
    }
    return f;
  }
  function install(f) { Object.defineProperty(w.navigator, 'mediaDevices', { value: f ? f.api : undefined, configurable: true }); }
  function ended(s) { return s.getTracks().every(function (tr) { return tr.readyState === 'ended'; }); }

  var f = fake(); install(f);
  var log = [], cams = [], ref = w.React.createRef();
  var m = mount(h(G.Input.Photo, { ref: ref, label: 'Face', name: 'face', onValueChange: function (v) { log.push(v); }, onCamerasChange: function (c) { cams.push(c); } }));
  await wait();
  var box = m.box, start = box.querySelector('.gds-photo-empty button');
  is('idle', [ref.current === start, label(start), !!box.querySelector('video'), f.calls.length], [true, 'Take photo', false, 0]);
  start.click(); await ready(box);
  is('live', [f.calls[0].video.facingMode.ideal, !!box.querySelector('video'), box.querySelector('video').videoWidth > 0, !!by(box, 'Capture')], ['environment', true, true, true]);
  is('cameras', [cams.length, cams[0] && cams[0].map(function (c) { return c.id + ':' + c.label; })], [1, ['cam-back:Back camera', 'cam-front:Front camera']]);
  var sel = box.querySelector('select');
  is('switch_list', [sel && Array.prototype.map.call(sel.options, function (o) { return o.textContent; }), sel && sel.value], [['Back camera', 'Front camera'], 'cam-back']);

  by(box, 'Capture').click(); await until(function () { return box.querySelector('.gds-photo-shot'); });
  is('review', [!!box.querySelector('.gds-photo-shot'), !!by(box, 'Use photo'), !!by(box, 'Retake'), log.length], [true, true, true, 0]);
  by(box, 'Retake').click(); await wait(100);
  is('retake', [!!box.querySelector('.gds-photo-shot'), !!by(box, 'Capture'), ended(f.streams[0])], [false, true, false]);
  by(box, 'Capture').click(); await until(function () { return box.querySelector('.gds-photo-shot'); });
  by(box, 'Use photo').click(); await wait(100);
  var shot = log[0];
  is('confirm', [log.length, Object.prototype.toString.call(shot), /^photo-\d+\.jpg$/.test(shot && shot.name), shot && shot.type, shot && shot.size > 0], [1, '[object File]', true, 'image/jpeg', true]);
  is('stopped_on_confirm', [f.streams.length, ended(f.streams[0]), !!box.querySelector('video')], [1, true, false]);
  var hid = box.querySelector('input[type=file]');
  is('hidden_input', [hid.name, hid.files.length, hid.files[0] === shot], ['face', 1, true]);
  var shown = box.querySelector('.gds-photo-media');
  is('value_shown', [shown && shown.tagName, !!by(box, 'Retake'), !!by(box, 'Remove photo'), ref.current === by(box, 'Retake')], ['IMG', true, true, true]);

  by(box, 'Retake').click(); await ready(box);
  sel = box.querySelector('select');
  sel.value = 'cam-front';
  sel.dispatchEvent(new w.Event('change', { bubbles: true })); await ready(box);
  is('switch', [f.calls.length, f.calls[2].video.deviceId.exact, ended(f.streams[1]), ended(f.streams[2]), box.querySelector('select').value], [3, 'cam-front', true, false, 'cam-front']);
  by(box, 'Cancel').click(); await wait(100);
  is('cancel', [ended(f.streams[2]), log.length, !!box.querySelector('.gds-photo-media'), hid.files.length], [true, 1, true, 1]);
  by(box, 'Remove photo').click(); await wait(100);
  is('remove', [log.length, log[1], hid.files.length, !!box.querySelector('.gds-photo-empty')], [2, null, 0, true]);

  by(box, 'Take photo').click(); await ready(box);
  var live = f.streams[f.streams.length - 1];
  m.root.unmount(); await wait(100);
  is('unmount_stops', ended(live), true);

  var g = fake(); install(g);
  var m2 = mount(h(G.Input.Photo, { label: 'Selfie', camera: 'front' }));
  await wait();
  m2.box.querySelector('.gds-photo-empty button').click(); await wait(300);
  is('camera_front', g.calls[0].video.facingMode.ideal, 'user');
  by(m2.box, 'Cancel').click(); await wait();
  var m3 = mount(h(G.Input.Photo, { label: 'Id', camera: 'cam-front' }));
  await wait();
  m3.box.querySelector('.gds-photo-empty button').click(); await wait(300);
  is('camera_id', g.calls[1].video.deviceId.exact, 'cam-front');
  var single = fake({ devices: [{ kind: 'videoinput', deviceId: 'only', label: 'Webcam' }] }); install(single);
  var m4 = mount(h(G.Input.Photo, { label: 'One' }));
  await wait();
  m4.box.querySelector('.gds-photo-empty button').click(); await ready(m4.box); await wait(100);
  is('single_no_switch', !!m4.box.querySelector('select'), false);

  function failWith(name) {
    var x = fake({ fail: name }); install(x);
    var mm = mount(h(G.Input.Photo, { label: name }));
    return wait().then(function () {
      mm.box.querySelector('.gds-photo-empty button').click();
      return wait(100);
    }).then(function () {
      var msg = mm.box.querySelector('.gds-photo-msg');
      return [msg && msg.getAttribute('aria-live'), msg && msg.textContent, !!mm.box.querySelector('.gds-photo-empty')];
    });
  }
  is('denied', await failWith('NotAllowedError'), ['polite', 'Camera access is blocked. Allow it in the browser settings and try again.', true]);
  is('busy', await failWith('NotReadableError'), ['polite', 'The camera is in use by another app. Close it and try again.', true]);
  is('not_found', await failWith('NotFoundError'), ['polite', 'No camera was found on this device.', true]);
  install(null);
  var m5 = mount(h(G.Input.Photo, { label: 'None' }));
  await wait();
  m5.box.querySelector('.gds-photo-empty button').click(); await wait(100);
  is('no_media_devices', m5.box.querySelector('.gds-photo-msg').textContent, 'No camera was found on this device.');

  var lk = fake(); install(lk);
  var form = d.createElement('form');
  d.body.appendChild(form);
  var lbox = d.createElement('div');
  form.appendChild(lbox);
  var held = new w.File([new w.ArrayBuffer(10)], 'photo-1.jpg', { type: 'image/jpeg' }), lref = w.React.createRef(), lock = [];
  w.ReactDOM.createRoot(lbox).render(h(G.Input.Photo, { ref: lref, label: 'Locked', name: 'lk', locked: true, defaultValue: held, onValueChange: function (v) { lock.push(v); } }));
  await wait();
  var lb = lbox.querySelector('button');
  lb.focus(); lb.click(); await wait(100);
  var sent = new w.FormData(form).get('lk');
  is('locked', [d.activeElement === lb, lref.current === lb, lb.getAttribute('aria-disabled'), lk.calls.length, !by(lbox, 'Remove photo'), lock.length, sent && sent.name, !!lbox.querySelector('.gds-field.is-locked')], [true, true, 'true', 0, true, 0, 'photo-1.jpg', true]);

  var dbox = d.createElement('div');
  d.body.appendChild(dbox);
  w.ReactDOM.createRoot(dbox).render(h(G.Input.Photo, { label: 'Off', name: 'off', disabled: true }));
  await wait();
  var db = dbox.querySelector('button');
  db.click(); await wait(50);
  is('disabled', [db.disabled, lk.calls.length, new w.FormData(form).has('off')], [true, 0, false]);

  install(f);
  var fz = mount(h(G.Input.Photo, { label: 'Freeze', locked: false }));
  await wait();
  fz.box.querySelector('.gds-photo-empty button').click(); await ready(fz.box);
  var fs = f.streams[f.streams.length - 1];
  fz.root.render(h(G.Input.Photo, { label: 'Freeze', locked: true })); await wait(100);
  is('stops_when_locked', [ended(fs), !!fz.box.querySelector('video')], [true, false]);

  var live = function (b) { return b.querySelector('.gds-photo-msg'); };
  var hf = fake({ hold: true }); install(hf);
  var mh = mount(h(G.Input.Photo, { label: 'Hold' }));
  await wait();
  mh.box.querySelector('.gds-photo-empty button').click(); await wait(100);
  var cap = by(mh.box, 'Capture');
  cap.click(); await wait(50);
  is('not_ready', [cap.getAttribute('aria-disabled'), live(mh.box).textContent, live(mh.box).getAttribute('aria-live'), !!mh.box.querySelector('.gds-photo-status'), !!mh.box.querySelector('.gds-photo-shot'), d.activeElement === cap], ['true', 'Starting camera', 'polite', true, false, true]);
  hf.release(); await until(function () { return !by(mh.box, 'Capture').hasAttribute('aria-disabled'); });
  is('ready', [by(mh.box, 'Capture').hasAttribute('aria-disabled'), live(mh.box).textContent, !!mh.box.querySelector('.gds-photo-status'), mh.box.querySelector('video').getAttribute('aria-hidden')], [false, '', false, 'true']);
  by(mh.box, 'Capture').click(); await until(function () { return mh.box.querySelector('.gds-photo-shot'); });
  is('live_region_photo', [live(mh.box).textContent, live(mh.box).className.indexOf('gds-sr') >= 0], ['Photo taken', true]);
  mh.root.unmount(); await wait(100);

  var slowBlob = w.HTMLCanvasElement.prototype.toBlob, urls = 0, mkUrl = w.URL.createObjectURL;
  w.HTMLCanvasElement.prototype.toBlob = function (cb, a, b) { var self = this; w.setTimeout(function () { slowBlob.call(self, cb, a, b); }, 400); };
  w.URL.createObjectURL = function (x) { urls++; return mkUrl.call(w.URL, x); };
  var sf = fake(); install(sf);
  var ms = mount(h(G.Input.Photo, { label: 'Stale' }));
  await wait();
  ms.box.querySelector('.gds-photo-empty button').click(); await until(function () { return by(ms.box, 'Capture') && !by(ms.box, 'Capture').hasAttribute('aria-disabled'); });
  var before = urls;
  by(ms.box, 'Capture').click(); by(ms.box, 'Cancel').click(); await wait(900);
  is('stale_blob', [!!ms.box.querySelector('.gds-photo-shot'), urls - before, !!ms.box.querySelector('.gds-photo-empty')], [false, 0, true]);
  w.HTMLCanvasElement.prototype.toBlob = slowBlob;
  w.URL.createObjectURL = mkUrl;

  var ef = fake(); install(ef);
  var me = mount(h(G.Input.Photo, { label: 'Ended' }));
  await wait();
  me.box.querySelector('.gds-photo-empty button').click(); await until(function () { return by(me.box, 'Capture'); }); await wait(100);
  ef.streams[0].getVideoTracks()[0].dispatchEvent(new w.Event('ended')); await wait(100);
  is('track_ended', [live(me.box).textContent, !!me.box.querySelector('.gds-photo-empty'), !!me.box.querySelector('video'), ended(ef.streams[0])], ['No camera was found on this device.', true, false, true]);

  var gf = fake({ fail: 'OverconstrainedError' }); install(gf);
  var mg = mount(h(G.Input.Photo, { label: 'Gone', camera: 'old-id' }));
  await wait();
  mg.box.querySelector('.gds-photo-empty button').click(); await wait(100);
  is('stale_device', [live(mg.box).textContent, gf.calls[0].video.deviceId.exact], ['That camera is not available.', 'old-id']);

  var uf = fake({ facing: 'user' }); install(uf);
  var mu = mount(h(G.Input.Photo, { label: 'Mirror', camera: 'front' }));
  await wait();
  mu.box.querySelector('.gds-photo-empty button').click(); await until(function () { return by(mu.box, 'Capture') && !by(mu.box, 'Capture').hasAttribute('aria-disabled'); });
  var mirrored = mu.box.querySelector('video').classList.contains('gds-photo-mirror');
  by(mu.box, 'Capture').click(); await until(function () { return mu.box.querySelector('.gds-photo-shot'); });
  is('mirror', [mirrored, mu.box.querySelector('.gds-photo-shot').classList.contains('gds-photo-mirror')], [true, false]);
  var bf = fake(); install(bf);
  var mb = mount(h(G.Input.Photo, { label: 'Plain' }));
  await wait();
  mb.box.querySelector('.gds-photo-empty button').click(); await until(function () { return by(mb.box, 'Capture'); }); await wait(100);
  is('no_mirror', mb.box.querySelector('video').classList.contains('gds-photo-mirror'), false);

  var rf = fake(), rl = []; install(rf);
  var mr = mount(h(G.Input.Photo, { label: 'Retake', camera: 'back', onValueChange: function (v) { rl.push(v); } }));
  await wait();
  mr.box.querySelector('.gds-photo-empty button').click(); await until(function () { return by(mr.box, 'Capture') && !by(mr.box, 'Capture').hasAttribute('aria-disabled'); }); await wait(100);
  by(mr.box, 'Capture').click(); await until(function () { return mr.box.querySelector('.gds-photo-shot'); });
  mr.root.render(h(G.Input.Photo, { label: 'Retake', camera: 'front', onValueChange: function (v) { rl.push(v); } })); await wait(100);
  is('camera_prop_keeps_shot', [!!mr.box.querySelector('.gds-photo-shot'), rf.calls.length], [true, 1]);
  by(mr.box, 'Retake').click(); await ready(mr.box);
  is('retake_applies_camera', [rf.calls.length, rf.calls[1].video.facingMode.ideal, !!mr.box.querySelector('.gds-photo-shot')], [2, 'user', false]);
  var rs = mr.box.querySelector('select');
  rs.value = 'cam-back'; rs.dispatchEvent(new w.Event('change', { bubbles: true })); await until(function () { return by(mr.box, 'Capture') && !by(mr.box, 'Capture').hasAttribute('aria-disabled'); }); await wait(100);
  by(mr.box, 'Capture').click(); await until(function () { return mr.box.querySelector('.gds-photo-shot'); });
  by(mr.box, 'Use photo').click(); await wait(100);
  by(mr.box, 'Retake').click(); await wait(300);
  is('retake_last_camera', [rf.calls[3] && rf.calls[3].video.deviceId.exact, rl.length], ['cam-back', 1]);
  by(mr.box, 'Cancel').click(); await wait(50);

  if (failed.length) throw new Error(failed.join(' | '));
  return out;
};
