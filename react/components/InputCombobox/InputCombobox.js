// @exports InputCombobox
var InputCombobox = inputField(function InputCombobox(p, ref) {
  var t = useT();
  var id = inputId(p);
  var opts = p.options || [];
  var vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  var selected = opts.find(function (o) { return o.value === value; });
  var qs = useState(p.defaultQuery != null ? p.defaultQuery : (selected ? selected.label : '')), query = qs[0], setQuery = qs[1];
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var as = useState(0), active = as[0], setActive = as[1];
  var wrap = useRef(null), list = useRef(null), prev = useRef(value);
  var frozen = p.locked || p.disabled, show = open && !frozen;
  useDismiss(wrap, show, function () { setOpen(false); });
  useEffect(function () { if (frozen && open) setOpen(false); }, [frozen]);
  var q = norm(query.trim());
  var shown = !q || (selected && query === selected.label) ? opts : opts.filter(function (o) { return norm(o.label).indexOf(q) >= 0; });

  useEffect(function () {
    if (prev.current === value) return;
    prev.current = value;
    setQuery(selected ? selected.label : '');
  }, [value]);
  useEffect(function () {
    if (selected && !query && value === prev.current) setQuery(selected.label);
  }, [selected ? selected.label : null]);
  useEffect(function () {
    var l = list.current; if (!show || !l) return;
    var el = l.children[active]; if (!el) return;
    if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
  }, [active, show]);

  function change(v) { setValue(v); if (p.onValueChange) p.onValueChange(v); }
  function choose(o) {
    if (!o || o.disabled) return;
    prev.current = o.value;
    if (o.value !== value) change(o.value);
    setQuery(o.label);
    setOpen(false);
  }
  function onKey(e) {
    inputCall(p, 'onKeyDown', e);
    if (p.locked || p.disabled) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) { setOpen(true); setActive(0); } else setActive(Math.min(active + 1, shown.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
    else if (e.key === 'Enter') { if (open && shown[active]) { e.preventDefault(); choose(shown[active]); } }
    else if (e.key === 'Escape') { if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); } else setQuery(''); }
  }
  function mark(o) {
    var i = q ? norm(o.label).indexOf(q) : -1;
    if (i < 0) return o.label;
    return [o.label.slice(0, i), h('mark', { key: 'm', className: 'gds-match' }, o.label.slice(i, i + q.length)), o.label.slice(i + q.length)];
  }

  var input = h('input', Object.assign(inputAttrs(p, id, { type: 'text', autoComplete: 'off' }), {
    ref: ref, name: undefined, className: 'gds-input gds-combo-input', role: 'combobox',
    'aria-autocomplete': 'list', 'aria-expanded': show, 'aria-controls': id + '-l',
    'aria-activedescendant': show && shown[active] ? id + '-o' + active : undefined,
    value: query,
    onChange: inputChain(p, 'onChange', function (e) {
      if (p.locked) return;
      setQuery(e.target.value);
      setOpen(true);
      setActive(0);
      if (!e.target.value && value != null) { prev.current = null; change(null); }
    }),
    onClick: inputChain(p, 'onClick', function () { if (!frozen) setOpen(true); }),
    onBlur: function (e) {
      setQuery(selected ? selected.label : '');
      if (!wrap.current || !wrap.current.contains(e.relatedTarget)) setOpen(false);
      inputCall(p, 'onBlur', e);
    },
    onKeyDown: onKey
  }));

  return inputWrap(p, id, h('div', { className: 'gds-pop-wrap', ref: wrap },
    inputBox(p, h('div', { className: 'gds-combo' }, h(Icon, { name: 'search', className: 'gds-combo-icon' }), input)),
    show && h('ul', { id: id + '-l', role: shown.length ? 'listbox' : 'presentation', ref: list, className: 'gds-pop gds-list' },
      shown.length ? shown.map(function (o, i) {
        return h('li', {
          key: o.value, id: id + '-o' + i, role: 'option',
          'aria-selected': o.value === value, 'aria-disabled': o.disabled || undefined,
          className: cx('gds-option', i === active && 'is-active'),
          onPointerMove: function () { if (!o.disabled) setActive(i); },
          onPointerDown: function (e) { e.preventDefault(); },
          onClick: function () { choose(o); }
        }, h('span', null, mark(o)), o.value === value && h(Icon, { name: 'check' }));
      }) : h('li', { className: 'gds-option gds-empty', role: 'presentation' }, p.emptyText || t('combobox.empty'))),
    inputHidden(p.name, value, p.disabled)));
}, { empty: null, pick: true });
Input.Combobox = InputCombobox;
