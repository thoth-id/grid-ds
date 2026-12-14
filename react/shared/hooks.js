var useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : React.useLayoutEffect;

function useDismiss(ref, open, close) {
  useEffect(function () {
    if (!open) return;
    function onDown(e) { if (ref.current && !ref.current.contains(e.target)) close(); }
    document.addEventListener('pointerdown', onDown);
    return function () { document.removeEventListener('pointerdown', onDown); };
  }, [open]);
}

function useControlled(value, initial) {
  var st = useState(initial);
  var ctl = value !== undefined;
  return [ctl ? value : st[0], function (v) { if (!ctl) st[1](v); }];
}

function useRoving(items, value, pick) {
  return function (e) {
    var en = items.filter(function (t) { return !t.disabled; });
    var i = en.findIndex(function (t) { return t.value === value; }), n = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = en[(i + 1) % en.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = en[(i - 1 + en.length) % en.length];
    else if (e.key === 'Home') n = en[0];
    else if (e.key === 'End') n = en[en.length - 1];
    if (!n) return;
    e.preventDefault();
    pick(n.value);
    var b = e.currentTarget.querySelector('[data-v="' + n.value + '"]');
    if (b) b.focus();
  };
}
