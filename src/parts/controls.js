// @exports Pad, PadGrid, TilePicker, HoldButton
// @previews Pad, TilePicker, HoldButton, Sidebar, Sortable
function controlsMove(root, selector, e, wrap) {
  var els = Array.prototype.slice.call(root.querySelectorAll(selector)).filter(function (x) { return !x.disabled; });
  var i = els.indexOf(document.activeElement), n = null;
  if (i < 0 || !els.length) return null;
  var k = e.key;
  if (k === 'ArrowRight') n = els[wrap ? (i + 1) % els.length : Math.min(i + 1, els.length - 1)];
  else if (k === 'ArrowLeft') n = els[wrap ? (i - 1 + els.length) % els.length : Math.max(i - 1, 0)];
  else if (k === 'Home') n = els[0];
  else if (k === 'End') n = els[els.length - 1];
  else if (k === 'ArrowDown' || k === 'ArrowUp') {
    var cur = els[i].getBoundingClientRect(), best = null, bd = Infinity, dir = k === 'ArrowDown' ? 1 : -1;
    els.forEach(function (x) {
      var r = x.getBoundingClientRect(), dy = (r.top - cur.top) * dir;
      if (dy < 2) return;
      var d = dy * 1000 + Math.abs(r.left - cur.left);
      if (d < bd) { bd = d; best = x; }
    });
    n = best;
  }
  if (!n) return null;
  e.preventDefault();
  n.focus();
  return n;
}

function controlsRove(root, selector, active) {
  var els = Array.prototype.slice.call(root.querySelectorAll(selector));
  var cur = active && els.indexOf(active) >= 0 ? active : null;
  if (!cur) cur = els.filter(function (x) { return !x.disabled && x.getAttribute('aria-checked') === 'true'; })[0] || els.filter(function (x) { return !x.disabled; })[0];
  els.forEach(function (x) { x.tabIndex = x === cur ? 0 : -1; });
}

function Pad(p) {
  var t = useT(), auto = useId();
  var hasState = p.active !== undefined;
  var rest = omit(p, ['label', 'shortcut', 'meta', 'icon', 'active', 'progress', 'selected', 'onTrigger', 'onSelect', 'className', 'disabled']);
  function onClick(e) {
    if (p.disabled) return;
    if (e.shiftKey && p.onSelect) p.onSelect();
    else if (p.onTrigger) p.onTrigger();
  }
  return h('div', { className: cx('gds-pad-cell', p.className) },
    h('button', Object.assign({ type: 'button' }, rest, {
      className: cx('gds-pad', p.selected && 'is-selected', p.active && 'is-active'),
      disabled: p.disabled,
      'aria-pressed': hasState ? !!p.active : undefined,
      'aria-current': p.selected ? 'true' : undefined,
      'aria-keyshortcuts': p.shortcut || undefined,
      'aria-describedby': p.onSelect ? auto : undefined,
      onClick: onClick,
      onKeyDown: function (e) {
        if (e.key === 'Enter' && e.shiftKey && p.onSelect) { e.preventDefault(); p.onSelect(); }
      },
      onContextMenu: function (e) {
        if (!p.onSelect) return;
        e.preventDefault();
        if (!p.disabled) p.onSelect();
      }
    }),
      h('span', { className: 'gds-pad-top' },
        p.icon ? h(Icon, { name: p.icon }) : h('span'),
        p.shortcut && h('kbd', { className: 'gds-kbd' }, p.shortcut)),
      h('span', { className: 'gds-pad-text' },
        h('span', { className: 'gds-pad-label' }, p.label),
        p.meta && h('span', { className: 'gds-pad-meta' }, p.meta))),
    p.onSelect && h('span', { id: auto, className: 'gds-sr' }, t('pad.help')),
    p.active && h(Progress, { className: 'gds-pad-bar', value: p.progress == null ? 0 : Math.max(0, Math.min(100, p.progress)), label: t('pad.progress', { name: p.label }) }));
}

function PadGrid(p) {
  var ref = useRef(null);
  var SEL = '.gds-pad';
  useEffect(function () { controlsRove(ref.current, SEL, document.activeElement); });
  return h('div', {
    ref: ref, role: 'group', 'aria-label': p.label, className: cx('gds-padgrid', p.className),
    style: { '--gds-min': (p.minWidth || 190) + 'px' },
    onFocus: function (e) { if (e.target.matches && e.target.matches(SEL)) controlsRove(ref.current, SEL, e.target); },
    onKeyDown: function (e) { if (e.target.matches && e.target.matches(SEL)) controlsMove(ref.current, SEL, e, true); }
  }, p.children);
}

