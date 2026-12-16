# EmptyState

Group: Feedback

Import: `import { EmptyState } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface EmptyStateProps {
  /** `EmptyState.Title`, `EmptyState.Description` and `EmptyState.Actions`, rendered in the order written. */
  children?: ReactNode;
  className?: string;
  icon?: IconName;
}
```

What a list or page shows when it has nothing yet: a square icon, a title, one sentence and an action.

- `icon` (default `inbox`).
- Parts as children, rendered in the order written: `EmptyState.Title`, `EmptyState.Description` and `EmptyState.Actions` (usually one primary `Button`). Flat exports: `EmptyStateTitle`, `EmptyStateDescription`, `EmptyStateActions`. A part wrapped in your own component still renders, but is not matched by type.

Do: say what will appear here and how to add the first one.
Don't: use jokes or illustrations.
