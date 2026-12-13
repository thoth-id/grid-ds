// @exports HoldButton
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
