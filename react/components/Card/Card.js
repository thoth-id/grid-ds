// @exports Card
function Card(p) {
  return h('section', { className: cx('gds-card', p.className) },
    (p.title || p.actions) && h('header', { className: 'gds-card-head' },
      h('div', null,
        p.title && h('h' + (p.headingLevel || 3), { className: 'gds-card-title' }, p.title),
        p.description && h('p', { className: 'gds-card-desc' }, p.description)),
      p.actions),
    h('div', { className: 'gds-card-body' }, p.children),
    p.footer && h('footer', { className: 'gds-card-foot' }, p.footer));
}
