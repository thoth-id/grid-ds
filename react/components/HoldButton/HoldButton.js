// @exports HoldButton
function HoldButton(p) {
  var t = useT(), auto = useId();
  var vs = useControlled(p.pressed, !!p.defaultPressed), on = vs[0], setOn = vs[1];
  var st = useRef({ on: on, down: false, was: false, at: 0, skip: false, rel: 0, wait: false, end: null, p: p });
  var s = st.current;
  s.on = on; s.p = p;
  var threshold = p.holdThreshold != null ? p.holdThreshold : 300, delay = p.releaseDelay || 0;
  function set(v, how) {
    s.on = v;
    setOn(v);
    if (p.onPressedChange) p.onPressedChange(v, how);
  }
  function start() {
    if (s.down) return;
    clearTimeout(s.rel); s.wait = false;
    s.down = true; s.was = s.on; s.at = Date.now();
    if (!s.on) set(true, 'press');
  }
  function end(cancel) {
    if (!s.down) return;
    s.down = false;
    if (s.was) { if (!cancel) set(false, 'latch'); return; }
    if (cancel) { set(false, 'cancel'); return; }
    if (Date.now() - s.at < threshold) { if (p.onPressedChange) p.onPressedChange(true, 'latch'); return; }
    if (delay > 0) { s.wait = true; s.rel = setTimeout(function () { s.wait = false; set(false, 'hold'); }, delay); }
    else set(false, 'hold');
  }
  s.end = end;
  useEffect(function () {
    function release() { if (s.down) s.end(true); }
    function hidden() { if (document.visibilityState === 'hidden') release(); }
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', hidden);
    return function () {
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', hidden);
      clearTimeout(s.rel);
      var cb = s.p.onPressedChange;
      if (cb && s.wait) cb(false, 'hold');
      else if (cb && s.down && !s.was) cb(false, 'cancel');
    };
  }, []);
  function chain(name, fn) {
    return function (e) {
      if (p[name]) p[name](e);
      if (!e.defaultPrevented || name !== 'onPointerDown' && name !== 'onKeyDown') fn(e);
    };
  }
  var rest = omit(p, ['pressed', 'defaultPressed', 'onPressedChange', 'holdThreshold', 'releaseDelay', 'icon', 'variant', 'size', 'className', 'children', 'disabled', 'onPointerDown', 'onPointerUp', 'onPointerCancel', 'onKeyDown', 'onKeyUp', 'onBlur']);
  return h(React.Fragment, null,
    h('button', Object.assign({ type: 'button' }, rest, {
      className: cx('gds-btn gds-hold', 'gds-btn--' + (p.variant || 'secondary'), 'gds-btn--' + (p.size || 'md'), p.className, !p.children && 'gds-btn--icon'),
      disabled: p.disabled, 'aria-pressed': on, 'aria-describedby': auto,
      onPointerDown: chain('onPointerDown', function (e) {
        if (e.button !== 0 || p.disabled) return;
        if (e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {} }
        start();
      }),
      onPointerUp: chain('onPointerUp', function () { if (s.down) { s.skip = true; setTimeout(function () { s.skip = false; }, 0); } end(false); }),
      onPointerCancel: chain('onPointerCancel', function () { end(true); }),
      onKeyDown: chain('onKeyDown', function (e) {
        if (e.key !== ' ' && e.key !== 'Enter') return;
        e.preventDefault();
        if (!e.repeat && !p.disabled) start();
      }),
      onKeyUp: chain('onKeyUp', function (e) {
        if (e.key !== ' ' && e.key !== 'Enter') return;
        e.preventDefault();
        end(false);
      }),
      onBlur: chain('onBlur', function () { if (s.down) end(true); }),
      onClick: function () {
        if (s.skip) { s.skip = false; return; }
        if (!p.disabled) set(!s.on, 'latch');
      }
    }),
      p.icon && h(Icon, { name: p.icon }),
      p.children),
    h('span', { id: auto, className: 'gds-sr' }, t('hold.help')));
}
