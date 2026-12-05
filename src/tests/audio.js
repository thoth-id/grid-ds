window.__test = async function () {
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 50); }); };
  var out = {};
  function key(w, el, k) { el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true })); }
  function ptr(w, el, type, x, y, shift) {
    el.dispatchEvent(new w.PointerEvent(type, { pointerId: 1, button: 0, clientX: x, clientY: y, shiftKey: !!shift, bubbles: true }));
  }

  var wm = frame('Meter'), mm = wm.document.querySelectorAll('[role=meter]');
  out.meters = mm.length;
  out.meterAttrs = [mm[0].getAttribute('aria-valuenow'), mm[0].getAttribute('aria-valuemin'), mm[0].getAttribute('aria-valuemax'), mm[1].getAttribute('aria-valuetext')];
  out.meterCells = mm[0].querySelectorAll('.g-meter-ch > i').length;
  await wait(400);
  out.meterLive = mm[0].querySelectorAll('.is-on').length + '/' + mm[0].querySelectorAll('.is-peak').length;

  var wk = frame('Knob'), ks = wk.document.querySelectorAll('[role=slider]');
  var gain = ks[0], pan = ks[1];
  out.knobStart = gain.getAttribute('aria-valuetext');
  gain.focus(); key(wk, gain, 'ArrowUp'); await wait();
  out.knobArrow = gain.getAttribute('aria-valuenow');
  key(wk, gain, 'PageUp'); await wait();
  out.knobPage = gain.getAttribute('aria-valuenow');
  key(wk, gain, 'Home'); await wait();
  out.knobHome = gain.getAttribute('aria-valuenow');
  key(wk, gain, 'End'); await wait();
  out.knobEnd = gain.getAttribute('aria-valuenow');
  gain.dispatchEvent(new wk.MouseEvent('dblclick', { bubbles: true })); await wait();
  out.knobReset = gain.getAttribute('aria-valuenow');
  gain.setPointerCapture = function () {};
  ptr(wk, gain, 'pointerdown', 10, 100); ptr(wk, gain, 'pointermove', 10, 70); ptr(wk, gain, 'pointerup', 10, 70); await wait();
  out.knobDrag = gain.getAttribute('aria-valuenow');
  ptr(wk, gain, 'pointerdown', 10, 100); ptr(wk, gain, 'pointermove', 10, 70, true); ptr(wk, gain, 'pointerup', 10, 70); await wait();
  out.knobFine = gain.getAttribute('aria-valuenow');
  gain.dispatchEvent(new wk.WheelEvent('wheel', { deltaY: -1, bubbles: true, cancelable: true })); await wait();
  out.knobWheel = gain.getAttribute('aria-valuenow');
  out.panText = pan.getAttribute('aria-valuetext');
  key(wk, pan, 'ArrowRight'); key(wk, pan, 'ArrowRight'); await wait();
  pan.dispatchEvent(new wk.MouseEvent('dblclick', { bubbles: true })); await wait();
  out.panReset = pan.getAttribute('aria-valuetext');
  out.knobDisabled = ks[4].getAttribute('aria-disabled');


  var clipBtn = mm[3].parentNode.querySelector('.g-meter-clip');
  out.clipButton = !!clipBtn;
  out.tickMeter = mm[3].querySelectorAll('.g-meter-tick').length + ' ticks, mono has ' + mm[0].querySelectorAll('.g-meter-tick').length;
  clipBtn.click(); await wait(20);
  out.clipReset = clipBtn.classList.contains('is-on');

  var wsp = frame('Spectrum'), sp = wsp.document.querySelectorAll('[role=img]');
  await wait(300);
  out.spectra = sp.length;
  out.specLabel = sp[0].getAttribute('aria-label');
  out.specBars = sp[0].querySelectorAll('.g-spec-bar').length;
  out.specXAxis = Array.prototype.map.call(sp[0].querySelectorAll('.g-spec-x span'), function (s) { return s.textContent; }).join(' ');
  out.specLine = sp[1].querySelectorAll('polyline').length + ' ' + sp[1].querySelectorAll('.g-spec-bar').length;

  var ww = frame('Waveform'), wv = ww.document.querySelectorAll('[role=slider]'), wt = wv[0];
  out.waveStart = wt.getAttribute('aria-valuetext');
  wt.focus(); key(ww, wt, 'ArrowRight'); await wait();
  out.waveRight = wt.getAttribute('aria-valuenow');
  wt.dispatchEvent(new ww.KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true })); await wait();
  wt.dispatchEvent(new ww.KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true })); await wait();
  out.waveShift = wt.getAttribute('aria-valuetext');
  key(ww, wt, 'Escape'); await wait();
  out.waveEscape = wt.getAttribute('aria-valuetext');
  var wr = wt.getBoundingClientRect(), wx = function (f) { return wr.left + 1 + (wr.width - 2) * f; };
  wt.setPointerCapture = function () {};
  ptr(ww, wt, 'pointerdown', wx(0.5), wr.top + 5); ptr(ww, wt, 'pointermove', wx(0.25), wr.top + 5); ptr(ww, wt, 'pointerup', wx(0.25), wr.top + 5); await wait();
  out.waveScrub = wt.getAttribute('aria-valuetext');
  ptr(ww, wt, 'pointerdown', wx(0.2), wr.top + 60); ptr(ww, wt, 'pointermove', wx(0.4), wr.top + 60); ptr(ww, wt, 'pointerup', wx(0.4), wr.top + 60); await wait();
  out.waveSelect = wt.getAttribute('aria-valuetext');
  var ruler = ww.document.querySelector('.g-wave-ruler'), rsel = ww.document.querySelector('.g-wave-sel.is-ruler'), whead = ww.document.querySelector('.g-wave-head');
  out.waveRulerSel = rsel ? 'h=' + rsel.getBoundingClientRect().height + ' bg-on-labels=' + (rsel.getBoundingClientRect().top >= ruler.getBoundingClientRect().bottom - 3) : 'none';
  out.waveHeadBelowRuler = whead.getBoundingClientRect().top >= ruler.getBoundingClientRect().bottom - 1;
  key(ww, wt, 'Home'); await wait();
  out.waveHome = wt.getAttribute('aria-valuenow');
  out.wavePairs = wv[1].getAttribute('aria-valuetext');

  var wtr = frame('Transport'), tb = function (n) { return wtr.document.querySelector('.g-transport').querySelector('[aria-label="' + n + '"]'); };
  var tp = tb('Play'), tg = wtr.document.querySelectorAll('[role=group]');
  out.transportGroups = tg.length;
  out.transportIcons = ['Back', 'Play', 'Stop', 'Record', 'Forward', 'Loop'].map(function (n) { var i = tb(n).querySelector('.g-icon'); return i ? i.textContent : 'none'; }).join(',');
  out.transportSvg = wtr.document.querySelectorAll('.g-transport svg').length;
  tp.click(); await wait();
  out.playLabel = tb('Pause') ? 'Pause' : 'Play';
  tb('Stop').focus(); tb('Stop').dispatchEvent(new wtr.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })); await wait();
  out.spaceOnButton = tb('Play') ? 'paused' : 'still playing';
  wtr.document.querySelector('.g-transport').dispatchEvent(new wtr.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })); await wait();
  out.spaceOnWrapper = tb('Play') ? 'paused' : 'still playing';
  tp = tb('Play') || tb('Pause');
  var tim = wtr.document.querySelector('.g-transport-time');
  out.timeStart = tim.textContent;
  tb('Forward').click(); await wait();
  out.timeForward = tim.textContent;
  var rc = tb('Record');
  rc.style.transition = 'none'; rc.click(); await wait(300);
  out.recPressed = rc.getAttribute('aria-pressed') + ' bg=' + wtr.getComputedStyle(rc).backgroundColor;
  out.recIdleBg = wtr.getComputedStyle(wtr.document.querySelectorAll('[aria-label="Record"]')[1]).backgroundColor;
  tb('Stop').click(); await wait();
  out.stopped = tim.textContent + ' rec=' + rc.getAttribute('aria-pressed');

  var wxy = frame('XYPad'), xp = wxy.document.querySelectorAll('[role=slider]'), xs = xp[0];
  out.xyStart = xs.getAttribute('aria-valuetext');
  xs.focus(); key(wxy, xs, 'ArrowRight'); await wait();
  out.xyRight = xs.getAttribute('aria-valuetext');
  xs.dispatchEvent(new wxy.KeyboardEvent('keydown', { key: 'ArrowUp', shiftKey: true, bubbles: true })); await wait();
  out.xyShiftUp = xs.getAttribute('aria-valuetext');
  xs.dispatchEvent(new wxy.MouseEvent('dblclick', { bubbles: true })); await wait();
  out.xyReset = xs.getAttribute('aria-valuetext');
  var xr = xs.getBoundingClientRect();
  xs.setPointerCapture = function () {};
  ptr(wxy, xs, 'pointerdown', xr.left + xr.width / 2, xr.top + xr.height / 2); ptr(wxy, xs, 'pointermove', xr.right + 40, xr.top - 40); ptr(wxy, xs, 'pointerup', xr.right, xr.top); await wait();
  out.xyDrag = xs.getAttribute('aria-valuetext');
  out.xySquare = Math.round(xr.width) + 'x' + Math.round(xr.height);
  out.xyDisabled = xp[2].getAttribute('aria-disabled');

  var wf = frame('Fader'), fs = wf.document.querySelectorAll('[role=slider]');
  var vf = fs[0];
  out.faderStart = vf.getAttribute('aria-valuetext');
  vf.focus(); key(wf, vf, 'ArrowDown'); await wait();
  out.faderDown = vf.getAttribute('aria-valuetext');
  key(wf, vf, 'End'); await wait();
  out.faderEnd = vf.getAttribute('aria-valuetext');
  key(wf, vf, 'Home'); await wait();
  out.faderHome = vf.getAttribute('aria-valuetext');
  vf.dispatchEvent(new wf.MouseEvent('dblclick', { bubbles: true })); await wait();
  out.faderReset = vf.getAttribute('aria-valuetext');
  var r = vf.getBoundingClientRect();
  vf.setPointerCapture = function () {};
  ptr(wf, vf, 'pointerdown', r.left + 12, r.top + r.height * 0.5); ptr(wf, vf, 'pointerup', 0, 0); await wait();
  out.faderClick = vf.getAttribute('aria-valuetext');
  out.faderHoriz = fs[3].getAttribute('aria-orientation') + ' ' + fs[3].getAttribute('aria-valuetext');
  out.faderMeters = wf.document.querySelectorAll('[role=meter]').length;

  var wc = frame('ChannelStrip'), cs = wc.document.querySelectorAll('.g-strip');
  out.strips = cs.length;
  var mute = cs[0].querySelector('[aria-label="Mute Locução"]'), solo = cs[0].querySelector('[aria-label="Solo Locução"]');
  out.mutedStart = [cs[0].classList.contains('is-muted'), cs[2].classList.contains('is-muted')];
  mute.click(); solo.click(); await wait();
  out.mutedAfter = [mute.getAttribute('aria-pressed'), solo.getAttribute('aria-pressed'), cs[0].classList.contains('is-muted')];
  var sf = cs[1].querySelector('[aria-label="Violão volume"]');
  sf.focus(); key(wc, sf, 'ArrowUp'); await wait();
  out.stripVol = sf.getAttribute('aria-valuetext');
  out.stripPan = cs[3].querySelector('[aria-label="Trilha pan"]').getAttribute('aria-valuetext');
  out.errors = [wm, wsp, ww, wtr, wxy, wk, wf, wc].map(function (w) { return w.__errors.length; });
  return out;
};
