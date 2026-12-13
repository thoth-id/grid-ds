// @exports TilePicker
function TilePicker(p) {
  var multi = p.type === 'checkbox', items = p.items || [], ref = useRef(null);
  var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : undefined)), value = vs[0], setValue = vs[1];
  var sm = p.size === 'sm';
  function isOn(v) { return multi ? (value || []).indexOf(v) >= 0 : value === v; }
  function pick(v) {
    var nv = multi ? (isOn(v) ? value.filter(function (x) { return x !== v; }) : (value || []).concat(v)) : v;
    if (!multi && nv === value) return;
    setValue(nv);
    if (p.onChange) p.onChange(nv);
  }
  var SEL = '.gds-tile';
  useEffect(function () { controlsRove(ref.current, SEL, document.activeElement); });
  var style = {};
  if (p.columns) style['--gds-cols'] = p.columns;
  else style['--gds-min'] = (p.minWidth || (sm ? 52 : 160)) + 'px';
  if (!sm) style['--gds-aspect'] = p.aspect || '16/10';
  return h('div', {
    ref: ref, role: multi ? 'group' : 'radiogroup', 'aria-label': p.label,
    className: cx('gds-tiles', sm && 'gds-tiles--sm', p.columns && 'has-cols', p.className), style: style,
    onFocus: function (e) { if (e.target.matches && e.target.matches(SEL)) controlsRove(ref.current, SEL, e.target); },
    onKeyDown: function (e) {
      if (!e.target.matches || !e.target.matches(SEL)) return;
      var n = controlsMove(ref.current, SEL, e, true);
      if (n && !multi) pick(n.getAttribute('data-v'));
    }
  }, items.map(function (it) {
    var on = isOn(it.value);
    return h('button', {
      key: it.value, type: 'button', role: multi ? 'checkbox' : 'radio', 'aria-checked': on, 'data-v': it.value,
      disabled: it.disabled, tabIndex: -1, className: cx('gds-tile', on && 'is-on'),
      'aria-label': sm ? it.label : undefined, title: sm ? it.label : undefined,
      onClick: function () { pick(it.value); }
    },
      h('span', { className: 'gds-tile-pic' },
        it.preview ? it.preview
          : it.image ? h('img', { src: it.image, alt: '', draggable: false })
          : it.icon ? h(Icon, { name: it.icon, size: sm ? 20 : 32 }) : null,
        !sm && on && h('span', { className: 'gds-tile-mark', 'aria-hidden': true }, h(Icon, { name: 'check', size: 14 }))),
      !sm && h('span', { className: 'gds-tile-text' },
        h('span', { className: 'gds-tile-title' }, it.label),
        it.description && h('span', { className: 'gds-tile-desc' }, it.description)));
  }));
}
