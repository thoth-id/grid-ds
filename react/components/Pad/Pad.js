// @exports Pad, PadGrid
function Pad(p) {
  var t = useT(), auto = useId();
  var hasState = p.active !== undefined;
  var rest = omit(p, ['label', 'shortcut', 'meta', 'icon', 'active', 'progress', 'selected', 'onTrigger', 'onSelect', 'className', 'disabled']);
  function onClick(e) {
    if (p.disabled) return;
    if (e.shiftKey && p.onSelect) p.onSelect();
    else if (p.onTrigger) p.onTrigger();
  }
  return h('div', { className: cx('gds-pad-cell', p.className) },
    h('button', Object.assign({ type: 'button' }, rest, {
      className: cx('gds-pad', p.selected && 'is-selected', p.active && 'is-active'),
      disabled: p.disabled,
      'aria-pressed': hasState ? !!p.active : undefined,
      'aria-current': p.selected ? 'true' : undefined,
      'aria-keyshortcuts': p.shortcut || undefined,
      'aria-describedby': p.onSelect ? auto : undefined,
      onClick: onClick,
      onKeyDown: function (e) {
        if (e.key === 'Enter' && e.shiftKey && p.onSelect) { e.preventDefault(); p.onSelect(); }
      },
      onContextMenu: function (e) {
        if (!p.onSelect) return;
        e.preventDefault();
        if (!p.disabled) p.onSelect();
      }
    }),
      h('span', { className: 'gds-pad-top' },
        p.icon ? h(Icon, { name: p.icon }) : h('span'),
        p.shortcut && h('kbd', { className: 'gds-kbd' }, p.shortcut)),
      h('span', { className: 'gds-pad-text' },
        h('span', { className: 'gds-pad-label' }, p.label),
        p.meta && h('span', { className: 'gds-pad-meta' }, p.meta))),
    p.onSelect && h('span', { id: auto, className: 'gds-sr' }, t('pad.help')),
    p.active && h(Progress, { className: 'gds-pad-bar', value: p.progress == null ? 0 : Math.max(0, Math.min(100, p.progress)), label: t('pad.progress', { name: p.label }) }));
}

function PadGrid(p) {
  var ref = useRef(null);
  var SEL = '.gds-pad';
  useEffect(function () { controlsRove(ref.current, SEL, document.activeElement); });
  return h('div', {
    ref: ref, role: 'group', 'aria-label': p.label, className: cx('gds-padgrid', p.className),
    style: { '--gds-min': (p.minWidth || 190) + 'px' },
    onFocus: function (e) { if (e.target.matches && e.target.matches(SEL)) controlsRove(ref.current, SEL, e.target); },
    onKeyDown: function (e) { if (e.target.matches && e.target.matches(SEL)) controlsMove(ref.current, SEL, e, true); }
  }, p.children);
}
