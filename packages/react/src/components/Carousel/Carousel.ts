import { cx } from '../../../../core/src/utils'
import { IconButton } from '../IconButton/IconButton'
import { useT } from '../../shared/i18n'
import { React, h, useRef } from '../../shared/react'
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface CarouselProps {
  children?: ReactNode
  className?: string
  label?: string
  slideWidth?: string
}

function Carousel(props: CarouselProps): ReactElement {
  const {
    children,
    className,
    label,
    slideWidth
  } = props
  const t = useT()
  const trackRef = useRef<HTMLDivElement>(null)
  const slides = React.Children.toArray(children)
  const trackStyle: CSSProperties & { '--gds-slide': string } = {
    '--gds-slide': slideWidth || '80%'
  }

  function step(direction: number): void {
    const track = trackRef.current

    if (!track || !(track.firstChild instanceof Element)) {
      return
    }

    const isReducedMotion = window
      .matchMedia('(prefers-reduced-motion: reduce)').matches
    const slideSize = track.firstChild.getBoundingClientRect().width

    track.scrollBy({
      behavior: isReducedMotion ? 'auto' : 'smooth',
      left: direction * slideSize
    })
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault()
        step(1)
        break

      case 'ArrowLeft':
        event.preventDefault()
        step(-1)
        break
    }
  }

  function onPrevious(): void {
    step(-1)
  }

  function onNext(): void {
    step(1)
  }

  return h('section', {
    'aria-label': label,
    'aria-roledescription': 'carousel',
    className: cx('gds-carousel', className),
    onKeyDown
  },
    h('div', {
      ref: trackRef,
      className: 'gds-carousel-track',
      style: trackStyle,
      tabIndex: 0
    },
      slides.map((slide, index) => h('div', {
        key: index,
        'aria-label': t('carousel.slide', {
          i: index + 1,
          n: slides.length
        }),
        'aria-roledescription': 'slide',
        className: 'gds-carousel-slide',
        role: 'group'
      },
        slide
      ))
    ),
    h('div', { className: 'gds-carousel-nav gds-group' },
      h(IconButton, {
        'aria-label': t('carousel.previous'),
        icon: 'left',
        onClick: onPrevious
      }),
      h(IconButton, {
        'aria-label': t('carousel.next'),
        icon: 'right',
        onClick: onNext
      })
    )
  )
}

export { Carousel }
