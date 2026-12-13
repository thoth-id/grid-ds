// @exports Combobox
function Combobox(p) {
  var t = useT();
  var auto = useId(), id = p.id || auto;
  var opts = p.options || [];
  var vs = useControlled(p.value, p.defaultValue), value = vs[0], setValue = vs[1];
  var selected = opts.find(function (o) { return o.value === value; });
  var qs = useState(p.defaultQuery != null ? p.defaultQuery : (selected ? selected.label : '')), query = qs[0], setQuery = qs[1];
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var as = useState(0), active = as[0], setActive = as[1];
  var wrap = useRef(null), list = useRef(null);
  useDismiss(wrap, open, function () { setOpen(false); });
  var q = norm(query.trim());
  var shown = !q || (selected && query === selected.label) ? opts : opts.filter(function (o) { return norm(o.label).indexOf(q) >= 0; });

  useEffect(function () {
    var l = list.current; if (!open || !l) return;
    var el = l.children[active]; if (!el) return;
    if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
  }, [active, open]);

  function choose(o) {
    if (!o || o.disabled) return;
    setValue(o.value);
    setQuery(o.label);
    if (p.onChange) p.onChange(o.value);
    setOpen(false);
  }
  function onKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) { setOpen(true); setActive(0); } else setActive(Math.min(active + 1, shown.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
    else if (e.key === 'Enter') { if (open && shown[active]) { e.preventDefault(); choose(shown[active]); } }
    else if (e.key === 'Escape') { if (open) { e.preventDefault(); setOpen(false); } else setQuery(''); }
  }
  function mark(o) {
    var i = q ? norm(o.label).indexOf(q) : -1;
    if (i < 0) return o.label;
    return [o.label.slice(0, i), h('mark', { key: 'm', className: 'gds-match' }, o.label.slice(i, i + q.length)), o.label.slice(i + q.length)];
  }

  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    h('div', { className: 'gds-pop-wrap', ref: wrap },
      h('div', { className: 'gds-combo' },
        h(Icon, { name: 'search', className: 'gds-combo-icon' }),
        h('input', {
          id: id, className: 'gds-input gds-combo-input', role: 'combobox', autoComplete: 'off',
          'aria-autocomplete': 'list', 'aria-expanded': open, 'aria-controls': id + '-l',
          'aria-activedescendant': open && shown[active] ? id + '-o' + active : undefined,
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
          placeholder: p.placeholder, value: query, disabled: p.disabled,
          onChange: function (e) { setQuery(e.target.value); setOpen(true); setActive(0); },
          onClick: function () { setOpen(true); },
          onKeyDown: onKey
        })),
      open && h('ul', { id: id + '-l', role: shown.length ? 'listbox' : 'presentation', ref: list, className: 'gds-pop gds-list' },
        shown.length ? shown.map(function (o, i) {
          return h('li', {
            key: o.value, id: id + '-o' + i, role: 'option',
            'aria-selected': o.value === value, 'aria-disabled': o.disabled || undefined,
            className: cx('gds-option', i === active && 'is-active'),
            onPointerMove: function () { if (!o.disabled) setActive(i); },
            onPointerDown: function (e) { e.preventDefault(); },
            onClick: function () { choose(o); }
          }, h('span', null, mark(o)), o.value === value && h(Icon, { name: 'check' }));
        }) : h('li', { className: 'gds-option gds-empty', role: 'presentation' }, p.emptyText || t('combobox.empty')))));
}
