# CodeEditor

Group: Forms

Import: `import { CodeEditor } from '@thoth-dev/grid-ds';`

An editable field for code and config text (JSON, TOML, YAML, SQL...) with the look of `CodeBlock`: a head with a mono title and a Copy button, a surface body and a line-number gutter. It is a field like `Input.TextArea`, so it works the same inside a `Form`: `name` registers it, `required`, `validate`, `minLength` and `maxLength` apply, and `error` and `hint` show under it. Use `Input.TextArea` for prose and `CodeBlock` to only show code.

```tsx
<CodeEditor
  label="Service settings"
  hint="TOML"
  title="server.toml"
  language="toml"
  value={text}
  onValueChange={setText}
  errorLine={3}
  error="Invalid number."
/>
```

## Props

Common field props are the same as `Input` (see its README): `label`, `hint`, `error`, `name`, `id`, `value`, `defaultValue`, `onValueChange(value)`, `onChange`, `required`, `disabled`, `locked`, `placeholder`, `size`, `validate`, `maxLength`, `minLength`, `className`, `style`, `nativeProps`, `ref` (the textarea). `locked` is the read-only state: no edit border, still focusable and copyable.

- `title`: file name in the head. Without a title and with `copy={false}` there is no head. With no `label`, the title names the field for screen readers.
- `copy`: the Copy button in the head, default true. It copies the whole text and uses the same texts as `CodeBlock`.
- `language`: adds the class `language-<name>` to the textarea and to the `code` element of the highlight layer, for the highlighter of your app. The library has none.
- `lineNumbers`: default true. The gutter grows with the digits and stays in place when the text scrolls sideways.
- `minRows` (default 4) and `maxRows`: the field grows with its content between them, then scrolls. Long lines never wrap; they scroll sideways.
- `tabSize`: spaces a Tab inserts and the width of a tab character, default 2.
- `errorLine`: a 1-based line marked in the gutter (bold, `danger`) and behind the text (`danger-bg`). Screen readers hear "Line N" after the error text, through `aria-describedby`. A number outside the text marks nothing.
- `highlight(code)`: returns the nodes that colour the text (see below).

## Keyboard

- Tab inserts `tabSize` spaces at the caret, or indents every selected line. Shift+Tab removes up to `tabSize` spaces (or one tab) from the current or every selected line. Enter keeps the indentation of the current line.
- Edits go through `document.execCommand('insertText')` when the browser has it, so Ctrl/Cmd+Z undoes them. Without it the value is set directly.
- A Tab that indents would trap keyboard users, so press Esc and then Tab (or Shift+Tab) to leave the field: the Tab after Esc moves focus as usual. Any other key in between, modifier keys aside, turns the trap back on. Inside a `Dialog` or `Sheet` that Esc also closes the dialog. Nothing is announced. Tell your users in the `hint` when the editor is the main thing on the page. Ctrl, Cmd and Alt with Tab are never taken.
- The field turns off `spellcheck`, `autocapitalize`, `autocorrect` and `autocomplete` (`autoComplete` still overrides).

## Highlighting

`highlight` receives the current text and returns React nodes drawn in a `pre` behind a textarea whose text is then transparent (the caret stays `ink`). Both share font, size, line height, padding, tab size and no wrapping, so the returned nodes must contain exactly the same characters, only wrapped in spans, and keep the line breaks. Without `highlight` the textarea shows its own plain text.

```tsx
const color = (code: string) => code.split('\n').map((line, i) => (
  <Fragment key={i}>{i ? '\n' : null}{line.startsWith('#') ? <span className="tok-com">{line}</span> : line}</Fragment>
))

<CodeEditor language="toml" highlight={color} />
```

A highlighter that returns an HTML string (Prism, highlight.js, Shiki) goes in a span. Escaping the code is the responsibility of your app: the libraries do it, a hand-made one must.

```tsx
<CodeEditor language="json" highlight={(code) => <span dangerouslySetInnerHTML={{ __html: Prism.highlight(code, Prism.languages.json, 'json') }} />} />
```

Colour the tokens with your own classes and `var(--gds-...)` tokens. Keep to neutral tones (`ink`, `ink-muted`, `ink-subtle`, weight): status colours mean state.

## Helpers

The text edits are pure functions, exported for your own editors: `codeIndent`, `codeOutdent`, `codeNewline` (take the value, the selection and for the first two the size, return `{ value, start, end }`) and `codeDiff(before, after)` (the smallest `{ start, end, insert }` replacement).

Text: `extras.code.copy`, `.copied` and `.line` (read out with `errorLine`).

Do: show the language in `title` (a file name) and give an `errorLine` together with an `error` that says what is wrong.
Don't: use it for prose, or to display code that nobody edits (`CodeBlock`).
