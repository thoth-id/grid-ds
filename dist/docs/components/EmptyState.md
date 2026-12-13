# EmptyState

Group: Feedback

Import: `import { EmptyState } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface EmptyStateProps { title: React.ReactNode; description?: React.ReactNode; icon?: IconName; action?: React.ReactNode; className?: string }
```

What a list or page shows when it has nothing yet: a square icon, a title, one sentence and an action.

- `icon` (default `inbox`), `title`, `description`, `action` (usually one primary `Button`).

Do: say what will appear here and how to add the first one.
Don't: use jokes or illustrations.
