// @exports Meter
function Meter(p) {
  var t = useT();
  var db = p.unit !== 'linear';
  var min = p.min != null ? p.min : db ? -60 : 0, max = p.max != null ? p.max : db ? 0 : 1;
  var vert = p.orientation !== 'horizontal';
  var n = p.segments || (vert ? 24 : 32);
  var vals = Array.isArray(p.value) ? p.value : [p.value == null ? min : p.value];
  var fmt = function (v) { return db ? audioDb(v, min) : v.toFixed(2); };
  var frac = function (v) { return audioClamp((v - min) / (max - min), 0, 1); };
  var fracs = vals.map(frac);
  var warn = frac(p.warnAt != null ? p.warnAt : db ? -12 : 0.7), clip = frac(p.clipAt != null ? p.clipAt : db ? -3 : 0.92);
  var peakOn = p.peak !== false, tick = p.peakStyle === 'tick';
  var cs = useState(false), clipped = cs[0], setClipped = cs[1];
  var ps = useState([]), peaks = ps[0], setPeaks = ps[1];
  var pk = useRef({ v: [], t: [], last: 0, raf: 0, fracs: fracs, n: n, hold: 0, decay: 0, tick: false, set: null });
  var key = fracs.join(',');
  pk.current.fracs = fracs; pk.current.n = n; pk.current.set = setPeaks;
  pk.current.hold = p.peakHold != null ? p.peakHold : tick ? 1500 : 1200;
  pk.current.tick = tick;
  pk.current.decay = p.peakDecay != null ? p.peakDecay : 0.5;

  useEffect(function () {
    if (!peakOn) return;
    var s = pk.current, now = performance.now();
    fracs.forEach(function (f, i) {
      if (s.v[i] == null || f >= s.v[i]) { s.v[i] = f; s.t[i] = now; }
    });
    if (s.raf) return;
    s.last = now;
    function tick(t) {
      var dt = (t - s.last) / 1000, busy = false, idx = [];
      s.last = t;
      s.fracs.forEach(function (f, i) {
        if (s.v[i] > f) {
          busy = true;
          if (t - s.t[i] > s.hold) s.v[i] = Math.max(f, s.v[i] - s.decay * dt);
        }
        var cell = Math.ceil(s.v[i] * s.n - 1e-9) - 1;
        if (s.tick) idx.push(s.v[i] > f + 0.004 ? Math.round(s.v[i] * 1000) / 1000 : -1);
        else idx.push(s.v[i] > f && cell >= Math.ceil(f * s.n - 1e-9) ? cell : -1);
      });
      s.set(function (old) { return old.join() === idx.join() ? old : idx; });
      s.raf = busy ? requestAnimationFrame(tick) : 0;
    }
    s.raf = requestAnimationFrame(tick);
  }, [key, peakOn, tick]);
  useEffect(function () { return function () { cancelAnimationFrame(pk.current.raf); pk.current.raf = 0; }; }, []);

  var top = Math.max.apply(null, vals);
  var hit = p.clip && top >= max - (max - min) * 0.002;
  useEffect(function () { if (hit && !clipped) setClipped(true); }, [hit, clipped]);
  var names = vals.length > 1 ? [t('audio.left'), t('audio.right')] : [];
  var text = vals.map(function (v, i) { return (names[i] ? names[i] + ' ' : '') + fmt(v); }).join(', ');
  var meter = h('div', {
    role: 'meter', className: cx('gds-meter', vert ? 'gds-meter--v' : 'gds-meter--h', p.className),
    'aria-label': p.label || t('meter.label'), 'aria-valuemin': min, 'aria-valuemax': max,
    'aria-valuenow': Math.round(audioClamp(top, min, max) * 100) / 100, 'aria-valuetext': text,
    style: { '--len': (p.length || (vert ? 160 : 200)) + 'px', '--th': (p.thickness || 10) + 'px' }
  }, vals.map(function (v, c) {
    var lit = Math.ceil(fracs[c] * n - 1e-9), cells = [];
    for (var i = 0; i < n; i++) {
      var up = (i + 1) / n;
      cells.push(h('i', {
        key: i,
        className: cx(up > clip + 1e-9 ? 'is-clip' : up > warn + 1e-9 ? 'is-warn' : null, i < lit && 'is-on', peakOn && !tick && peaks[c] === i && 'is-peak')
      }));
    }
    return h('div', { key: c, className: 'gds-meter-c', 'aria-hidden': true },
      p.labels && names[c] && h('span', { className: 'gds-meter-lab' }, names[c]),
      h('span', { className: 'gds-meter-ch' }, cells,
        peakOn && tick && peaks[c] >= 0 && h('b', { className: 'gds-meter-tick', style: { '--pk': peaks[c] } })));
  }));
  if (!p.clip) return meter;
  return h('div', { className: cx('gds-meter-wrap', vert ? 'is-v' : 'is-h') }, meter,
    h('button', {
      type: 'button', className: cx('gds-meter-clip', clipped && 'is-on'),
      'aria-label': t(clipped ? 'meter.clipped' : 'meter.clip', { label: p.label || t('meter.label') }),
      onClick: function () { setClipped(false); if (p.onClipReset) p.onClipReset(); }
    }));
}
