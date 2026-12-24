import { apiPart } from '../../src/page'
import OneSlideAtATime from '../../../examples/carousel/one_slide_at_a_time'
import oneSlideAtATimeRust from '../../../examples/carousel/one_slide_at_a_time.rs?raw'
import oneSlideAtATimeTsx from '../../../examples/carousel/one_slide_at_a_time.tsx?raw'
import Plans from '../../../examples/carousel/plans'
import plansRust from '../../../examples/carousel/plans.rs?raw'
import plansTsx from '../../../examples/carousel/plans.tsx?raw'
import Testimonials from '../../../examples/carousel/testimonials'
import testimonialsRust from '../../../examples/carousel/testimonials.rs?raw'
import testimonialsTsx from '../../../examples/carousel/testimonials.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { CarouselProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<CarouselProps>('Carousel', [
      { name: 'children', text: 'One element per slide.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'label', text: 'Name of the carousel for screen readers.', types: ['string'] },
      { def: "'80%'", name: 'slideWidth', text: 'Width of a slide, any CSS length.', types: ['string'] }
    ])
  ],
  donts: ['Move it on its own.', 'Hide content people need.'],
  dos: ['Use it on Site pages for testimonials, plans and screenshots.', 'Name it with a label.'],
  examples: [
    {
      title: 'Plans',
      code: { rust: plansRust, tsx: plansTsx },
      component: Plans,
      text: 'Narrow slides show that there are more.'
    },
    {
      title: 'Testimonials',
      code: { rust: testimonialsRust, tsx: testimonialsTsx },
      component: Testimonials,
      text: 'At the default width, 80%, the next slide peeks in.'
    },
    {
      title: 'One slide at a time',
      code: { rust: oneSlideAtATimeRust, tsx: oneSlideAtATimeTsx },
      component: OneSlideAtATime,
      text: 'A slide width of 100% shows one slide alone.'
    }
  ],
  instead: [
    { name: 'Group', text: 'Cards that must all be seen, with layout="grid".' },
    { name: 'Tabs', text: 'Views the user picks by name.' },
    { name: 'List', text: 'Many items of the same kind.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the track, then to the previous and next buttons.' },
    { keys: ['Left'], text: 'Goes one slide back, from the track or a button.' },
    { keys: ['Right'], text: 'Goes one slide forward, from the track or a button.' },
    { keys: ['Enter', 'Space'], text: 'On a button, moves one slide.' }
  ],
  playground,
  summary: 'Row of slides that scrolls sideways one slide at a time, with joined previous and next buttons.'
}

export default page
