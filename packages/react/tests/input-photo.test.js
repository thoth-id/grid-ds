window.__tests = window.__tests || {}
window.__expectFalse = window.__expectFalse || {}

window.__expectFalse['input_photo'] = null

window.__tests['input_photo'] = async function () {
  const out = {}
  const failed = []

  function until(fn) {
    return new Promise((resolve) => {
      let n = 0
      const i = setInterval(() => {
        if (fn() || ++n > 100) {
          clearInterval(i)
          resolve()
        }
      }, 50)
    })
  }

  function ready(b) {
    return until(() => {
      const c = by(b, 'Capture')

      return c && !c.hasAttribute('aria-disabled')
    })
  }

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 50)
    })
  }

  function is(name, got, want) {
    out[name] = got

    if (JSON.stringify(got) !== JSON.stringify(want)) {
      failed.push(name + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want))
    }
  }

  const win = frame('InputPhoto')
  const doc = win.document
  const G = win.Grid
  const h = win.React.createElement

  function mount(node) {
    const box = doc.createElement('div')
    const root = win.ReactDOM.createRoot(box)

    doc.body.appendChild(box)
    root.render(node)

    return {
      box: box,
      root: root
    }
  }

  function label(b) {
    return b.textContent.replace(/^[a-z_]+/, '')
  }

  function by(box, text) {
    return Array.prototype.filter.call(box.querySelectorAll('button'), (b) => label(b) === text)[0]
  }

  function fake(opts) {
    opts = opts || {}
    const f = {
      calls: [],
      streams: [],
      devices: opts.devices ||
        [
          {
            kind: 'videoinput',
            deviceId: 'cam-back',
            label: 'Back camera'
          },
          {
            kind: 'videoinput',
            deviceId: 'cam-front',
            label: 'Front camera'
          },
          {
            kind: 'audioinput',
            deviceId: 'mic',
            label: 'Mic'
          }
        ]
    }

    f.api = {
      getUserMedia(c) {
        f.calls.push(c)

        if (opts.fail) {
          return Promise.reject(new win.DOMException('x', opts.fail))
        }

        if (opts.hold) {
          return new Promise((res) => {
            f.release = function () {
              res(make(c))
            }
          })
        }

        return Promise.resolve(make(c))
      },
      enumerateDevices() {
        return Promise.resolve(f.devices)
      },
      addEventListener() { },
      removeEventListener() { }
    }

    function make(c) {
      const cv = doc.createElement('canvas')

      cv.width = 320
      cv.height = 240
      const x = cv.getContext('2d')
      let n = 0

      function paint() {
        x.fillStyle = n++ % 2 ? '#468' : '#864'
        x.fillRect(0, 0, 320, 240)
      }

      paint()
      const timer = win.setInterval(paint, 40)
      const s = cv.captureStream(15)
      const tr = s.getVideoTracks()[0]
      const id = c.video.deviceId ? c.video.deviceId.exact : 'cam-back'

      tr.getSettings = function () {
        return {
          deviceId: id,
          facingMode: opts.facing
        }
      }
      const stop = tr.stop.bind(tr)

      tr.stop = function () {
        win.clearInterval(timer)
        stop()
      }
      f.streams.push(s)

      return s
    }

    return f
  }

  function install(f) {
    Object.defineProperty(win.navigator, 'mediaDevices', {
      value: f ? f.api : undefined,
      configurable: true
    })
  }

  function ended(s) {
    return s.getTracks().every((tr) => tr.readyState === 'ended')
  }

  const f = fake()

  install(f)
  const log = []
  const cams = []
  const ref = win.React.createRef()
  const m = mount(h(G.Input.Photo, {
    ref: ref,
    label: 'Face',
    name: 'face',
    onValueChange(v) {
      log.push(v)
    },
    onCamerasChange(c) {
      cams.push(c)
    }
  }))

  await wait()
  const box = m.box
  const start = box.querySelector('.gds-photo-empty button')

  is(
    'idle',
    [ref.current === start, label(start), !!box.querySelector('video'), f.calls.length],
    [true, 'Take photo', false, 0]
  )
  start.click()
  await ready(box)
  is(
    'live',
    [
      f.calls[0].video.facingMode.ideal,
      !!box.querySelector('video'),
      box.querySelector('video').videoWidth > 0,
      !!by(box, 'Capture')
    ],
    ['environment', true, true, true]
  )
  is(
    'cameras',
    [cams.length, cams[0] && cams[0].map((c) => c.id + ':' + c.label)],
    [1, ['cam-back:Back camera', 'cam-front:Front camera']]
  )
  let sel = box.querySelector('select')

  is(
    'switch_list',
    [sel && Array.prototype.map.call(sel.options, (o) => o.textContent), sel && sel.value],
    [['Back camera', 'Front camera'], 'cam-back']
  )

  by(box, 'Capture').click()
  await until(() => box.querySelector('.gds-photo-shot'))
  is(
    'review',
    [!!box.querySelector('.gds-photo-shot'), !!by(box, 'Use photo'), !!by(box, 'Retake'), log.length],
    [true, true, true, 0]
  )
  by(box, 'Retake').click()
  await wait(100)
  is(
    'retake',
    [!!box.querySelector('.gds-photo-shot'), !!by(box, 'Capture'), ended(f.streams[0])],
    [false, true, false]
  )
  by(box, 'Capture').click()
  await until(() => box.querySelector('.gds-photo-shot'))
  by(box, 'Use photo').click()
  await wait(100)
  const shot = log[0]

  is(
    'confirm',
    [
      log.length,
      Object.prototype.toString.call(shot),
      /^photo-\d+\.jpg$/.test(shot && shot.name),
      shot && shot.type,
      shot && shot.size > 0
    ],
    [1, '[object File]', true, 'image/jpeg', true]
  )
  is('stopped_on_confirm', [f.streams.length, ended(f.streams[0]), !!box.querySelector('video')], [1, true, false])
  const hid = box.querySelector('input[type=file]')

  is('hidden_input', [hid.name, hid.files.length, hid.files[0] === shot], ['face', 1, true])
  const shown = box.querySelector('.gds-photo-media')

  is(
    'value_shown',
    [shown && shown.tagName, !!by(box, 'Retake'), !!by(box, 'Remove photo'), ref.current === by(box, 'Retake')],
    ['IMG', true, true, true]
  )

  by(box, 'Retake').click()
  await ready(box)
  sel = box.querySelector('select')
  sel.value = 'cam-front'
  sel.dispatchEvent(new win.Event('change', {
    bubbles: true
  }))
  await ready(box)
  is(
    'switch',
    [
      f.calls.length,
      f.calls[2].video.deviceId.exact,
      ended(f.streams[1]),
      ended(f.streams[2]),
      box.querySelector('select').value
    ],
    [3, 'cam-front', true, false, 'cam-front']
  )
  by(box, 'Cancel').click()
  await wait(100)
  is(
    'cancel',
    [ended(f.streams[2]), log.length, !!box.querySelector('.gds-photo-media'), hid.files.length],
    [true, 1, true, 1]
  )
  by(box, 'Remove photo').click()
  await wait(100)
  is('remove', [log.length, log[1], hid.files.length, !!box.querySelector('.gds-photo-empty')], [2, null, 0, true])

  by(box, 'Take photo').click()
  await ready(box)
  let live = f.streams[f.streams.length - 1]

  m.root.unmount()
  await wait(100)
  is('unmount_stops', ended(live), true)

  const g = fake()

  install(g)
  const m2 = mount(h(G.Input.Photo, {
    label: 'Selfie',
    camera: 'front'
  }))

  await wait()
  m2.box.querySelector('.gds-photo-empty button').click()
  await wait(300)
  is('camera_front', g.calls[0].video.facingMode.ideal, 'user')
  by(m2.box, 'Cancel').click()
  await wait()
  const m3 = mount(h(G.Input.Photo, {
    label: 'Id',
    camera: 'cam-front'
  }))

  await wait()
  m3.box.querySelector('.gds-photo-empty button').click()
  await wait(300)
  is('camera_id', g.calls[1].video.deviceId.exact, 'cam-front')
  const single = fake({
    devices: [
      {
        kind: 'videoinput',
        deviceId: 'only',
        label: 'Webcam'
      }
    ]
  })

  install(single)
  const m4 = mount(h(G.Input.Photo, {
    label: 'One'
  }))

  await wait()
  m4.box.querySelector('.gds-photo-empty button').click()
  await ready(m4.box)
  await wait(100)
  is('single_no_switch', !!m4.box.querySelector('select'), false)

  function failWith(name) {
    const x = fake({
      fail: name
    })

    install(x)
    const mm = mount(h(G.Input.Photo, {
      label: name
    }))

    return wait
      ()
      .then(() => {
        mm.box.querySelector('.gds-photo-empty button').click()

        return wait(100)
      })
      .then(() => {
        const msg = mm.box.querySelector('.gds-photo-msg')

        return [
          msg && msg.getAttribute('aria-live'),
          msg && msg.textContent,
          !!mm.box.querySelector('.gds-photo-empty')
        ]
      })
  }

  is(
    'denied',
    await failWith('NotAllowedError'),
    ['polite', 'Camera access is blocked. Allow it in the browser settings and try again.', true]
  )
  is(
    'busy',
    await failWith('NotReadableError'),
    ['polite', 'The camera is in use by another app. Close it and try again.', true]
  )
  is('not_found', await failWith('NotFoundError'), ['polite', 'No camera was found on this device.', true])
  install(null)
  const m5 = mount(h(G.Input.Photo, {
    label: 'None'
  }))

  await wait()
  m5.box.querySelector('.gds-photo-empty button').click()
  await wait(100)
  is('no_media_devices', m5.box.querySelector('.gds-photo-msg').textContent, 'No camera was found on this device.')

  const lk = fake()

  install(lk)
  const form = doc.createElement('form')

  doc.body.appendChild(form)
  const lbox = doc.createElement('div')

  form.appendChild(lbox)
  const held = new win.File([new win.ArrayBuffer(10)], 'photo-1.jpg', {
    type: 'image/jpeg'
  })
  const lref = win.React.createRef()
  const lock = []

  win
    .ReactDOM.createRoot(lbox)
    .render(h(G.Input.Photo, {
      ref: lref,
      label: 'Locked',
      name: 'lk',
      locked: true,
      defaultValue: held,
      onValueChange(v) {
        lock.push(v)
      }
    }))
  await wait()
  const lb = lbox.querySelector('button')

  lb.focus()
  lb.click()
  await wait(100)
  const sent = new win.FormData(form).get('lk')

  is(
    'locked',
    [
      doc.activeElement === lb,
      lref.current === lb,
      lb.getAttribute('aria-disabled'),
      lk.calls.length,
      !by(lbox, 'Remove photo'),
      lock.length,
      sent && sent.name,
      !!lbox.querySelector('.gds-field.is-locked')
    ],
    [true, true, 'true', 0, true, 0, 'photo-1.jpg', true]
  )

  const dbox = doc.createElement('div')

  doc.body.appendChild(dbox)
  win
    .ReactDOM.createRoot(dbox)
    .render(h(G.Input.Photo, {
      label: 'Off',
      name: 'off',
      disabled: true
    }))
  await wait()
  const db = dbox.querySelector('button')

  db.click()
  await wait(50)
  is('disabled', [db.disabled, lk.calls.length, new win.FormData(form).has('off')], [true, 0, false])

  install(f)
  const fz = mount(h(G.Input.Photo, {
    label: 'Freeze',
    locked: false
  }))

  await wait()
  fz.box.querySelector('.gds-photo-empty button').click()
  await ready(fz.box)
  const fs = f.streams[f.streams.length - 1]

  fz.root.render(h(G.Input.Photo, {
    label: 'Freeze',
    locked: true
  }))
  await wait(100)
  is('stops_when_locked', [ended(fs), !!fz.box.querySelector('video')], [true, false])

  live = function (b) {
    return b.querySelector('.gds-photo-msg')
  }
  const hf = fake({
    hold: true
  })

  install(hf)
  const mh = mount(h(G.Input.Photo, {
    label: 'Hold'
  }))

  await wait()
  mh.box.querySelector('.gds-photo-empty button').click()
  await wait(100)
  const cap = by(mh.box, 'Capture')

  cap.click()
  await wait(50)
  is(
    'not_ready',
    [
      cap.getAttribute('aria-disabled'),
      live(mh.box).textContent,
      live(mh.box).getAttribute('aria-live'),
      !!mh.box.querySelector('.gds-photo-status'),
      !!mh.box.querySelector('.gds-photo-shot'),
      doc.activeElement === cap
    ],
    ['true', 'Starting camera', 'polite', true, false, true]
  )
  hf.release()
  await until(() => !by(mh.box, 'Capture').hasAttribute('aria-disabled'))
  is(
    'ready',
    [
      by(mh.box, 'Capture').hasAttribute('aria-disabled'),
      live(mh.box).textContent,
      !!mh.box.querySelector('.gds-photo-status'),
      mh.box.querySelector('video').getAttribute('aria-hidden')
    ],
    [false, '', false, 'true']
  )
  by(mh.box, 'Capture').click()
  await until(() => mh.box.querySelector('.gds-photo-shot'))
  is(
    'live_region_photo',
    [live(mh.box).textContent, live(mh.box).className.indexOf('gds-sr') >= 0],
    ['Photo taken', true]
  )
  mh.root.unmount()
  await wait(100)

  const slowBlob = win.HTMLCanvasElement.prototype.toBlob
  let urls = 0
  const mkUrl = win.URL.createObjectURL

  win.HTMLCanvasElement.prototype.toBlob = function (cb, a, b) {
    const self = this

    win.setTimeout(() => {
      slowBlob.call(self, cb, a, b)
    }, 400)
  }
  win.URL.createObjectURL = function (x) {
    urls++

    return mkUrl.call(win.URL, x)
  }
  const sf = fake()

  install(sf)
  const ms = mount(h(G.Input.Photo, {
    label: 'Stale'
  }))

  await wait()
  ms.box.querySelector('.gds-photo-empty button').click()
  await until(() => by(ms.box, 'Capture') && !by(ms.box, 'Capture').hasAttribute('aria-disabled'))
  const before = urls

  by(ms.box, 'Capture').click()
  by(ms.box, 'Cancel').click()
  await wait(900)
  is(
    'stale_blob',
    [!!ms.box.querySelector('.gds-photo-shot'), urls - before, !!ms.box.querySelector('.gds-photo-empty')],
    [false, 0, true]
  )
  win.HTMLCanvasElement.prototype.toBlob = slowBlob
  win.URL.createObjectURL = mkUrl

  const ef = fake()

  install(ef)
  const me = mount(h(G.Input.Photo, {
    label: 'Ended'
  }))

  await wait()
  me.box.querySelector('.gds-photo-empty button').click()
  await until(() => by(me.box, 'Capture'))
  await wait(100)
  ef.streams[0].getVideoTracks()[0].dispatchEvent(new win.Event('ended'))
  await wait(100)
  is(
    'track_ended',
    [
      live(me.box).textContent,
      !!me.box.querySelector('.gds-photo-empty'),
      !!me.box.querySelector('video'),
      ended(ef.streams[0])
    ],
    ['No camera was found on this device.', true, false, true]
  )

  const gf = fake({
    fail: 'OverconstrainedError'
  })

  install(gf)
  const mg = mount(h(G.Input.Photo, {
    label: 'Gone',
    camera: 'old-id'
  }))

  await wait()
  mg.box.querySelector('.gds-photo-empty button').click()
  await wait(100)
  is(
    'stale_device',
    [live(mg.box).textContent, gf.calls[0].video.deviceId.exact],
    ['That camera is not available.', 'old-id']
  )

  const uf = fake({
    facing: 'user'
  })

  install(uf)
  const mu = mount(h(G.Input.Photo, {
    label: 'Mirror',
    camera: 'front'
  }))

  await wait()
  mu.box.querySelector('.gds-photo-empty button').click()
  await until(() => by(mu.box, 'Capture') && !by(mu.box, 'Capture').hasAttribute('aria-disabled'))
  const mirrored = mu.box.querySelector('video').classList.contains('gds-photo-mirror')

  by(mu.box, 'Capture').click()
  await until(() => mu.box.querySelector('.gds-photo-shot'))
  is(
    'mirror',
    [mirrored, mu.box.querySelector('.gds-photo-shot').classList.contains('gds-photo-mirror')],
    [true, false]
  )
  const bf = fake()

  install(bf)
  const mb = mount(h(G.Input.Photo, {
    label: 'Plain'
  }))

  await wait()
  mb.box.querySelector('.gds-photo-empty button').click()
  await until(() => by(mb.box, 'Capture'))
  await wait(100)
  is('no_mirror', mb.box.querySelector('video').classList.contains('gds-photo-mirror'), false)

  const rf = fake()
  const rl = []

  install(rf)
  const mr = mount(h(G.Input.Photo, {
    label: 'Retake',
    camera: 'back',
    onValueChange(v) {
      rl.push(v)
    }
  }))

  await wait()
  mr.box.querySelector('.gds-photo-empty button').click()
  await until(() => by(mr.box, 'Capture') && !by(mr.box, 'Capture').hasAttribute('aria-disabled'))
  await wait(100)
  by(mr.box, 'Capture').click()
  await until(() => mr.box.querySelector('.gds-photo-shot'))
  mr.root.render(h(G.Input.Photo, {
    label: 'Retake',
    camera: 'front',
    onValueChange(v) {
      rl.push(v)
    }
  }))
  await wait(100)
  is('camera_prop_keeps_shot', [!!mr.box.querySelector('.gds-photo-shot'), rf.calls.length], [true, 1])
  by(mr.box, 'Retake').click()
  await ready(mr.box)
  is(
    'retake_applies_camera',
    [rf.calls.length, rf.calls[1].video.facingMode.ideal, !!mr.box.querySelector('.gds-photo-shot')],
    [2, 'user', false]
  )
  const rs = mr.box.querySelector('select')

  rs.value = 'cam-back'
  rs.dispatchEvent(new win.Event('change', {
    bubbles: true
  }))
  await until(() => by(mr.box, 'Capture') && !by(mr.box, 'Capture').hasAttribute('aria-disabled'))
  await wait(100)
  by(mr.box, 'Capture').click()
  await until(() => mr.box.querySelector('.gds-photo-shot'))
  by(mr.box, 'Use photo').click()
  await wait(100)
  by(mr.box, 'Retake').click()
  await wait(300)
  is('retake_last_camera', [rf.calls[3] && rf.calls[3].video.deviceId.exact, rl.length], ['cam-back', 1])
  by(mr.box, 'Cancel').click()
  await wait(50)

  if (failed.length) {
    throw new Error(failed.join(' | '))
  }

  return out
}
