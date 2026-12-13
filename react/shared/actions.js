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
