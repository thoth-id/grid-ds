# AppBar

Group: Mobile

Import: `import { AppBar } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface AppBarProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  actions?: AppBarAction[];
  large?: boolean;
  scrollRef?: React.RefObject<HTMLElement>;
  className?: string;
}
```

Top app bar for the App variant: an optional back button, a title that truncates, up to two trailing actions, safe-area top padding and a 1px bottom line. It is `position: sticky`, so place it at the top of the scrolling area.

- `title`: the screen name. It is the page `h1`.
- `onBack`: shows the back button (label `backLabel`, default "Back", key `mobile.back`).
- `actions`: up to two `{icon, label, onClick}`. `label` is required, since the buttons are icon only.
- `large`: shows a large title under the bar. The bar title stays hidden until the large one has scrolled out of view, then fades in and the line appears. The bar never changes height, so collapsing cannot shift the scroll position.
- `scrollRef`: ref of the scroll container. Without it the bar listens to `window`.

Do: keep titles short; put the most used action closest to the edge.
Don't: add a third action; move it to a `BottomSheet` or `ActionSheet`.
