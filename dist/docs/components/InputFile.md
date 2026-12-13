# Input.File

Group: Forms

Import: `import { InputFile } from '@thoth-dev/grid-ds';`

A dashed drop zone with a real "browse" button, and a joined list of the chosen files below it. Also exported as `InputFile`.

- `value`/`defaultValue` hold a `File` or `null`. With `multiple` they hold a `File[]`. `onValueChange(value)` gets the same shape; removing the last file gives `null` (or `[]` with `multiple`).
- `accept` is an array of extensions, MIME types or `'*'` for any file: `['.svg', '.pdf']`, `['image/*']`. Extensions match the file name without case, `image/*` matches the whole family. Grid builds the native attribute (`.svg,.pdf`) for the dialog and applies the same filter to dropped files, which the native attribute does not filter. `maxSize` (bytes) and `maxFiles` are checked on drop and on browse.
- Files with no MIME type (the browser could not tell) only match extension rules.
- `accept` is a convenience, not security: the server must validate the type and size again.
- Rejected files are not added. A danger message says why for each one (type, size or limit) and is announced to screen readers.
- `progress` is an object keyed by file name: `{value, status: 'uploading' | 'done' | 'error', message}`. It draws a progress bar, a percentage and a status next to the size.
- Each row shows the name, the size in KB or MB (mono) and a remove button.
- `variant="button"` is a compact button with the chosen file name beside it.
- `ref` goes to the visible browse button. `name` is set on a hidden file input whose files follow the value, so a plain HTML form submits them.
- `required` is exposed to assistive technology (`aria-required`) and to `Form`, not enforced by native browser validation.
- `locked` keeps focus and marks the browse button `aria-disabled` (a button cannot be `aria-readonly`); browsing, dropping and removing do nothing, and the files are still submitted. `disabled` is not submitted.
- Built-in texts (drop zone, buttons, rejection reasons, upload states) come from `GridProvider`.

Do: say the limits in `hint` before people pick a file.
Don't: use it to upload on its own; start the upload in `onValueChange` and report it through `progress`.
