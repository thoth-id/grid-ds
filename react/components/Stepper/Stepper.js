// @exports Stepper
function Stepper(p) {
  var t = useT();
  var steps = p.steps || [], cur = p.current || 0;
  var vertical = p.orientation === 'vertical';
  return h('ol', { className: cx('gds-stepper', vertical && 'gds-stepper--v', p.className), 'aria-label': p.label },
    steps.map(function (s, i) {
      var state = s.error ? 'error' : i < cur ? 'complete' : i === cur ? 'current' : 'upcoming';
      var clickable = !!p.onStepClick && i < cur;
      var icon = state === 'complete' ? h(Icon, { name: 'check' }) : state === 'error' ? h(Icon, { name: 'danger' }) : i + 1;
      var body = [
        h('span', { key: 'i', className: 'gds-step-mark gds-tnum' }, icon),
        h('span', { key: 't', className: 'gds-step-text' },
          h('span', { className: 'gds-step-label' }, s.label),
          s.description && h('span', { className: 'gds-step-desc' }, s.description),
          (state === 'complete' || state === 'error') && h('span', { className: 'gds-sr' }, t(state === 'error' ? 'stepper.error' : 'stepper.complete')))
      ];
      return h('li', { key: i, className: cx('gds-step', 'is-' + state, state === 'error' && i === cur && 'is-current'), 'aria-current': i === cur ? 'step' : undefined },
        clickable
          ? h('button', { type: 'button', className: 'gds-step-in', onClick: function () { p.onStepClick(i); } }, body)
          : h('div', { className: 'gds-step-in' }, body));
    }));
}
