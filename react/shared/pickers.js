// State of a picker with a popover. onShow and onShut run when it opens and closes (to set up and reset what the popover keeps).
function pickerState(p, ref, onShow, onShut) {
  var frozen = !!(p.locked || p.disabled);
  var os = useState(!!p.defaultOpen && !frozen), raw = os[0], setOpen = os[1];
  var wrap = useRef(null), btn = useRef(null), user = useRef(false), setRef = inputRef(ref, btn);
  var open = raw && !frozen;
  function shut() { setOpen(false); if (onShut) onShut(); }
  useDismiss(wrap, open, shut);
  useEffect(function () { if (frozen && raw) shut(); }, [frozen]);
  var st = {
    open: open, frozen: frozen, wrap: wrap, btn: btn, setRef: setRef, user: user, shut: shut,
    show: function () { if (frozen) return; user.current = true; if (onShow) onShow(); setOpen(true); },
    close: function () { shut(); if (btn.current) btn.current.focus(); }
  };
  st.toggle = function () { if (open) shut(); else st.show(); };
  return st;
}

// Native attributes of a button that stands in for an input (the trigger of a picker, the browse button of a file field).
function pickerAttrs(p, id) {
  return Object.assign(inputAttrs(p, id, {}), {
    required: undefined, 'aria-required': p.required || undefined, name: undefined, placeholder: undefined, autoComplete: undefined, readOnly: undefined, maxLength: undefined, minLength: undefined
  });
}

// The button that opens the popover. clear, when given, runs on Delete and Backspace.
function pickerTrigger(p, id, st, body, icon, clear) {
  return h('button', Object.assign(pickerAttrs(p, id), {
    ref: st.setRef, type: 'button', className: 'gds-input gds-trigger',
    role: 'combobox', 'aria-haspopup': 'dialog', 'aria-expanded': st.open, 'aria-controls': st.open ? id + '-pop' : undefined,
    onClick: inputChain(p, 'onClick', st.toggle),
    onKeyDown: function (e) {
      inputCall(p, 'onKeyDown', e);
      if (e.defaultPrevented || st.frozen) return;
      if (e.key === 'ArrowDown' && !st.open) { e.preventDefault(); st.show(); }
      else if (clear && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); clear(); }
    }
  }), body, h(Icon, { name: icon }));
}

// Trigger and popover in one box, with prefix, suffix, a clear button and the hidden inputs around it.
// The affix is always there so the trigger is not remounted when the clear button comes and goes.
function pickerShell(p, id, st, trigger, pop, trail, hidden) {
  var box = h('div', {
    className: 'gds-pop-wrap', ref: st.wrap,
    onKeyDown: function (e) { if (e.key === 'Escape' && st.open) { e.preventDefault(); e.stopPropagation(); st.close(); } }
  }, trigger, pop);
  var affix = h('div', { className: 'gds-affix' }, p.prefix ? inputAddon(p.prefix) : null, box, p.suffix ? inputAddon(p.suffix) : null, trail);
  return inputWrap(p, id, h(React.Fragment, null, affix, hidden));
}

// Accessible name of a popover: aria-label, else the field label by id (a ReactNode label cannot go in aria-label), else the fallback text.
function pickerName(p, id, fallback) {
  if (p['aria-label']) return { 'aria-label': p['aria-label'] };
  return p.label ? { 'aria-labelledby': id + '-label' } : { 'aria-label': fallback };
}

function pickerClear(label, on) {
  return h(IconButton, { icon: 'close', 'aria-label': label, onClick: on });
}
