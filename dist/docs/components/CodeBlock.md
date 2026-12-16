# CodeBlock

Group: Data

Import: `import { CodeBlock } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface CodeBlockProps {
  className?: string;
  code: string;
  copy?: boolean;
  language?: string;
  lineNumbers?: boolean;
  title?: string;
}
```

A block of code with an optional file name, line numbers and a copy button.

- `code` (string), `title` (file name), `lineNumbers`, `copy` (default true), `language` (a class only; there is no syntax colouring).
- The copy button uses `navigator.clipboard` with a fallback, shows "Copied" for 1.5s and announces it politely. Line numbers are not copied.
- Long lines scroll sideways in a keyboard-focusable region.
- Text: `extras.code.copy`, `.copied`, `.label`.

Do: use `gds-code` for code inside a sentence.
