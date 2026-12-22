# TilePicker

Group: Actions

Import: `import { TilePicker } from '@thoth-dev/grid-ds';`

Selectable tiles with a picture area, a title and a caption, for choosing a window, a source, a theme or an icon.

- `items`: `{value, label, description?, icon?, image?, preview?, disabled?}[]`. The picture area shows `preview` (any node), else `image` (a url), else `icon`.
- `label` names the group and is required. `multiple`: off (default, `value` is a string) or on (`value` is a string array). `value`/`defaultValue`, `onValueChange`.
- Layout: `columns` for a fixed count, or `minWidth` per tile (default 160, 52 with `size="sm"`, 80 with `size="lg"`). `aspect` sets the picture ratio (default `16/10`). Tiles share 1px lines.
- `size="sm"` and `size="lg"` make square cells with the icon only, like an icon picker (20px or 32px icon); `label` becomes the `aria-label` and the tooltip.
- Selected: a `surface-pressed` tint and a check mark; in `sm` and `lg`, a `primary` fill with `on-primary` icon, darker on hover.
- In a `Form`, `name` registers the value (a string, `''` until one is picked, or a string array) and `required` fails when it is empty; in a plain HTML form `name` submits one entry per picked tile. `locked` keeps the focus but ignores clicks and keys.
- Roles are `radiogroup` with `radio`, or `group` with `checkbox`. One tab stop; arrows move focus (and select in radio mode), by row with up and down, Home and End jump. Space or Enter selects.

Do: show a real preview of what each tile picks; keep captions to a few words.
Don't: use it for more than about 30 tiles, or for options that need only text; use `Input.Radio` or `Input.Checkbox` with `layout="cells"`.
