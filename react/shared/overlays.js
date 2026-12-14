var OVERLAY_FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled):not([type=hidden]), select:not(:disabled), textarea:not(:disabled), summary, iframe, [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex^="-"])';
var overlayInertState = new WeakMap();

function overlayChain(trigger, run) {
  return function (e) {
    if (trigger.props.onClick) trigger.props.onClick(e);
    if (!e || !e.defaultPrevented) run();
  };
}

function overlayFocusables(panel) {
  return Array.prototype.filter.call(panel.querySelectorAll(OVERLAY_FOCUSABLE), function (el) {
    return !el.closest('[inert], [hidden]') && el.getClientRects().length > 0;
  });
}

function overlayTrap(e, panel) {
  var f = overlayFocusables(panel), a = document.activeElement;
  if (!f.length) { e.preventDefault(); panel.focus(); return; }
  var first = f[0], last = f[f.length - 1];
  if (e.shiftKey && (a === first || a === panel)) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
}

function overlayInert(root) {
  var held = [];
  // The toaster stays live, so a sibling that holds it is covered child by child.
  function cover(el) {
    if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.classList.contains('gds-toaster')) return;
    if (el.querySelector('.gds-toaster')) { Array.prototype.forEach.call(el.children, cover); return; }
    var s = overlayInertState.get(el);
    if (s) s.n++;
    else { overlayInertState.set(el, { n: 1, was: el.inert }); el.inert = true; }
    held.push(el);
  }
  for (var node = root; node && node !== document.body; node = node.parentNode) {
    var kids = node.parentNode ? node.parentNode.children : [];
    for (var i = 0; i < kids.length; i++) if (kids[i] !== node) cover(kids[i]);
  }
  return function () {
    held.forEach(function (el) {
      var s = overlayInertState.get(el);
      if (!s || --s.n) return;
      overlayInertState.delete(el);
      el.inert = s.was;
    });
  };
}
