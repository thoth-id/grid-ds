// @exports Fader
function audioStops(min, max, ticks) {
  var mid = ticks.filter(function (t) { return t > min && t < max; }).sort(function (a, b) { return b - a; });
  return [max].concat(mid, [min]);
}

function audioToFrac(v, s) {
  v = audioClamp(v, s[s.length - 1], s[0]);
  for (var i = 0; i < s.length - 2 && v < s[i + 1]; i++);
  return 1 - (i + (s[i] - v) / (s[i] - s[i + 1])) / (s.length - 1);
}

function audioFromFrac(f, s) {
  var g = (1 - audioClamp(f, 0, 1)) * (s.length - 1), i = Math.min(Math.floor(g), s.length - 2);
  return s[i] - (g - i) * (s[i] - s[i + 1]);
}

function Fader(p) {
  var t = useT();
  var vert = p.orientation !== 'horizontal';
  var pct = p.unit === 'percent';
  var min = p.min == null ? (pct ? 0 : -60) : p.min, max = p.max == null ? (pct ? 100 : 6) : p.max, step = p.step || (pct ? 1 : 0.5);
  var def = p.defaultValue != null ? p.defaultValue : audioClamp(0, min, max);
  var vs = useControlled(p.value, def), value = vs[0], setValue = vs[1];
  var stops = audioStops(min, max, p.ticks || (pct ? [0, 25, 50, 75, 100] : [0, -6, -12, -24, -40]));
  var len = p.length || (vert ? 200 : 240);
  var track = useRef(null), drag = useRef(null);
  var fmt = p.format || function (v) { return pct ? v + '%' : audioDb(v, min); };

  function commit(v) {
    v = audioSnap(v, min, max, step);
    if (v === value) return;
    setValue(v);
    if (p.onChange) p.onChange(v);
  }
  function at(e) {
    var r = track.current.getBoundingClientRect();
    return vert ? 1 - (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
  }
  var fr = audioToFrac(value, stops);
  var meter = p.meter != null && h(Meter, Object.assign({ unit: 'db', orientation: vert ? 'vertical' : 'horizontal', length: len, label: t('fader.level', { label: p.label || t('fader.label') }) }, p.meterProps, { value: p.meter }));

  return h('div', { className: cx('gds-fader', vert ? 'gds-fader--v' : 'gds-fader--h', p.disabled && 'is-disabled', p.className) },
    h('div', { className: 'gds-fader-body', style: { '--len': len + 'px' } },
      h('div', { className: 'gds-fader-scale', 'aria-hidden': true }, stops.map(function (t, i) {
        return h('span', { key: i, className: cx('gds-fader-tick', !pct && t === 0 && 'is-zero'), style: { '--p': audioToFrac(t, stops) * 100 + '%' } },
          h('span', null, pct ? t + '%' : t <= min ? '-inf' : t > 0 ? '+' + t : String(t)), h('i'));
      })),
      h('div', {
        ref: track, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: 'gds-fader-track',
        id: p.id, 'aria-label': p.label || t('fader.volume'), 'aria-orientation': vert ? 'vertical' : 'horizontal',
        'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': value, 'aria-valuetext': String(fmt(value)),
        'aria-disabled': p.disabled || undefined,
        style: { '--p': fr * 100 + '%' },
        onPointerDown: function (e) {
          if (p.disabled || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          var onCap = e.target.classList.contains('gds-fader-cap');
          drag.current = { at: at(e), fr: onCap ? fr : at(e) };
          if (!onCap) commit(audioFromFrac(drag.current.fr, stops));
        },
        onPointerMove: function (e) {
          var d = drag.current;
          if (!d) return;
          var a = at(e);
          d.fr = audioClamp(d.fr + (a - d.at) * (e.shiftKey ? 0.1 : 1), 0, 1);
          d.at = a;
          commit(audioFromFrac(d.fr, stops));
        },
        onPointerUp: function () { drag.current = null; },
        onPointerCancel: function () { drag.current = null; },
        onKeyDown: function (e) {
          if (p.disabled) return;
          var v = audioKey(e, value, min, max, step);
          if (v == null) return;
          e.preventDefault();
          commit(v);
        },
        onDoubleClick: function () { if (!p.disabled) commit(def); }
      }, h('span', { className: 'gds-fader-cap' })),
      meter),
    p.showValue !== false && h('output', { className: 'gds-fader-val' }, fmt(value)));
}
