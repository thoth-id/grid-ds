# LogView

Group: Data

Import: `import { LogView } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface LogViewProps {
  className?: string;
  defaultFilter?: LogViewFilter;
  entries: LogEntry[];
  filter?: LogViewFilter;
  /** Sticks to the newest line unless the reader scrolled up. Default true. */
  follow?: boolean;
  /** Height of the whole view. Default 320px. */
  height?: number | string;
  /** Accessible name. Default "Log". */
  label?: string;
  locale?: string;
  /** Shows the level filter above the log. */
  showFilter?: boolean;
  /** Default: true when any entry has a time. */
  showTime?: boolean;
  onFilterChange?: (filter: LogViewFilter) => void;
}
```

A read-only stream of log lines: monospace text that wraps, a time and a level column, and warning and error rows tinted by state. It is `role="log"` with follow-tail. For records you sort, select or compare use `Table`; for a few dated events with titles use `Timeline`.

- `entries`: `{id, text, time, tone, level}`. `time` is a string shown as written, or a number or `Date` shown as `HH:MM:SS` (24 hours, digits of `locale`, in the time zone of the browser). With server rendering pass strings, since the server's time zone can differ and break hydration. `tone` is `neutral` (default), `info`, `success`, `warning` or `danger`. `level` is the label of the level column; without it the label comes from the tone (info, ok, warn, error) and `neutral` shows none.
- Rows share 1px lines. `warning` and `danger` rows get the state background and a 500 weight level; `info` and `success` only colour the level text. Long lines wrap, there is no horizontal scroll. A light sticky header names the columns (hidden from screen readers).
- `showTime` (default: true when any entry has a time). The level column shows only when some row has a level.
- `follow` (default true): the view stays on the newest line while the reader is at the bottom. When the reader scrolls up it stays put and a "{n} new, go to end" button appears at the bottom right with the count of lines added since (after filtering). Clicking it, or scrolling back to the end, goes back to following. The button is a real button; nothing is announced (`aria-live="off"`). With `follow={false}` the view never scrolls by itself and shows no button.
- `showFilter` shows a level filter (All, Warnings, Errors) above the log. `filter` (or `defaultFilter`) and `onFilterChange(filter)` control it: `warning` keeps warnings and errors, `danger` only errors. Changing the filter goes to the end while `follow` is on.
- `height` (default 320px), `label` (default "Log"), `locale`.
- Every entry is rendered. Keep the last few thousand lines in your state (drop the oldest); the "new" count stays right when old lines are dropped.
- The log is focusable (Tab) with a visible focus ring; scroll it with the arrow keys, Page Up/Down, Home and End.
- Text: `logView.label`, `.time`, `.level`, `.message`, `.empty`, `.filter`, `.filter.all`, `.filter.warning`, `.filter.danger`, `.level.info`, `.level.success`, `.level.warning`, `.level.danger`, `.newEntries` (with `{n}`; `.one` for 1).
- Hiding the log with `display:none` resets its scroll in Chrome; the view ignores that and follows again when it is shown.
