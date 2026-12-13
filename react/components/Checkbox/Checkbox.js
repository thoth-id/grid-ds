// @exports Checkbox
function Checkbox(p) {
  var auto = useId(), id = p.id || auto;
  var ref = useRef(null);
  useEffect(function () { if (ref.current) ref.current.indeterminate = !!p.indeterminate; }, [p.indeterminate]);
  var rest = omit(p, ['label', 'indeterminate', 'className', 'id']);
  return h('label', { className: cx('gds-check', p.disabled && 'is-disabled', p.className), htmlFor: id },
    h('input', Object.assign({ type: 'checkbox' }, rest, { id: id, ref: ref, className: 'gds-check-input' })),
    h('span', { className: 'gds-check-box', 'aria-hidden': true },
      h(Icon, { name: 'check', className: 'gds-check-mark', size: 12 }),
      h('span', { className: 'gds-check-dash' })),
    p.label && h('span', { className: 'gds-check-label' }, p.label));
}
