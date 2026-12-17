# Prose

Group: Layout

Import: `import { Prose } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ProseProps extends HTMLAttributes<HTMLDivElement> {
  /** `sm` for chat bubbles and side panels, `lg` for article pages */
  size?: ProseSize;
}
```

Styles rendered rich text: markdown, CMS HTML or MDX that your app turns into elements with its own parser. Grid has no markdown parser; wrap the result in `Prose`.

- Renders one `div.gds-prose`, no extra wrappers, and passes other attributes through (`dangerouslySetInnerHTML` works).
- `size`: `sm` (chat bubbles, side panels), `md` (default), `lg` (article pages).
- Styles `h1` to `h4`, `p`, `strong`, `em`, `a`, `ul`, `ol` (nested), `li`, inline `code`, `pre`, `blockquote`, `table`, `hr` and `img`. Inline `code` has a border and `surface` background; `code` inside `pre` has none.
- A `CodeBlock` placed inside keeps its own look and only gets the flow spacing.
- All rules use `:where()`, so any class of your own wins without `!important`.
- Spacing between blocks is a flow gap (more before headings, none before the first child). The text size and the gap follow the density: Product (`compact`) is tighter with 13px text, App (`comfortable`) uses 16px text and the widest gap, Site has 14px text and the middle gap. `sm` and `lg` step the text and the gap down and up.
- Wide tables do not scroll by themselves. Wrap them in a `div` with `className="gds-scroll"`.

```js
// react-markdown (or any parser that returns elements)
h(Prose, null, h(Markdown, null, text))

// HTML string from a CMS you trust or have sanitized
h(Prose, { size: 'lg', dangerouslySetInnerHTML: { __html: html } })
```

Do: sanitize HTML you did not write before passing it in.
Don't: use `Prose` for UI text; use the `gds-text` classes (see Typography) or components.
