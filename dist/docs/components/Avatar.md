# Avatar

Group: Data

Import: `import { Avatar } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface AvatarProps {
  name?: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}
```

Square picture of a person or team, with initials when there is no image.

- `name` (initials and accessible name, "Avatar" when missing), `src` (falls back to initials if it fails), `size`: `sm` 24, `md` 32, `lg` 40.

Do: use the same size in a list.
Don't: round it; Grid keeps avatars square.
