window.__tests = window.__tests || {}

window.__tests['audio'] = async function () {
  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms || 50)
    })
  }

  const out = {}

  function key(win, el, k) {
    el.dispatchEvent(new win.KeyboardEvent('keydown', {
      key: k,
      bubbles: true
    }))
  }

  function ptr(win, el, type, x, y, shift) {
    el.dispatchEvent(new win.PointerEvent(type, {
      pointerId: 1,
      button: 0,
      clientX: x,
      clientY: y,
      shiftKey: !!shift,
      bubbles: true
    }))
  }

  const wm = frame('Meter')
  const mm = wm.document.querySelectorAll('[role=meter]')

  out.meters = mm.length
  out.meterAttrs = [
    mm[0].getAttribute('aria-valuenow'),
    mm[0].getAttribute('aria-valuemin'),
    mm[0].getAttribute('aria-valuemax'),
    mm[1].getAttribute('aria-valuetext')
  ]
  out.meterCells = mm[0].querySelectorAll('.gds-meter-ch > i').length
  await wait(400)
  out.meterLive = mm[0].querySelectorAll('.is-on').length + '/' + mm[0].querySelectorAll('.is-peak').length

  const wk = frame('Knob')
  const ks = wk.document.querySelectorAll('[role=slider]')
  const gain = ks[0]
  const pan = ks[1]

  out.knobStart = gain.getAttribute('aria-valuetext')
  gain.focus()
  key(wk, gain, 'ArrowUp')
  await wait()
  out.knobArrow = gain.getAttribute('aria-valuenow')
  key(wk, gain, 'PageUp')
  await wait()
  out.knobPage = gain.getAttribute('aria-valuenow')
  key(wk, gain, 'Home')
  await wait()
  out.knobHome = gain.getAttribute('aria-valuenow')
  key(wk, gain, 'End')
  await wait()
  out.knobEnd = gain.getAttribute('aria-valuenow')
  gain.dispatchEvent(new wk.MouseEvent('dblclick', {
    bubbles: true
  }))
  await wait()
  out.knobReset = gain.getAttribute('aria-valuenow')
  gain.setPointerCapture = function () { }
  ptr(wk, gain, 'pointerdown', 10, 100)
  ptr(wk, gain, 'pointermove', 10, 70)
  ptr(wk, gain, 'pointerup', 10, 70)
  await wait()
  out.knobDrag = gain.getAttribute('aria-valuenow')
  ptr(wk, gain, 'pointerdown', 10, 100)
  ptr(wk, gain, 'pointermove', 10, 70, true)
  ptr(wk, gain, 'pointerup', 10, 70)
  await wait()
  out.knobFine = gain.getAttribute('aria-valuenow')
  gain.dispatchEvent(new wk.WheelEvent('wheel', {
    deltaY: -1,
    bubbles: true,
    cancelable: true
  }))
  await wait()
  out.knobWheel = gain.getAttribute('aria-valuenow')

  function wheelEv(dy) {
    const e = new wk.WheelEvent('wheel', {
      deltaY: dy,
      bubbles: true,
      cancelable: true
    })

    gain.dispatchEvent(e)

    return e.defaultPrevented
  }

  key(wk, gain, 'Home')
  await wait()
  out.knobWheelMinDown = !wheelEv(1) && gain.getAttribute('aria-valuenow') === gain.getAttribute('aria-valuemin')
  const prevented = wheelEv(-1)

  await wait()
  out.knobWheelMinUp = prevented && gain.getAttribute('aria-valuenow') !== gain.getAttribute('aria-valuemin')
  key(wk, gain, 'End')
  await wait()
  out.knobWheelMaxUp = !wheelEv(-1) && gain.getAttribute('aria-valuenow') === gain.getAttribute('aria-valuemax')
  out.knobWheelMaxDown = wheelEv(1)
  gain.blur()
  await wait()
  let before = gain.getAttribute('aria-valuenow')

  out.knobWheelNeedsFocus = !wheelEv(1) && gain.getAttribute('aria-valuenow') === before
  gain.focus()
  key(wk, gain, 'Home')
  await wait()
  out.panText = pan.getAttribute('aria-valuetext')
  key(wk, pan, 'ArrowRight')
  key(wk, pan, 'ArrowRight')
  await wait()
  pan.dispatchEvent(new wk.MouseEvent('dblclick', {
    bubbles: true
  }))
  await wait()
  out.panReset = pan.getAttribute('aria-valuetext')
  out.knobDisabled = ks[4].getAttribute('aria-disabled')

  const clipBtn = mm[3].parentNode.querySelector('.gds-meter-clip')

  out.clipButton = !!clipBtn
  out.tickMeter = mm[3].querySelectorAll('.gds-meter-tick').length +
    ' ticks, mono has ' +
    mm[0].querySelectorAll('.gds-meter-tick').length
  clipBtn.click()
  await wait(20)
  out.clipReset = clipBtn.classList.contains('is-on')

  const wsp = frame('Spectrum')
  const sp = wsp.document.querySelectorAll('[role=img]')

  await wait(300)
  out.spectra = sp.length
  out.specLabel = sp[0].getAttribute('aria-label')
  out.specBars = sp[0].querySelectorAll('.gds-spec-bar').length
  out.specXAxis = Array.prototype.map.call(sp[0].querySelectorAll('.gds-spec-x span'), (s) => s.textContent).join(' ')
  out.specLine = sp[1].querySelectorAll('polyline').length + ' ' + sp[1].querySelectorAll('.gds-spec-bar').length

  const ww = frame('Waveform')
  const wv = ww.document.querySelectorAll('[role=slider]')
  const wt = wv[0]

  out.waveStart = wt.getAttribute('aria-valuetext')
  wt.focus()
  key(ww, wt, 'ArrowRight')
  await wait()
  out.waveRight = wt.getAttribute('aria-valuenow')
  wt.dispatchEvent(new ww.KeyboardEvent('keydown', {
    key: 'ArrowRight',
    shiftKey: true,
    bubbles: true
  }))
  await wait()
  wt.dispatchEvent(new ww.KeyboardEvent('keydown', {
    key: 'ArrowRight',
    shiftKey: true,
    bubbles: true
  }))
  await wait()
  out.waveShift = wt.getAttribute('aria-valuetext')
  key(ww, wt, 'Escape')
  await wait()
  out.waveEscape = wt.getAttribute('aria-valuetext')
  const wr = wt.getBoundingClientRect()

  function wx(f) {
    return wr.left + 1 + (wr.width - 2) * f
  }

  wt.setPointerCapture = function () { }
  ptr(ww, wt, 'pointerdown', wx(0.5), wr.top + 5)
  ptr(ww, wt, 'pointermove', wx(0.25), wr.top + 5)
  ptr(ww, wt, 'pointerup', wx(0.25), wr.top + 5)
  await wait()
  out.waveScrub = wt.getAttribute('aria-valuetext')
  ptr(ww, wt, 'pointerdown', wx(0.2), wr.top + 60)
  ptr(ww, wt, 'pointermove', wx(0.4), wr.top + 60)
  ptr(ww, wt, 'pointerup', wx(0.4), wr.top + 60)
  await wait()
  out.waveSelect = wt.getAttribute('aria-valuetext')
  const ruler = ww.document.querySelector('.gds-wave-ruler')
  const rsel = ww.document.querySelector('.gds-wave-sel.is-ruler')
  const whead = ww.document.querySelector('.gds-wave-head')

  out.waveRulerSel = rsel
    ? 'h=' +
      rsel.getBoundingClientRect().height +
      ' bg-on-labels=' +
      (rsel.getBoundingClientRect().top >= ruler.getBoundingClientRect().bottom - 3)
    : 'none'
  out.waveHeadBelowRuler = whead.getBoundingClientRect().top >= ruler.getBoundingClientRect().bottom - 1
  key(ww, wt, 'Home')
  await wait()
  out.waveHome = wt.getAttribute('aria-valuenow')
  out.wavePairs = wv[1].getAttribute('aria-valuetext')

  const wtr = frame('Transport')

  function tb(n) {
    return wtr.document.querySelector('.gds-transport').querySelector('[aria-label="' + n + '"]')
  }

  let tp = tb('Play')
  const tg = wtr.document.querySelectorAll('[role=group]')

  out.transportGroups = tg.length
  out.transportIcons = ['Back', 'Play', 'Stop', 'Record', 'Forward', 'Loop']
    .map((n) => {
      const i = tb(n).querySelector('.gds-icon')

      return i ? i.textContent : 'none'
    })
    .join(',')
  out.transportSvg = wtr.document.querySelectorAll('.gds-transport svg').length
  tp.click()
  await wait()
  out.playLabel = tb('Pause') ? 'Pause' : 'Play'
  tb('Stop').focus()
  tb
    ('Stop')
    .dispatchEvent(new wtr.KeyboardEvent('keydown', {
      key: ' ',
      bubbles: true,
      cancelable: true
    }))
  await wait()
  out.spaceOnButton = tb('Play') ? 'paused' : 'still playing'
  wtr
    .document.querySelector('.gds-transport')
    .dispatchEvent(new wtr.KeyboardEvent('keydown', {
      key: ' ',
      bubbles: true,
      cancelable: true
    }))
  await wait()
  out.spaceOnWrapper = tb('Play') ? 'paused' : 'still playing'
  tp = tb('Play') || tb('Pause')
  const tim = wtr.document.querySelector('.gds-transport-time')

  out.timeStart = tim.textContent
  tb('Forward').click()
  await wait()
  out.timeForward = tim.textContent
  const rc = tb('Record')

  rc.style.transition = 'none'
  rc.click()
  await wait(300)
  out.recPressed = rc.getAttribute('aria-pressed') + ' bg=' + wtr.getComputedStyle(rc).backgroundColor
  out.recIdleBg = wtr.getComputedStyle(wtr.document.querySelectorAll('[aria-label="Record"]')[1]).backgroundColor
  tb('Stop').click()
  await wait()
  out.stopped = tim.textContent + ' rec=' + rc.getAttribute('aria-pressed')

  const wxy = frame('XYPad')
  const xp = wxy.document.querySelectorAll('[role=slider]')
  const xs = xp[0]

  out.xyStart = xs.getAttribute('aria-valuetext')
  xs.focus()
  key(wxy, xs, 'ArrowRight')
  await wait()
  out.xyRight = xs.getAttribute('aria-valuetext')
  xs.dispatchEvent(new wxy.KeyboardEvent('keydown', {
    key: 'ArrowUp',
    shiftKey: true,
    bubbles: true
  }))
  await wait()
  out.xyShiftUp = xs.getAttribute('aria-valuetext')
  xs.dispatchEvent(new wxy.MouseEvent('dblclick', {
    bubbles: true
  }))
  await wait()
  out.xyReset = xs.getAttribute('aria-valuetext')
  const xr = xs.getBoundingClientRect()

  xs.setPointerCapture = function () { }
  ptr(wxy, xs, 'pointerdown', xr.left + xr.width / 2, xr.top + xr.height / 2)
  ptr(wxy, xs, 'pointermove', xr.right + 40, xr.top - 40)
  ptr(wxy, xs, 'pointerup', xr.right, xr.top)
  await wait()
  out.xyDrag = xs.getAttribute('aria-valuetext')
  out.xySquare = Math.round(xr.width) + 'x' + Math.round(xr.height)
  out.xyDisabled = xp[2].getAttribute('aria-disabled')

  const wf = frame('Fader')
  const fs = wf.document.querySelectorAll('[role=slider]')
  const vf = fs[0]

  out.faderStart = vf.getAttribute('aria-valuetext')
  vf.focus()
  key(wf, vf, 'ArrowDown')
  await wait()
  out.faderDown = vf.getAttribute('aria-valuetext')
  key(wf, vf, 'End')
  await wait()
  out.faderEnd = vf.getAttribute('aria-valuetext')
  key(wf, vf, 'Home')
  await wait()
  out.faderHome = vf.getAttribute('aria-valuetext')
  vf.dispatchEvent(new wf.MouseEvent('dblclick', {
    bubbles: true
  }))
  await wait()
  out.faderReset = vf.getAttribute('aria-valuetext')
  const r = vf.getBoundingClientRect()

  vf.setPointerCapture = function () { }
  ptr(wf, vf, 'pointerdown', r.left + 12, r.top + r.height * 0.5)
  ptr(wf, vf, 'pointerup', 0, 0)
  await wait()
  out.faderClick = vf.getAttribute('aria-valuetext')
  out.faderHoriz = fs[3].getAttribute('aria-orientation') + ' ' + fs[3].getAttribute('aria-valuetext')
  out.faderMeters = wf.document.querySelectorAll('[role=meter]').length

  const wc = frame('ChannelStrip')
  const cs = wc.document.querySelectorAll('.gds-strip')

  out.strips = cs.length
  const mute = cs[0].querySelector('[aria-label="Mute Voice"]')
  const solo = cs[0].querySelector('[aria-label="Solo Voice"]')

  out.mutedStart = [cs[0].classList.contains('is-muted'), cs[2].classList.contains('is-muted')]
  mute.click()
  solo.click()
  await wait()
  out.mutedAfter = [
    mute.getAttribute('aria-pressed'),
    solo.getAttribute('aria-pressed'),
    cs[0].classList.contains('is-muted')
  ]
  const sf = cs[1].querySelector('[aria-label="Guitar volume"]')

  sf.focus()
  key(wc, sf, 'ArrowUp')
  await wait()
  out.stripVol = sf.getAttribute('aria-valuetext')
  out.stripPan = cs[3].querySelector('[aria-label="Track pan"]').getAttribute('aria-valuetext')
  out.faderPercent = []
  const pf = wf.document.querySelectorAll('[role=slider]')
  const pfader = pf[pf.length - 2]

  out.faderPercent.push(pfader.getAttribute('aria-valuetext'))
  pfader.focus()
  key(wf, pfader, 'Home')
  await wait()
  out.faderPercent.push(pfader.getAttribute('aria-valuetext'))
  key(wf, pfader, 'ArrowUp')
  await wait()
  out.faderPercent.push(pfader.getAttribute('aria-valuetext'))
  out.faderPercentTicks = Array
    .prototype.map.call(pfader.parentNode.querySelectorAll('.gds-fader-tick span'), (x) => x.textContent)
    .join(' ')

  const wsm = frame('SendMatrix')
  const sd = wsm.document
  const tbl = sd.querySelector('[role=table]')

  out.smxTable = tbl.getAttribute('aria-label') +
    ' rows=' +
    sd.querySelectorAll('[role=row]').length +
    ' headers=' +
    tbl.querySelectorAll('[role=columnheader]').length

  function sm(q) {
    return sd.querySelectorAll('[aria-label="' + q + '"]')
  }

  const sendTog = sm('Mic to Chat')[1]
  const sendCtl = sm('Mic to Chat')[0]

  out.smxLabels = sendCtl.getAttribute('role') + '+' + sendTog.getAttribute('aria-pressed')
  out.smxMasterRow = sd.querySelectorAll('.gds-smx-master').length
  before = sendTog.getAttribute('aria-pressed')

  sendTog.click()
  await wait()
  out.smxToggle = before +
    ' -> ' +
    sm('Mic to Chat')[1].getAttribute('aria-pressed') +
    ' ctl disabled=' +
    sm('Mic to Chat')[0].getAttribute('aria-disabled')
  sm('Mic to Chat')[1].click()
  await wait()
  out.smxToggleBack = sm('Mic to Chat')[1].getAttribute('aria-pressed') +
    ' ctl disabled=' +
    sm('Mic to Chat')[0].getAttribute('aria-disabled')
  const kc = sm('Mic to Personal')[0]

  out.smxLevelStart = kc.getAttribute('aria-valuetext')
  kc.focus()
  key(wsm, kc, 'ArrowUp')
  await wait()
  out.smxLevelUp = kc.getAttribute('aria-valuetext')
  key(wsm, kc, 'PageDown')
  await wait()
  out.smxLevelPage = kc.getAttribute('aria-valuetext')
  const mutedCtl = sm('Soundboard to Chat')[0]

  out.smxMutedRow = 'disabled=' +
    mutedCtl.getAttribute('aria-disabled') +
    ' opacity=' +
    wsm.getComputedStyle(mutedCtl).opacity
  const hideBtn = sm('Hide Chat')[0]
  const cellsBefore = sd.querySelectorAll('[aria-label="Mic to Chat"]').length

  hideBtn.click()
  await wait()
  const showBtn = sm('Show Chat')[0]

  out.smxHidden = cellsBefore +
    ' -> ' +
    sd.querySelectorAll('[aria-label="Mic to Chat"]').length +
    ', show button=' +
    !!showBtn +
    ', width=' +
    Math.round(showBtn.closest('[role=columnheader]').getBoundingClientRect().width)
  showBtn.click()
  await wait()
  out.smxShown = sd.querySelectorAll('[aria-label="Mic to Chat"]').length + ' ' + !!sm('Hide Chat')[0]
  const wkm = sd.querySelectorAll('.gds-smx')[1]

  out.smxKnobLayout = wkm.querySelectorAll('.gds-knob--inline').length +
    ' knobs, hidden cols=' +
    wkm.querySelectorAll('.gds-smx-head.is-hidden').length
  out.errors = [wsm, wm, wsp, ww, wtr, wxy, wk, wf, wc].map((win) => win.__errors.length)

  return out
}
