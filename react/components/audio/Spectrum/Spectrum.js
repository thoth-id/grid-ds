// @exports Spectrum
function audioVisible(ref, cb) {
  var seen = false, io = null;
  function sync() { cb(seen && !document.hidden); }
  io = new IntersectionObserver(function (e) { seen = e[0].isIntersecting; sync(); });
  io.observe(ref);
  document.addEventListener('visibilitychange', sync);
  return function () { io.disconnect(); document.removeEventListener('visibilitychange', sync); cb(false); };
}

function audioBands(bins, rate, n, fmin, fmax, min) {
  var N = bins.length, bw = rate / 2 / N, out = [], ratio = fmax / fmin;
  for (var k = 0; k < n; k++) {
    var lo = fmin * Math.pow(ratio, k / n) / bw, hi = fmin * Math.pow(ratio, (k + 1) / n) / bw, v = -Infinity;
    if (hi - lo < 1) {
      var x = (lo + hi) / 2, i = Math.min(N - 2, Math.max(0, Math.floor(x))), a = bins[i], b = bins[i + 1];
      v = a + (b - a) * Math.min(1, Math.max(0, x - i));
    } else {
      for (var j = Math.max(0, Math.floor(lo)); j <= Math.min(N - 1, Math.floor(hi)); j++) if (bins[j] > v) v = bins[j];
    }
    out.push(isFinite(v) ? v : min);
  }
  return out;
}

function Spectrum(p) {
  var t = useT();
  var min = p.min != null ? p.min : -80, max = p.max != null ? p.max : 0;
  var line = p.mode === 'line';
  var ls = useState(null), live = ls[0], setLive = ls[1];
  var root = useRef(null);
  var an = p.analyser;
  useEffect(function () {
    if (!an) { setLive(null); return; }
    var buf = new Float32Array(an.frequencyBinCount), raf = 0;
    function frame() {
      an.getFloatFrequencyData(buf);
      setLive({ bins: Array.prototype.slice.call(buf), rate: an.context.sampleRate });
      raf = requestAnimationFrame(frame);
    }
    var stop = audioVisible(root.current, function (on) {
      if (on && !raf) raf = requestAnimationFrame(frame);
      if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
    });
    return function () { stop(); cancelAnimationFrame(raf); };
  }, [an]);

  var bins = live ? live.bins : p.bins || [], rate = live ? live.rate : p.sampleRate || 48000;
  var fmin = p.fMin || 20, fmax = Math.min(p.fMax || 20000, rate / 2);
  var n = p.bands || (line ? 120 : 48);
  var vals = bins.length > 1 ? audioBands(bins, rate, n, fmin, fmax, min) : [];
  var span = Math.log(fmax / fmin);
  var px = function (f) { return Math.log(f / fmin) / span; };
  var fr = function (v) { return audioClamp((v - min) / (max - min), 0, 1); };
  var hi = 0;
  vals.forEach(function (v, i) { if (v > vals[hi]) hi = i; });
  var peakF = vals.length ? fmin * Math.pow(fmax / fmin, (hi + 0.5) / n) : 0;
  var summary = vals.length && vals[hi] > min ? t('spectrum.peak', { freq: peakF >= 1000 ? (peakF / 1000).toFixed(1) + ' kHz' : Math.round(peakF) + ' Hz', level: audioDb(vals[hi], min - 1) }) : t('spectrum.none');
  var freqs = [100, 1000, 10000].filter(function (f) { return f > fmin && f < fmax; });
  var rows = [];
  for (var d = max; d >= min; d -= 20) rows.push(d);

  var shape;
  if (line) {
    shape = vals.length ? h('polyline', {
      className: 'gds-spec-line', fill: 'none',
      points: vals.map(function (v, i) { return ((i + 0.5) / n * 1000).toFixed(1) + ',' + ((1 - fr(v)) * 100).toFixed(2); }).join(' ')
    }) : null;
  } else {
    shape = vals.map(function (v, i) {
      var f = fr(v) * 100;
      return h('rect', { key: i, className: 'gds-spec-bar', x: (i * 1000 / n + 0.75).toFixed(2), width: (1000 / n - 1.5).toFixed(2), y: (100 - f).toFixed(2), height: f.toFixed(2) });
    });
  }

  return h('div', {
    ref: root, role: 'img', 'aria-label': t('spectrum.summary', { label: p.label || t('spectrum.label'), summary: summary }),
    className: cx('gds-spec', p.className), style: { '--h': (p.height || 160) + 'px' }
  },
    h('div', { className: 'gds-spec-y', 'aria-hidden': true }, rows.map(function (d) {
      return h('span', { key: d, style: { top: (1 - fr(d)) * 100 + '%' } }, d);
    })),
    h('div', { className: 'gds-spec-plot', 'aria-hidden': true },
      h('svg', { viewBox: '0 0 1000 100', preserveAspectRatio: 'none', focusable: 'false' },
        rows.map(function (d) { return h('line', { key: 'y' + d, className: 'gds-spec-grid', x1: 0, x2: 1000, y1: (1 - fr(d)) * 100, y2: (1 - fr(d)) * 100 }); }),
        freqs.map(function (f) { return h('line', { key: 'x' + f, className: 'gds-spec-grid', x1: px(f) * 1000, x2: px(f) * 1000, y1: 0, y2: 100 }); }),
        shape)),
    h('div', { className: 'gds-spec-x', 'aria-hidden': true }, freqs.map(function (f) {
      return h('span', { key: f, style: { left: px(f) * 100 + '%' } }, f >= 1000 ? f / 1000 + 'k' : f);
    })));
}
