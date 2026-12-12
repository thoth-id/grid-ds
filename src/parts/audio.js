// @exports Meter, Knob, Fader, ChannelStrip, SendMatrix, Spectrum, Waveform, Transport, XYPad
function audioClamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
function audioSnap(v, lo, hi, step) {
  var r = Math.round((v - lo) / step) * step + lo;
  return audioClamp(Math.round(r * 10000) / 10000, lo, hi);
}
function audioDb(v, min) {
  if (v <= min) return '-inf';
  return (Math.abs(v) < 0.05 ? '0.0' : (v > 0 ? '+' : '') + v.toFixed(1)) + ' dB';
}
function audioKey(e, v, lo, hi, step) {
  var k = e.key, n;
  if (k === 'ArrowUp' || k === 'ArrowRight') n = v + step;
  else if (k === 'ArrowDown' || k === 'ArrowLeft') n = v - step;
  else if (k === 'PageUp') n = v + step * 10;
  else if (k === 'PageDown') n = v - step * 10;
  else if (k === 'Home') n = lo;
  else if (k === 'End') n = hi;
  else return null;
  return audioClamp(n, lo, hi);
}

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

function Knob(p) {
  var min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max, step = p.step || 1;
  var bipolar = !!p.bipolar && min < 0 && max > 0;
  var def = p.defaultValue != null ? p.defaultValue : bipolar ? 0 : min;
  var vs = useControlled(p.value, def), value = vs[0], setValue = vs[1];
  var ds = useState(false), drag = ds[0], setDrag = ds[1];
  var dial = useRef(null), wheel = useRef(null), dragRef = useRef(null);

  function commit(v) {
    v = audioSnap(v, min, max, step);
    if (v === value) return;
    setValue(v);
    if (p.onChange) p.onChange(v);
  }
  wheel.current = function (e) {
    e.preventDefault();
    commit(value + (e.deltaY < 0 ? 1 : -1) * step * (e.shiftKey ? 1 : 5));
  };
  useEffect(function () {
    var el = dial.current;
    function onWheel(e) { if (!p.disabled) wheel.current(e); }
    el.addEventListener('wheel', onWheel, { passive: false });
    return function () { el.removeEventListener('wheel', onWheel); };
  }, [p.disabled]);

  var f = (value - min) / (max - min), c = bipolar ? -min / (max - min) : 0;
  var pt = function (fr, r) {
    var a = (-135 + 270 * fr) * Math.PI / 180;
    return [24 + r * Math.sin(a), 24 - r * Math.cos(a)];
  };
  var arc = function (a, b) {
    var lo = Math.min(a, b), hi = Math.max(a, b);
    if (hi - lo < 0.002) return null;
    var s = pt(lo, 17), e = pt(hi, 17);
    return 'M' + s[0].toFixed(2) + ' ' + s[1].toFixed(2) + 'A17 17 0 ' + ((hi - lo) * 270 > 180 ? 1 : 0) + ' 1 ' + e[0].toFixed(2) + ' ' + e[1].toFixed(2);
  };
  var tip = pt(f, 14), root = pt(f, 5);
  var shown = p.format ? p.format(value) : String(value);
  var text = typeof shown === 'string' ? shown : String(value);

  return h('div', { className: cx('gds-knob', 'gds-knob--' + (p.size || 'md'), p.layout === 'inline' && 'gds-knob--inline', p.disabled && 'is-disabled', p.className) },
    h('div', {
      ref: dial, id: p.id, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: cx('gds-knob-dial', drag && 'is-drag'),
      'aria-label': p['aria-label'] || p.label, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': value, 'aria-valuetext': text,
      'aria-disabled': p.disabled || undefined,
      onPointerDown: function (e) {
        if (p.disabled || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = { y: e.clientY, raw: value };
        setDrag(true);
      },
      onPointerMove: function (e) {
        var d = dragRef.current;
        if (!d) return;
        d.raw = audioClamp(d.raw + (d.y - e.clientY) * (max - min) / (e.shiftKey ? 1500 : 150), min, max);
        d.y = e.clientY;
        commit(d.raw);
      },
      onPointerUp: function () { dragRef.current = null; setDrag(false); },
      onPointerCancel: function () { dragRef.current = null; setDrag(false); },
      onKeyDown: function (e) {
        if (p.disabled) return;
        var v = audioKey(e, value, min, max, step);
        if (v == null) return;
        e.preventDefault();
        commit(v);
      },
      onDoubleClick: function () { if (!p.disabled) commit(def); }
    }, h('svg', { viewBox: '0 0 48 48', 'aria-hidden': true, focusable: 'false' },
      h('rect', { className: 'gds-knob-body', x: 0.5, y: 0.5, width: 47, height: 47 }),
      h('path', { className: 'gds-knob-track', d: arc(0, 1) }),
      bipolar && h('line', { className: 'gds-knob-mid', x1: 24, y1: 3.5, x2: 24, y2: 8 }),
      arc(c, f) && h('path', { className: 'gds-knob-arc', d: arc(c, f) }),
      h('line', { className: 'gds-knob-ind', x1: root[0], y1: root[1], x2: tip[0], y2: tip[1] }))),
    (p.label || p.showValue !== false) && h('div', { className: 'gds-knob-txt' },
      p.label && h('span', { className: 'gds-knob-lab' }, p.label),
      p.showValue !== false && h('output', { className: 'gds-knob-val' }, shown)));
}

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

function audioPan(v, t) { return v === 0 ? t('audio.center') : t(v < 0 ? 'audio.left' : 'audio.right') + Math.abs(v); }

function ChannelStrip(p) {
  var t = useT();
  var vol = useControlled(p.volume, p.defaultVolume != null ? p.defaultVolume : 0);
  var pan = useControlled(p.pan, p.defaultPan || 0);
  var mute = useControlled(p.muted, !!p.defaultMuted);
  var solo = useControlled(p.solo, !!p.defaultSolo);
  var name = p.label;
  return h('div', { role: 'group', 'aria-label': name, className: cx('gds-strip', mute[0] && 'is-muted', p.className) },
    h('div', { className: 'gds-strip-name', title: name }, name),
    h('div', { className: 'gds-strip-pan' },
      h(Knob, {
        size: 'sm', label: t('strip.pan'), 'aria-label': t('strip.panOf', { name: name }), min: -100, max: 100, bipolar: true, disabled: p.disabled,
        value: pan[0], format: function (v) { return audioPan(v, t); },
        onChange: function (v) { pan[1](v); if (p.onPanChange) p.onPanChange(v); }
      })),
    h('div', { className: 'gds-strip-fader' },
      h(Fader, {
        label: t('strip.volume', { name: name }), length: p.length || 160, meter: p.level, disabled: p.disabled,
        meterProps: { thickness: 8, label: t('strip.level', { name: name }) },
        value: vol[0], onChange: function (v) { vol[1](v); if (p.onVolumeChange) p.onVolumeChange(v); }
      })),
    h(Group, { label: t('strip.switches', { name: name }), className: 'gds-strip-btns' },
      h(Toggle, {
        size: 'sm', disabled: p.disabled, 'aria-label': t('strip.mute', { name: name }), pressed: mute[0],
        onChange: function (v) { mute[1](v); if (p.onMutedChange) p.onMutedChange(v); }
      }, t('strip.muteShort')),
      h(Toggle, {
        size: 'sm', disabled: p.disabled, 'aria-label': t('strip.solo', { name: name }), pressed: solo[0],
        onChange: function (v) { solo[1](v); if (p.onSoloChange) p.onSoloChange(v); }
      }, t('strip.soloShort'))));
}

function audioSendMeter(level, v, unit, min) {
  var gain = unit === 'percent' ? (v <= 0 ? min : 20 * Math.log(v / 100) / Math.LN10) : v;
  var add = function (x) { return audioClamp(x + gain, min, 0); };
  return Array.isArray(level) ? [add(level[0]), add(level[1])] : add(level);
}

function SendMatrix(p) {
  var t = useT();
  var pct = (p.unit || 'percent') === 'percent', unit = pct ? 'percent' : 'db';
  var knob = p.control === 'knob';
  var lo = pct ? 0 : -60, hi = pct ? 100 : 6, step = pct ? 1 : 0.5;
  var vs = useControlled(p.value, p.defaultValue || {}), value = vs[0];
  var cols = p.columns, rows = p.rows;
  var fmt = function (v) { return pct ? v + '%' : audioDb(v, lo); };
  var mins = cols.map(function (c) { return c.hidden ? '48px' : 'minmax(' + (knob ? 168 : 216) + 'px,1fr)'; });
  var tpl = 'minmax(208px,240px) ' + mins.join(' ');
  var minW = 208 + cols.reduce(function (n, c) { return n + (c.hidden ? 48 : (knob ? 168 : 216)); }, 0);

  function cell(r, c) { return (value[r.id] && value[r.id][c.id]) || { level: 0, on: false }; }
  function patch(r, c, d) {
    var next = Object.assign({}, value), row = Object.assign({}, next[r.id]);
    row[c.id] = Object.assign({}, cell(r, c), d);
    next[r.id] = row;
    vs[1](next);
    if (p.onChange) p.onChange(next);
  }
  function control(label, v, off, onChange, meter) {
    if (knob) return h(Knob, { size: 'sm', layout: 'inline', 'aria-label': label, min: lo, max: hi, step: step, value: v, disabled: off, format: fmt, onChange: onChange });
    return h(Fader, {
      orientation: 'horizontal', unit: unit, label: label, value: v, disabled: off, onChange: onChange, meter: meter,
      meterProps: { thickness: 6, segments: 24, peak: false }
    });
  }
  function head(c) {
    var hid = !!c.hidden;
    var btn = h(IconButton, {
      variant: 'ghost', size: 'sm', icon: hid ? 'visibility' : 'visibility_off', title: t(hid ? 'smx.show' : 'smx.hide', { column: c.label }),
      'aria-label': t(hid ? 'smx.show' : 'smx.hide', { column: c.label }),
      onClick: function () { if (p.onHiddenChange) p.onHiddenChange(c.id, !hid); }
    });
    return h('div', { key: c.id, role: 'columnheader', className: cx('gds-smx-c gds-smx-head', hid && 'is-hidden') },
      c.icon && h(Icon, { name: c.icon }),
      !hid && h('div', { className: 'gds-smx-txt' },
        h('span', { className: 'gds-smx-lab' }, c.label),
        c.description && h('span', { className: 'gds-smx-desc' }, c.description)),
      hid && h('span', { className: 'gds-smx-sr' }, c.label),
      btn);
  }
  var hasMaster = p.master != null;
  var masterLabel = p.masterLabel || t('smx.master');

  return h('div', { className: cx('gds-smx', p.className) },
    h('div', { role: 'table', 'aria-label': p.label, className: 'gds-smx-t', style: { gridTemplateColumns: tpl, minWidth: minW + 'px', '--cols': tpl } },
      h('div', { role: 'row', className: 'gds-smx-r' },
        h('div', { role: 'columnheader', className: 'gds-smx-c gds-smx-corner' }, t('smx.source')),
        cols.map(head)),
      rows.map(function (r) {
        return h('div', { key: r.id, role: 'row', className: cx('gds-smx-r', r.muted && 'is-muted') },
          h('div', { role: 'rowheader', className: 'gds-smx-c gds-smx-rowhead' },
            r.icon && h('span', { className: 'gds-smx-tile', 'aria-hidden': true }, h(Icon, { name: r.icon })),
            h('div', { className: 'gds-smx-txt' },
              h('span', { className: 'gds-smx-lab' }, r.label),
              r.description && h('span', { className: 'gds-smx-desc' }, r.description),
              r.level != null && h(Meter, { value: r.level, orientation: 'horizontal', thickness: 4, segments: 24, peak: false, label: t('strip.level', { name: r.label }), className: 'gds-smx-lvl' })),
            p.rowActions && h('div', { className: 'gds-smx-act' }, p.rowActions(r))),
          cols.map(function (c) {
            if (c.hidden) return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-off-col' });
            var v = cell(r, c), label = t('smx.send', { row: r.label, column: c.label }), off = !v.on || !!r.muted;
            var meter = !knob && r.level != null ? (off ? lo : audioSendMeter(r.level, v.level, unit, -60)) : undefined;
            return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-cell' },
              h('div', { className: cx('gds-smx-ctl', off && 'is-off') },
                control(label, v.level, off, function (n) { patch(r, c, { level: n }); }, meter)),
              h(Toggle, {
                size: 'sm', icon: v.on ? 'volume_up' : 'volume_off', 'aria-label': label, pressed: v.on,
                onChange: function (on) { patch(r, c, { on: on }); }
              }));
          }));
      }),
      hasMaster && h('div', { role: 'row', className: 'gds-smx-r gds-smx-master' },
        h('div', { role: 'rowheader', className: 'gds-smx-c gds-smx-rowhead' }, h('span', { className: 'gds-smx-lab' }, masterLabel)),
        cols.map(function (c) {
          if (c.hidden) return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-off-col' });
          return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-cell' },
            h('div', { className: 'gds-smx-ctl' },
              control(t('smx.masterOf', { column: c.label, master: masterLabel }), p.master[c.id] != null ? p.master[c.id] : 0, false, function (n) {
                var next = Object.assign({}, p.master);
                next[c.id] = n;
                if (p.onMasterChange) p.onMasterChange(next);
              })));
        }))));
}

