# Banner

Group: Feedback

Import: `import { Banner } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface BannerProps {
  /** `Banner.Title`, `Banner.Content` and `Banner.Actions`. The actions sit after the text, whatever their place. */
  children?: ReactNode;
  className?: string;
  dismissible?: boolean;
  icon?: IconName;
  sticky?: boolean;
  tone?: BannerTone;
  onClose?: () => void;
}
```

A page-wide notice at the top of a page or app. For a message inside content, use `Alert`.

- `tone`: `neutral` (default), `info`, `warning`, `danger`. Warning and danger use a tinted background; only the icon carries colour in the other tones. `icon` overrides the glyph.
- Parts as children: `Banner.Title`, `Banner.Content` and `Banner.Actions` (a small Button). The title and content render in the order written; the actions sit after the text whatever their place. Flat exports: `BannerTitle`, `BannerContent`, `BannerActions`. A part wrapped in your own component is not found.
- `dismissible` with `onClose`, `sticky` to keep it at the top of the scroll area.
- `warning` and `danger` have `role="alert"`, the others `role="status"`.
- Text: `extras.banner.dismiss`.

Do: keep it to one line and one action.
Don't: stack more than one banner.
