// @exports Waveform
var AUDIO_RULER = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1800, 3600];

function Waveform(p) {
  var tr = useT();
  var dur = Math.max(0.001, p.duration);
  var pairs = p.format === 'pairs';
  var step = p.step || 1, height = p.height || 96;
  var vs = useControlled(p.value, p.defaultValue || 0), time = audioClamp(vs[0], 0, dur), setTime = vs[1];
  var ss = useControlled(p.selection, p.defaultSelection || null), sel = ss[0], setSel = ss[1];
  var ws = useState(600), w = ws[0], setW = ws[1];
  var track = useRef(null), drag = useRef(null), anchor = useRef(null);

  useEffect(function () {
    var el = track.current;
    setW(el.clientWidth || 600);
    var ro = new ResizeObserver(function () { setW(el.clientWidth || 600); });
    ro.observe(el);
    return function () { ro.disconnect(); };
  }, []);

  function seek(t) {
    t = audioClamp(t, 0, dur);
    if (t === time) return;
    setTime(t);
    if (p.onChange) p.onChange(t);
  }
  function pick(a, b) {
    var next = a == null ? null : { start: Math.min(a, b), end: Math.max(a, b) };
    setSel(next);
    if (p.onSelectionChange) p.onSelectionChange(next);
  }
  function at(e) {
    var r = track.current.getBoundingClientRect();
    return audioClamp((e.clientX - r.left) / r.width, 0, 1) * dur;
  }

  var cols = Math.max(1, Math.floor(w / 3)), path = '', mid = height / 2;
  var count = pairs ? Math.floor(p.peaks.length / 2) : p.peaks.length;
  for (var c = 0; c < cols && count; c++) {
    var a = Math.floor(c * count / cols), b = Math.max(a + 1, Math.floor((c + 1) * count / cols)), lo = 0, hi = 0;
    for (var i = a; i < b && i < count; i++) {
      var mn = pairs ? p.peaks[i * 2] : -Math.abs(p.peaks[i]), mx = pairs ? p.peaks[i * 2 + 1] : Math.abs(p.peaks[i]);
      if (mn < lo) lo = mn;
      if (mx > hi) hi = mx;
    }
    var y1 = mid - audioClamp(hi, 0, 1) * (mid - 1), y2 = mid - audioClamp(lo, -1, 0) * (mid - 1);
    if (y2 - y1 < 1) { y1 = mid - 0.5; y2 = mid + 0.5; }
    path += 'M' + (c * 3 + 1.5) + ' ' + y1.toFixed(1) + 'V' + y2.toFixed(1);
  }
  var span = AUDIO_RULER.find(function (s) { return s / dur * w >= 72; }) || AUDIO_RULER[AUDIO_RULER.length - 1];
  var marks = [];
  for (var t = 0; t <= dur + 1e-6; t += span) marks.push(t);
  var pct = function (t) { return t / dur * 100 + '%'; };
  var text = sel
    ? tr('waveform.valueSelection', { time: audioTime(time, false, dur), total: audioTime(dur, false, dur), start: audioTime(sel.start, false, dur), end: audioTime(sel.end, false, dur) })
    : tr('waveform.value', { time: audioTime(time, false, dur), total: audioTime(dur, false, dur) });

  function key(e) {
    var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, t;
    if (e.key === 'Escape') { if (sel) { e.preventDefault(); pick(null); } return; }
    if (dir) t = time + dir * step;
    else if (e.key === 'PageUp' || e.key === 'PageDown') t = time + (e.key === 'PageUp' ? 10 : -10) * step;
    else if (e.key === 'Home') t = 0;
    else if (e.key === 'End') t = dur;
    else return;
    e.preventDefault();
    t = audioClamp(t, 0, dur);
    if (p.selectable && e.shiftKey) {
      if (anchor.current == null) anchor.current = sel && Math.abs(sel.start - time) < 1e-6 ? sel.end : sel && Math.abs(sel.end - time) < 1e-6 ? sel.start : time;
      pick(anchor.current, t);
    } else {
      anchor.current = null;
      if (sel) pick(null);
    }
    seek(t);
  }

  return h('div', { className: cx('gds-wave', p.disabled && 'is-disabled', p.className), style: { '--h': height + 'px' } },
    h('div', {
      ref: track, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: 'gds-wave-track', id: p.id,
      'aria-label': p.label || tr('waveform.label'), 'aria-valuemin': 0, 'aria-valuemax': dur, 'aria-valuenow': Math.round(time * 100) / 100, 'aria-valuetext': text,
      'aria-disabled': p.disabled || undefined,
      onPointerDown: function (e) {
        if (p.disabled || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        var inRuler = e.clientY - track.current.getBoundingClientRect().top < 22, t = at(e);
        drag.current = { x: e.clientX, t0: t, select: !!p.selectable && !inRuler, moved: false };
        anchor.current = null;
        seek(t);
      },
      onPointerMove: function (e) {
        var d = drag.current;
        if (!d) return;
        var t = at(e);
        if (d.select) {
          if (!d.moved && Math.abs(e.clientX - d.x) < 4) return;
          d.moved = true;
          pick(d.t0, t);
        } else seek(t);
      },
      onPointerUp: function () {
        var d = drag.current;
        drag.current = null;
        if (d && d.select && !d.moved && sel) pick(null);
      },
      onPointerCancel: function () { drag.current = null; },
      onKeyDown: function (e) { if (!p.disabled) key(e); },
      onBlur: function () { anchor.current = null; }
    },
      h('div', { className: 'gds-wave-ruler', 'aria-hidden': true }, marks.map(function (m) {
        return h('span', { key: m, className: 'gds-wave-mark', style: { left: pct(m) } }, h('i'), h('em', null, audioTime(m, false, dur)));
      }), sel && h('div', { className: 'gds-wave-sel is-ruler', style: { left: pct(sel.start), width: (sel.end - sel.start) / dur * 100 + '%' } })),
      h('div', { className: 'gds-wave-plot', 'aria-hidden': true },
        sel && h('div', { className: 'gds-wave-sel', style: { left: pct(sel.start), width: (sel.end - sel.start) / dur * 100 + '%' } }),
        h('svg', { className: 'gds-wave-base', width: w, height: height, viewBox: '0 0 ' + w + ' ' + height, focusable: 'false' },
          h('line', { className: 'gds-wave-zero', x1: 0, x2: w, y1: mid, y2: mid }),
          h('path', { d: path })),
        h('svg', { className: 'gds-wave-played', width: w, height: height, viewBox: '0 0 ' + w + ' ' + height, focusable: 'false', style: { clipPath: 'inset(0 ' + (100 - time / dur * 100) + '% 0 0)' } },
          h('path', { d: path })),
        h('span', { className: 'gds-wave-head', style: { left: pct(time) } }, h('i')))),
    p.showTime !== false && h('div', { className: 'gds-wave-foot', 'aria-hidden': true },
      h('output', null, audioTime(time, true, dur)),
      sel && h('output', null, tr('waveform.range', { start: audioTime(sel.start, true, dur), end: audioTime(sel.end, true, dur) }))));
}
