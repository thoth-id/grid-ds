# Banner

Group: Feedback

Import: `import { Banner } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface BannerProps {
  tone?: 'neutral' | 'info' | 'warning' | 'danger';
  title?: React.ReactNode;
  icon?: IconName;
  action?: React.ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  sticky?: boolean;
  className?: string;
  children?: React.ReactNode;
}
```

A page-wide notice at the top of a page or app. For a message inside content, use `Alert`.

- `tone`: `neutral` (default), `info`, `warning`, `danger`. Warning and danger use a tinted background; only the icon carries colour in the other tones. `icon` overrides the glyph.
- `title`, `children`, `action` (a small Button), `dismissible` with `onDismiss`, `sticky` to keep it at the top of the scroll area.
- `warning` and `danger` have `role="alert"`, the others `role="status"`.
- Text: `extras.banner.dismiss`.

Do: keep it to one line and one action.
Don't: stack more than one banner.
