import { cx } from '../../../core/lib/utils';
import { IconButton } from '../IconButton/IconButton';
import { useT } from '../../shared/i18n';
import { React, h, useRef } from '../../shared/react';
import type { CSSProperties, KeyboardEvent, ReactElement, ReactNode } from 'react';

export interface CarouselProps { label?: string; slideWidth?: string; className?: string; children?: ReactNode }

function Carousel(p: CarouselProps): ReactElement {
  const t = useT();
  const track = useRef<HTMLDivElement>(null);
  const kids = React.Children.toArray(p.children);
  function step(dir: number) {
    const t = track.current;
    if (!t || !(t.firstChild instanceof Element)) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollBy({ left: dir * t.firstChild.getBoundingClientRect().width, behavior: smooth ? 'smooth' : 'auto' });
  }
  const trackStyle: CSSProperties & { '--gds-slide': string } = { '--gds-slide': p.slideWidth || '80%' };
  return h('section', {
    className: cx('gds-carousel', p.className), 'aria-roledescription': 'carousel', 'aria-label': p.label,
    onKeyDown: function (e: KeyboardEvent<HTMLElement>) {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    }
  },
    h('div', { className: 'gds-carousel-track', ref: track, tabIndex: 0, style: trackStyle },
      kids.map(function (k, i) {
        return h('div', { key: i, className: 'gds-carousel-slide', role: 'group', 'aria-roledescription': 'slide', 'aria-label': t('carousel.slide', { i: i + 1, n: kids.length }) }, k);
      })),
    h('div', { className: 'gds-carousel-nav gds-group' },
      h(IconButton, { icon: 'left', 'aria-label': t('carousel.previous'), onClick: function () { step(-1); } }),
      h(IconButton, { icon: 'right', 'aria-label': t('carousel.next'), onClick: function () { step(1); } })));
}

export { Carousel };