function audioTime(t, ms, total) {
  t = Math.max(0, t || 0);
  var m = Math.floor(t / 60), sec = t - m * 60, hr = 0, s;
  if ((total != null ? total : t) >= 3600) { hr = Math.floor(m / 60); m -= hr * 60; }
  s = (hr ? hr + ':' + pad(m) : pad(m)) + ':' + (ms ? pad(Math.floor(sec)) + '.' + String(Math.floor((sec % 1) * 1000 + 1e-6)).padStart(3, '0') : pad(Math.floor(sec + 1e-6)));
  return s;
}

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

var AUDIO_ICONS = { prev: 'skip_previous', play: 'play_arrow', pause: 'pause', stop: 'stop', rec: 'fiber_manual_record', next: 'skip_next', loop: 'repeat' };
function audioGlyph(name) { return h(Icon, { name: AUDIO_ICONS[name], size: 16 }); }

function Transport(p) {
  var t = useT();
  var ps = useControlled(p.playing, !!p.defaultPlaying), playing = ps[0], setPlaying = ps[1];
  var rs = useControlled(p.recording, !!p.defaultRecording), rec = rs[0], setRec = rs[1];
  var lp = useControlled(p.loop, !!p.defaultLoop), loop = lp[0], setLoop = lp[1];
  var dis = p.disabled, size = p.size || 'md';
  var has = function (n) { return (p.controls || ['back', 'record', 'forward', 'loop']).indexOf(n) >= 0; };
  function togglePlay() {
    var v = !playing;
    setPlaying(v);
    if (p.onPlayingChange) p.onPlayingChange(v);
  }
  function space(e) {
    if (e.key !== ' ' || dis || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || (e.target.closest && e.target.closest('button, a, [role="button"]'))) return;
    e.preventDefault();
    if (e.type === 'keydown' && !e.repeat) togglePlay();
  }
  return h('div', { className: cx('gds-transport', p.className), onKeyDown: space, onKeyUp: space },
    h(Group, { label: p.label || t('transport.label') },
      has('back') && h(Button, { size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.back'), onClick: p.onBack }, audioGlyph('prev')),
      h(Button, { size: size, disabled: dis, className: 'gds-btn--icon gds-tr-play', 'aria-label': t(playing ? 'transport.pause' : 'transport.play'), onClick: togglePlay }, audioGlyph(playing ? 'pause' : 'play')),
      h(Button, {
        size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.stop'),
        onClick: function () {
          setPlaying(false);
          if (rec) { setRec(false); if (p.onRecordingChange) p.onRecordingChange(false); }
          if (playing && p.onPlayingChange) p.onPlayingChange(false);
          if (p.onStop) p.onStop();
        }
      }, audioGlyph('stop')),
      has('record') && h(Toggle, {
        size: size, disabled: dis, className: 'gds-btn--icon gds-tr-rec', 'aria-label': t('transport.record'), pressed: rec,
        onChange: function (v) { setRec(v); if (p.onRecordingChange) p.onRecordingChange(v); }
      }, audioGlyph('rec')),
      has('forward') && h(Button, { size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.forward'), onClick: p.onForward }, audioGlyph('next')),
      has('loop') && h(Toggle, {
        size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.loop'), pressed: loop,
        onChange: function (v) { setLoop(v); if (p.onLoopChange) p.onLoopChange(v); }
      }, audioGlyph('loop')),
      p.time != null && h('output', { className: cx('gds-transport-time', 'gds-btn--' + size), 'aria-label': t('transport.position') }, audioTime(p.time, true, p.duration))));
}

function XYPad(p) {
  var t = useT();
  var xmin = p.xMin != null ? p.xMin : -100, xmax = p.xMax != null ? p.xMax : 100;
  var ymin = p.yMin != null ? p.yMin : 0, ymax = p.yMax != null ? p.yMax : 100;
  var step = p.step || 1, big = p.bigStep || step * 10, size = p.size || 200;
  var def = p.defaultValue || { x: audioClamp(0, xmin, xmax), y: ymin };
  var vs = useControlled(p.value, def), v = vs[0], setV = vs[1];
  var xl = p.xLabel || t('xy.pan'), yl = p.yLabel || t('xy.send');
  var fx = p.formatX || (xmin === -100 && xmax === 100 ? function (n) { return audioPan(n, t); } : function (n) { return String(n); });
  var fy = p.formatY || function (n) { return n + '%'; };
  var surf = useRef(null), drag = useRef(false);

  function commit(x, y) {
    x = audioSnap(x, xmin, xmax, step); y = audioSnap(y, ymin, ymax, step);
    if (x === v.x && y === v.y) return;
    var next = { x: x, y: y };
    setV(next);
    if (p.onChange) p.onChange(next);
  }
  function from(e) {
    var r = surf.current.getBoundingClientRect();
    commit(xmin + audioClamp((e.clientX - r.left) / r.width, 0, 1) * (xmax - xmin), ymin + audioClamp(1 - (e.clientY - r.top) / r.height, 0, 1) * (ymax - ymin));
  }
  var left = (v.x - xmin) / (xmax - xmin) * 100 + '%', top = (1 - (v.y - ymin) / (ymax - ymin)) * 100 + '%';
  var text = xl + ' ' + fx(v.x) + ', ' + yl + ' ' + fy(v.y);

  return h('div', { className: cx('gds-xy', p.disabled && 'is-disabled', p.className), style: { '--s': size + 'px' } },
    h('div', {
      ref: surf, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: 'gds-xy-pad', id: p.id,
      'aria-label': p.label || t('xy.label', { x: xl, y: yl.toLowerCase() }), 'aria-valuemin': xmin, 'aria-valuemax': xmax, 'aria-valuenow': v.x, 'aria-valuetext': text,
      'aria-disabled': p.disabled || undefined,
      onPointerDown: function (e) {
        if (p.disabled || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = true;
        from(e);
      },
      onPointerMove: function (e) { if (drag.current) from(e); },
      onPointerUp: function () { drag.current = false; },
      onPointerCancel: function () { drag.current = false; },
      onKeyDown: function (e) {
        if (p.disabled) return;
        var s = e.shiftKey ? big : step, dx = 0, dy = 0;
        if (e.key === 'ArrowRight') dx = s; else if (e.key === 'ArrowLeft') dx = -s;
        else if (e.key === 'ArrowUp') dy = s; else if (e.key === 'ArrowDown') dy = -s;
        else if (e.key === 'Home') { e.preventDefault(); commit(def.x, def.y); return; }
        else return;
        e.preventDefault();
        commit(audioClamp(v.x + dx, xmin, xmax), audioClamp(v.y + dy, ymin, ymax));
      },
      onDoubleClick: function () { if (!p.disabled) commit(def.x, def.y); }
    },
      h('span', { className: 'gds-xy-q', 'aria-hidden': true }),
      h('span', { className: 'gds-xy-h', 'aria-hidden': true, style: { top: top } }),
      h('span', { className: 'gds-xy-v', 'aria-hidden': true, style: { left: left } }),
      h('span', { className: 'gds-xy-dot', 'aria-hidden': true, style: { left: left, top: top } })),
    p.showValue !== false && h('div', { className: 'gds-xy-vals' },
      h('output', null, h('span', null, xl), fx(v.x)),
      h('output', null, h('span', null, yl), fy(v.y))));
}
