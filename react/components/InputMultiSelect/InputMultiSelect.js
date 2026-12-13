// @exports InputMultiSelect
var InputMultiSelect = inputField(function InputMultiSelect(p, ref) {
  var t = useT();
  var id = inputId(p);
  var opts = p.options || [];
  var vs = useControlled(p.value, p.defaultValue || []), value = vs[0], setValue = vs[1];
  var qs = useState(''), query = qs[0], setQuery = qs[1];
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var as = useState(0), active = as[0], setActive = as[1];
  var ms = useState(''), msg = ms[0], setMsg = ms[1];
  var wrap = useRef(null), list = useRef(null), input = useRef(null), setRef = inputRef(ref, input);
  var frozen = p.locked || p.disabled;
  useDismiss(wrap, open, function () { setOpen(false); });

  function labelOf(v) {
    var o = opts.find(function (x) { return x.value === v; });
    return o ? o.label : v;
  }
  var raw = query.trim(), q = norm(raw);
  var full = p.max != null && value.length >= p.max;
  var items = opts.filter(function (o) {
    return value.indexOf(o.value) < 0 && (!q || norm(o.label).indexOf(q) >= 0);
  });
  if (p.creatable && raw) {
    var exists = opts.some(function (o) { return norm(o.label) === q || norm(o.value) === q; })
      || value.some(function (v) { return norm(labelOf(v)) === q; });
    if (!exists) items = items.concat([{ value: raw, label: raw, create: true }]);
  }
  var act = Math.min(active, items.length - 1);
  var show = open && !full && !frozen;

  useEffect(function () {
    var l = list.current; if (!show || !l) return;
    var el = l.children[act]; if (!el) return;
    if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
  }, [act, show]);

  function change(next) { setValue(next); if (p.onValueChange) p.onValueChange(next); }
  function add(it) {
    if (!it || it.disabled || full || frozen) return;
    change(value.concat([it.value]));
    setMsg(t('multiSelect.added', { name: it.label }));
    setQuery('');
    setActive(0);
  }
  function remove(v) {
    if (frozen) return;
    change(value.filter(function (x) { return x !== v; }));
    setMsg(t('multiSelect.removed', { name: labelOf(v) }));
    if (input.current) input.current.focus();
  }
  function onKey(e) {
    inputCall(p, 'onKeyDown', e);
    if (frozen) return;
    var k = e.key;
    if (k === 'ArrowDown') { e.preventDefault(); if (!show) { setOpen(true); setActive(0); } else setActive(Math.min(act + 1, items.length - 1)); }
    else if (k === 'ArrowUp') { e.preventDefault(); setActive(Math.max(act - 1, 0)); }
    else if (k === 'Enter') {
      if (show && items[act]) { e.preventDefault(); add(items[act]); }
      else if (raw) e.preventDefault();
    }
    else if (k === ',' && p.creatable && raw) {
      e.preventDefault();
      add(items.filter(function (i) { return i.create; })[0]);
    }
    else if (k === 'Backspace' && !query && value.length) remove(value[value.length - 1]);
    else if (k === 'Escape') { if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); } else if (query) setQuery(''); }
  }
  function mark(o) {
    var i = q ? norm(o.label).indexOf(q) : -1;
    if (i < 0) return o.label;
    return [o.label.slice(0, i), h('mark', { key: 'm', className: 'gds-match' }, o.label.slice(i, i + q.length)), o.label.slice(i + q.length)];
  }

  return inputWrap(p, id, h('div', {
    className: 'gds-pop-wrap', ref: wrap,
    onBlur: function (e) { if (!wrap.current.contains(e.relatedTarget)) setOpen(false); }
  },
    h('div', {
      className: cx('gds-ms', p.error && 'is-invalid', p.disabled && 'is-disabled'),
      onClick: function (e) { if (frozen) return; if (!e.target.closest('button') && input.current) { input.current.focus(); setOpen(true); } }
    },
      value.map(function (v) {
        var label = labelOf(v);
        return h('span', { key: v, className: 'gds-tag' },
          h('span', { className: 'gds-tag-label', title: label }, label),
          !p.locked && h('button', { type: 'button', className: 'gds-tag-x', disabled: p.disabled, 'aria-label': t('multiSelect.remove', { name: label }), onClick: function () { remove(v); } }, h(Icon, { name: 'close', size: 12 })));
      }),
      h('input', Object.assign(inputAttrs(p, id, { type: 'text', autoComplete: 'off' }), {
        ref: setRef, name: undefined, required: undefined, className: 'gds-ms-input', role: 'combobox', 'aria-required': p.required || undefined,
        'aria-autocomplete': 'list', 'aria-expanded': show, 'aria-controls': id + '-l',
        'aria-activedescendant': show && items[act] ? id + '-o' + act : undefined,
        placeholder: value.length ? undefined : p.placeholder, value: query,
        onChange: inputChain(p, 'onChange', function (e) { if (frozen) return; setQuery(e.target.value); setOpen(true); setActive(0); }),
        onKeyDown: onKey
      }))),
    show && h('ul', { id: id + '-l', role: 'listbox', 'aria-multiselectable': true, 'aria-label': p['aria-label'], 'aria-labelledby': !p['aria-label'] && p.label ? id + '-label' : undefined, ref: list, className: 'gds-pop gds-list' },
      items.length ? items.map(function (o, i) {
        return h('li', {
          key: (o.create ? 'new:' : '') + o.value, id: id + '-o' + i, role: 'option', 'aria-selected': false, 'aria-disabled': o.disabled || undefined,
          className: cx('gds-option', i === act && 'is-active'),
          onPointerMove: function () { if (!o.disabled) setActive(i); },
          onPointerDown: function (e) { e.preventDefault(); },
          onClick: function () { add(o); }
        }, o.create ? h('span', null, t('multiSelect.create', { name: o.label })) : h('span', null, mark(o)), o.create && h(Icon, { name: 'plus' }));
      }) : h('li', { className: 'gds-option gds-empty', role: 'presentation' }, p.emptyText || t('multiSelect.empty'))),
    h('div', { className: 'gds-sr', 'aria-live': 'polite' }, msg),
    inputHidden(p.name, value, p.disabled)));
}, { empty: [], pick: true });
Input.MultiSelect = InputMultiSelect;
