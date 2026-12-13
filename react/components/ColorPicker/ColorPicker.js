// @exports ColorPicker
function hexToHsv(x) {
  var n = parseInt(x.slice(1), 16);
  var r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  var mx = Math.max(r, g, b), d = mx - Math.min(r, g, b), hue = 0;
  if (d) {
    if (mx === r) hue = ((g - b) / d) % 6;
    else if (mx === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  return { h: hue, s: mx ? d / mx : 0, v: mx };
}

function hsvToHex(c) {
  function f(n) { var k = (n + c.h / 60) % 6; return c.v - c.v * c.s * Math.max(0, Math.min(k, 4 - k, 1)); }
  return '#' + [f(5), f(3), f(1)].map(function (v) { var s = Math.round(v * 255).toString(16); return s.length < 2 ? '0' + s : s; }).join('');
}

var HEX = /^#[0-9a-f]{6}$/i;

var PRESETS = ['#111111', '#5e5e5e', '#c62828', '#9a4a00', '#157030', '#1f5fbf', '#6b3fa0', '#ffffff'];

function ColorPicker(p) {
  var t = useT();
  var auto = useId(), id = p.id || auto;
  var vs = useControlled(p.value, p.defaultValue || '#111111'), value = vs[0], setValue = vs[1];
  var hs = useState(function () { return hexToHsv(value); }), hsv = hs[0], setHsv = hs[1];
  var ts = useState(value.toLowerCase()), text = ts[0], setText = ts[1];
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var wrap = useRef(null), btn = useRef(null), area = useRef(null), hue = useRef(null);
  useDismiss(wrap, open, function () { setOpen(false); });

  useEffect(function () {
    if (value.toLowerCase() !== hsvToHex(hsv)) setHsv(hexToHsv(value));
    setText(value.toLowerCase());
  }, [value]);

  function commit(c) {
    var x = hsvToHex(c);
    setHsv(c);
    setValue(x);
    setText(x);
    if (p.onChange) p.onChange(x);
  }
  function drag(ref, fn) {
    return {
      onPointerDown: function (e) { ref.current.setPointerCapture(e.pointerId); fn(e, ref.current.getBoundingClientRect()); },
      onPointerMove: function (e) { if (e.buttons & 1) fn(e, ref.current.getBoundingClientRect()); }
    };
  }
  function onArea(e, r) { commit({ h: hsv.h, s: clamp((e.clientX - r.left) / r.width), v: 1 - clamp((e.clientY - r.top) / r.height) }); }
  function onHue(e, r) { commit({ h: Math.min(359.9, clamp((e.clientX - r.left) / r.width) * 360), s: hsv.s, v: hsv.v }); }
  function areaKey(e) {
    var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d) return;
    e.preventDefault();
    var m = e.shiftKey ? 0.1 : 0.01;
    commit({ h: hsv.h, s: clamp(hsv.s + d[0] * m), v: clamp(hsv.v + d[1] * m) });
  }
  function hueKey(e) {
    var d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    commit({ h: (hsv.h + d * (e.shiftKey ? 10 : 1) + 360) % 360, s: hsv.s, v: hsv.v });
  }
  var pure = hsvToHex({ h: hsv.h, s: 1, v: 1 });

  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    h('div', { className: 'gds-pop-wrap', ref: wrap },
      h('button', {
        type: 'button', id: id, ref: btn, disabled: p.disabled,
        className: 'gds-input gds-trigger', 'aria-haspopup': 'dialog', 'aria-expanded': open,
        onClick: function () { setOpen(!open); }
      },
        h('span', { className: 'gds-color-val' }, h('span', { className: 'gds-swatch', style: { background: value } }), h('span', { className: 'gds-mono' }, value.toLowerCase())),
        h(Icon, { name: 'caret' })),
      open && h('div', {
        className: 'gds-pop gds-color', role: 'dialog', 'aria-label': p.label || t('colorPicker.label'),
        onKeyDown: function (e) { if (e.key === 'Escape') { e.preventDefault(); setOpen(false); if (btn.current) btn.current.focus(); } }
      },
        h('div', Object.assign({
          ref: area, className: 'gds-color-area', role: 'slider', tabIndex: 0,
          'aria-label': t('colorPicker.area'),
          'aria-valuetext': t('colorPicker.areaValue', { s: Math.round(hsv.s * 100), v: Math.round(hsv.v * 100) }),
          style: { backgroundColor: pure }, onKeyDown: areaKey
        }, drag(area, onArea)),
          h('span', { className: 'gds-color-thumb', style: { left: hsv.s * 100 + '%', top: (1 - hsv.v) * 100 + '%', background: value } })),
        h('div', Object.assign({
          ref: hue, className: 'gds-color-hue', role: 'slider', tabIndex: 0,
          'aria-label': t('colorPicker.hue'), 'aria-valuemin': 0, 'aria-valuemax': 360, 'aria-valuenow': Math.round(hsv.h),
          onKeyDown: hueKey
        }, drag(hue, onHue)),
          h('span', { className: 'gds-color-thumb gds-color-thumb--bar', style: { left: hsv.h / 360 * 100 + '%', background: pure } })),
        h('div', { className: 'gds-color-presets' }, (p.presets || PRESETS).map(function (c) {
          return h('button', {
            key: c, type: 'button', className: 'gds-color-preset', 'aria-label': c,
            'aria-pressed': c.toLowerCase() === value.toLowerCase(), style: { background: c },
            onClick: function () { commit(hexToHsv(c)); }
          });
        })),
        h('input', {
          className: 'gds-input gds-mono', 'aria-label': t('colorPicker.hex'), value: text, spellCheck: false,
          onChange: function (e) {
            var t = e.target.value, x = t.charAt(0) === '#' ? t : '#' + t;
            setText(t);
            if (HEX.test(x)) commit(hexToHsv(x));
          },
          onBlur: function () { setText(value.toLowerCase()); }
        }))));
}
