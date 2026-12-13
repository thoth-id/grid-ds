// @exports Carousel
function Carousel(p) {
  var t = useT();
  var track = useRef(null);
  var kids = React.Children.toArray(p.children);
  function step(dir) {
    var t = track.current;
    if (!t || !t.firstChild) return;
    var smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollBy({ left: dir * t.firstChild.getBoundingClientRect().width, behavior: smooth ? 'smooth' : 'auto' });
  }
  return h('section', {
    className: cx('gds-carousel', p.className), 'aria-roledescription': 'carousel', 'aria-label': p.label,
    onKeyDown: function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    }
  },
    h('div', { className: 'gds-carousel-track', ref: track, tabIndex: 0, style: { '--gds-slide': p.slideWidth || '80%' } },
      kids.map(function (k, i) {
        return h('div', { key: i, className: 'gds-carousel-slide', role: 'group', 'aria-roledescription': 'slide', 'aria-label': t('carousel.slide', { i: i + 1, n: kids.length }) }, k);
      })),
    h('div', { className: 'gds-carousel-nav gds-group' },
      h(IconButton, { icon: 'left', 'aria-label': t('carousel.previous'), onClick: function () { step(-1); } }),
      h(IconButton, { icon: 'right', 'aria-label': t('carousel.next'), onClick: function () { step(1); } })));
}
