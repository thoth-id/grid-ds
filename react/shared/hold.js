var HOLD_MS = 300, HOLD_SLOP = 8, activeHold = null;

function holdBlock(ev) { if (activeHold && activeHold.armed && ev.cancelable) ev.preventDefault(); }

// A touchmove listener must exist before the touch starts, or the browser sends the moves as non-cancelable.
function useHoldGuard(ref) {
  useEffect(function () {
    var el = ref.current;
    el.addEventListener('touchmove', holdBlock, { passive: false });
    return function () { el.removeEventListener('touchmove', holdBlock); };
  }, []);
}

function dragHold(e, card, immediate) {
  var hold = { armed: immediate || e.pointerType !== 'touch', t: 0 }, el = e.target, x = e.clientX, y = e.clientY;
  activeHold = hold;
  hold.slipped = function (ev) {
    var dx = ev.clientX - x, dy = ev.clientY - y;
    return !hold.armed && Math.sqrt(dx * dx + dy * dy) > HOLD_SLOP;
  };
  hold.end = function () {
    clearTimeout(hold.t);
    card.classList.remove('is-armed');
    el.removeEventListener('touchmove', holdBlock);
    if (activeHold === hold) activeHold = null;
  };
  if (!hold.armed) hold.t = setTimeout(function () {
    hold.armed = true;
    card.classList.add('is-armed');
    el.addEventListener('touchmove', holdBlock, { passive: false });
  }, HOLD_MS);
  return hold;
}