function TilePicker(p) {
  var multi = p.type === 'checkbox', items = p.items || [], ref = useRef(null);
  var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : undefined)), value = vs[0], setValue = vs[1];
  var sm = p.size === 'sm';
  function isOn(v) { return multi ? (value || []).indexOf(v) >= 0 : value === v; }
  function pick(v) {
    var nv = multi ? (isOn(v) ? value.filter(function (x) { return x !== v; }) : (value || []).concat(v)) : v;
    if (!multi && nv === value) return;
    setValue(nv);
    if (p.onChange) p.onChange(nv);
  }
  var SEL = '.gds-tile';
  useEffect(function () { controlsRove(ref.current, SEL, document.activeElement); });
  var style = {};
  if (p.columns) style['--gds-cols'] = p.columns;
  else style['--gds-min'] = (p.minWidth || (sm ? 52 : 160)) + 'px';
  if (!sm) style['--gds-aspect'] = p.aspect || '16/10';
  return h('div', {
    ref: ref, role: multi ? 'group' : 'radiogroup', 'aria-label': p.label,
    className: cx('gds-tiles', sm && 'gds-tiles--sm', p.columns && 'has-cols', p.className), style: style,
    onFocus: function (e) { if (e.target.matches && e.target.matches(SEL)) controlsRove(ref.current, SEL, e.target); },
    onKeyDown: function (e) {
      if (!e.target.matches || !e.target.matches(SEL)) return;
      var n = controlsMove(ref.current, SEL, e, true);
      if (n && !multi) pick(n.getAttribute('data-v'));
    }
  }, items.map(function (it) {
    var on = isOn(it.value);
    return h('button', {
      key: it.value, type: 'button', role: multi ? 'checkbox' : 'radio', 'aria-checked': on, 'data-v': it.value,
      disabled: it.disabled, tabIndex: -1, className: cx('gds-tile', on && 'is-on'),
      'aria-label': sm ? it.label : undefined, title: sm ? it.label : undefined,
      onClick: function () { pick(it.value); }
    },
      h('span', { className: 'gds-tile-pic' },
        it.preview ? it.preview
          : it.image ? h('img', { src: it.image, alt: '', draggable: false })
          : it.icon ? h(Icon, { name: it.icon, size: sm ? 20 : 32 }) : null,
        !sm && on && h('span', { className: 'gds-tile-mark', 'aria-hidden': true }, h(Icon, { name: 'check', size: 14 }))),
      !sm && h('span', { className: 'gds-tile-text' },
        h('span', { className: 'gds-tile-title' }, it.label),
        it.description && h('span', { className: 'gds-tile-desc' }, it.description)));
  }));
}

function HoldButton(p) {
  var t = useT(), auto = useId();
  var vs = useControlled(p.pressed, !!p.defaultPressed), on = vs[0], setOn = vs[1];
  var st = useRef({ on: on, down: false, was: false, at: 0, skip: false, rel: 0 });
  var s = st.current;
  s.on = on;
  var threshold = p.holdThreshold != null ? p.holdThreshold : 300, delay = p.releaseDelay || 0;
  function set(v, how) {
    s.on = v;
    setOn(v);
    if (p.onPressedChange) p.onPressedChange(v, how);
  }
  function start() {
    if (s.down) return;
    clearTimeout(s.rel);
    s.down = true; s.was = s.on; s.at = Date.now();
    if (!s.on) set(true, 'press');
  }
  function end(cancel) {
    if (!s.down) return;
    s.down = false;
    if (s.was) { if (!cancel) set(false, 'latch'); return; }
    if (!cancel && Date.now() - s.at < threshold) { if (p.onPressedChange) p.onPressedChange(true, 'latch'); return; }
    if (delay > 0) s.rel = setTimeout(function () { set(false, 'hold'); }, delay);
    else set(false, 'hold');
  }
  useEffect(function () { return function () { clearTimeout(s.rel); }; }, []);
  var rest = omit(p, ['pressed', 'defaultPressed', 'onPressedChange', 'holdThreshold', 'releaseDelay', 'icon', 'variant', 'size', 'className', 'children', 'disabled']);
  return h(React.Fragment, null,
    h('button', Object.assign({ type: 'button' }, rest, {
      className: cx('gds-btn gds-hold', 'gds-btn--' + (p.variant || 'secondary'), 'gds-btn--' + (p.size || 'md'), p.className),
      disabled: p.disabled, 'aria-pressed': on, 'aria-describedby': auto,
      onPointerDown: function (e) {
        if (e.button !== 0 || p.disabled) return;
        if (e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {} }
        start();
      },
      onPointerUp: function () { if (s.down) { s.skip = true; setTimeout(function () { s.skip = false; }, 0); } end(false); },
      onPointerCancel: function () { end(true); },
      onKeyDown: function (e) {
        if (e.key !== ' ' && e.key !== 'Enter') return;
        e.preventDefault();
        if (!e.repeat && !p.disabled) start();
      },
      onKeyUp: function (e) {
        if (e.key !== ' ' && e.key !== 'Enter') return;
        e.preventDefault();
        end(false);
      },
      onBlur: function () { if (s.down) end(true); },
      onClick: function () {
        if (s.skip) { s.skip = false; return; }
        if (!p.disabled) set(!s.on, 'latch');
      }
    }),
      p.icon && h(Icon, { name: p.icon }),
      p.children),
    h('span', { id: auto, className: 'gds-sr' }, t('hold.help')));
}
