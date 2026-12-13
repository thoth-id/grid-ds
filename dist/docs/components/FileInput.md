# FileInput

Group: Forms

Import: `import { FileInput } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface FileInputProps extends FieldProps {
  files?: File[];
  defaultFiles?: File[];
  onChange?: (files: File[]) => void;
  /** Same format as the native attribute: ".pdf,image/*" */
  accept?: string;
  multiple?: boolean;
  /** Bytes */
  maxSize?: number;
  maxFiles?: number;
  /** `dropzone` (default) or a compact button with the file name */
  variant?: 'dropzone' | 'button';
  /** Upload state per file, keyed by file name */
  progress?: Record<string, FileProgress>;
  disabled?: boolean;
  id?: string;
}
```

A dashed drop zone with a real "browse" button, and a joined list of the chosen files below it.

- `files`/`defaultFiles` hold `File` objects. `onChange(files)` gets the new list.
- `accept` uses the native format (`.pdf,image/*`). `multiple`, `maxSize` (bytes) and `maxFiles` are checked on drop and on browse.
- Rejected files are not added. A danger message says why for each one (type, size or limit) and is announced to screen readers.
- `progress` is an object keyed by file name: `{value, status: 'uploading' | 'done' | 'error', message}`. It draws a progress bar, a percentage and a status next to the size.
- Each row shows the name, the size in KB or MB (mono) and a remove button.
- `variant="button"` is a compact button with the chosen file name beside it.
- Works inside the field wrapper: `label`, `hint`, `error`. The label points at the browse button.
- Dragging a file over the zone turns its border solid.
- Built-in texts (drop zone, buttons, rejection reasons, upload states) come from `GridProvider`.

Do: say the limits in `hint` before people pick a file.
Don't: use it to upload on its own; start the upload in `onChange` and report it through `progress`.
