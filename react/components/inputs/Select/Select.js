// @exports Select
function Select(p) {
  var t = useT();
  var auto = useId(), id = p.id || auto;
  var opts = p.options || [];
  var vs = useControlled(p.value, p.defaultValue), value = vs[0], setValue = vs[1];
  var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  var as = useState(0), active = as[0], setActive = as[1];
  var wrap = useRef(null), btn = useRef(null), list = useRef(null), userOpen = useRef(false);
  useDismiss(wrap, open, function () { setOpen(false); });
  var selected = opts.find(function (o) { return o.value === value; });

  useEffect(function () { if (open && userOpen.current && list.current) list.current.focus({ preventScroll: true }); }, [open]);
  useEffect(function () {
    var l = list.current; if (!open || !l) return;
    var el = l.children[active]; if (!el) return;
    if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
  }, [active, open]);

  function openList() {
    var i = opts.findIndex(function (o) { return o.value === value; });
    setActive(i < 0 ? 0 : i);
    userOpen.current = true;
    setOpen(true);
  }
  function close() { setOpen(false); if (btn.current) btn.current.focus(); }
  function choose(o) {
    if (!o || o.disabled) return;
    setValue(o.value);
    if (p.onChange) p.onChange(o.value);
    close();
  }
  function move(dir) {
    var i = active;
    for (var k = 0; k < opts.length; k++) { i = (i + dir + opts.length) % opts.length; if (!opts[i].disabled) break; }
    setActive(i);
  }
  function onTrigKey(e) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) >= 0) { e.preventDefault(); openList(); }
  }
  function onListKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(opts.length - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(opts[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') setOpen(false);
  }

  return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
    h('div', { className: 'gds-pop-wrap', ref: wrap },
      h('button', {
        type: 'button', id: id, ref: btn, disabled: p.disabled,
        className: 'gds-input gds-trigger',
        'aria-haspopup': 'listbox', 'aria-expanded': open,
        'aria-invalid': p.error ? true : undefined,
        'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
        onClick: function () { if (open) setOpen(false); else openList(); },
        onKeyDown: onTrigKey
      },
        h('span', { className: selected ? 'gds-value' : 'gds-placeholder' }, selected ? selected.label : (p.placeholder || t('select.placeholder'))),
        h(Icon, { name: 'caret' })),
      open && h('ul', {
        className: 'gds-pop gds-list', role: 'listbox', ref: list, tabIndex: -1,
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
      }))));
}
