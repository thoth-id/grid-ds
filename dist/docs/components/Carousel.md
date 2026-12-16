# Carousel

Group: Layout

Import: `import { Carousel } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface CarouselProps {
  children?: ReactNode;
  className?: string;
  label?: string;
  slideWidth?: string;
}
```

Row of slides that scrolls sideways and snaps, with joined previous and next buttons.

- `children`: one element per slide. `slideWidth` (CSS length, default `80%`), `label`.
- Swipe, scroll, arrow keys or the buttons move it; smooth scrolling turns off under reduced motion.

Do: use on Site pages for testimonials, plans, screenshots.
Don't: auto-play, or hide content people need.
