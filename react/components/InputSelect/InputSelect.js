// @exports InputSelect
var InputSelectNative = React.forwardRef(function InputSelectNative(p, ref) {
  var id = inputId(p);
  var vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  var el = h('select', Object.assign(inputAttrs(p, id), {
    ref: ref, className: 'gds-input gds-native-select', value: value == null ? '' : value, placeholder: undefined,
    onChange: inputChain(p, 'onChange', function (e) {
      if (p.locked) return;
      var v = e.target.value === '' ? null : e.target.value;
      setValue(v);
      if (p.onValueChange) p.onValueChange(v);
    }),
    onMouseDown: inputChain(p, 'onMouseDown', function (e) { if (p.locked) { e.preventDefault(); e.currentTarget.focus(); } }),
    onKeyDown: function (e) {
      inputCall(p, 'onKeyDown', e);
      if (p.locked) inputLockKeys(e, true);
    }
  }),
    (p.placeholder || value == null) && h('option', { value: '', disabled: !!p.placeholder }, p.placeholder),
    (p.options || []).map(function (o) { return h('option', { key: o.value, value: o.value, disabled: o.disabled }, o.label); }));
  return inputWrap(p, id, inputBox(p, h('div', { className: 'gds-native' }, el, h(Icon, { name: 'caret', className: 'gds-native-icon' }))));
});

var InputSelectList = React.forwardRef(function InputSelectList(p, ref) {
  var t = useT();
  var id = inputId(p);
  var opts = p.options || [];
  var vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var as = useState(0), active = as[0], setActive = as[1];
  var wrap = useRef(null), btn = useRef(null), list = useRef(null), userOpen = useRef(false);
  var setRef = inputRef(ref, btn);
  var frozen = p.locked || p.disabled, show = open && !frozen;
  useDismiss(wrap, show, function () { setOpen(false); });
  useEffect(function () { if (frozen && open) setOpen(false); }, [frozen]);
  var selected = opts.find(function (o) { return o.value === value; });

  useEffect(function () { if (show && userOpen.current && list.current) list.current.focus({ preventScroll: true }); }, [show]);
  useEffect(function () {
    var l = list.current; if (!show || !l) return;
    var el = l.children[active]; if (!el) return;
    if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
  }, [active, show]);

  function openList() {
    var i = opts.findIndex(function (o) { return o.value === value; });
    setActive(i < 0 ? 0 : i);
    userOpen.current = true;
    setOpen(true);
  }
  function close() { setOpen(false); if (btn.current) btn.current.focus(); }
  function choose(o) {
    if (!o || o.disabled) return;
    if (o.value !== value) {
      setValue(o.value);
      if (p.onValueChange) p.onValueChange(o.value);
    }
    close();
  }
  function move(dir) {
    var i = active;
    for (var k = 0; k < opts.length; k++) { i = (i + dir + opts.length) % opts.length; if (!opts[i].disabled) break; }
    setActive(i);
  }
  function edge(dir) {
    var i = dir > 0 ? 0 : opts.length - 1;
    while (i >= 0 && i < opts.length && opts[i].disabled) i += dir;
    return i >= 0 && i < opts.length ? i : active;
  }
  function onTrigKey(e) {
    inputCall(p, 'onKeyDown', e);
    if (!frozen && ['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) >= 0) { e.preventDefault(); openList(); }
  }
  function onListKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(edge(1)); }
    else if (e.key === 'End') { e.preventDefault(); setActive(edge(-1)); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(opts[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Tab') setOpen(false);
  }

  var trigger = h('button', Object.assign(inputAttrs(p, id, { type: 'button' }), {
    ref: setRef, name: undefined, placeholder: undefined, autoComplete: undefined, required: undefined, readOnly: undefined,
    className: 'gds-input gds-trigger', role: 'combobox', 'aria-required': p.required || undefined,
    'aria-haspopup': 'listbox', 'aria-expanded': show, 'aria-controls': show ? id + '-l' : undefined,
    onClick: inputChain(p, 'onClick', function () { if (frozen) return; if (open) setOpen(false); else openList(); }),
    onKeyDown: onTrigKey
  }),
    h('span', { className: selected ? 'gds-value' : 'gds-placeholder' }, selected ? selected.label : (p.placeholder || t('select.placeholder'))),
    h(Icon, { name: 'caret' }));

  return inputWrap(p, id, h('div', { className: 'gds-pop-wrap', ref: wrap },
    inputBox(p, trigger),
    show && h('ul', {
      className: 'gds-pop gds-list', id: id + '-l', role: 'listbox', ref: list, tabIndex: -1,
      'aria-labelledby': id, 'aria-activedescendant': id + '-o' + active,
      onKeyDown: onListKey
    }, opts.map(function (o, i) {
      return h('li', {
        key: o.value, id: id + '-o' + i, role: 'option',
        'aria-selected': o.value === value,
        'aria-disabled': o.disabled || undefined,
        className: cx('gds-option', i === active && 'is-active'),
        onPointerMove: function () { if (!o.disabled) setActive(i); },
        onClick: function () { choose(o); }
      }, h('span', null, o.label), o.value === value && h(Icon, { name: 'check' }));
    })),
    inputHidden(p.name, value, p.disabled)));
});

var InputSelect = inputField(function InputSelect(p, ref) {
  return h(p.native ? InputSelectNative : InputSelectList, Object.assign({}, p, { ref: ref }));
}, { empty: null, pick: true });
Input.Select = InputSelect;
