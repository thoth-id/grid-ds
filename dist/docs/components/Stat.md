# Stat

Group: Data

Import: `import { Stat } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface StatProps {
  label: React.ReactNode;
  value: React.ReactNode;
  delta?: React.ReactNode;
  trend?: 'up' | 'down' | 'flat';
  good?: 'up' | 'down';
  tone?: Tone;
  caption?: React.ReactNode;
  sparkline?: React.ReactNode;
  className?: string;
}
```

A metric block: label, value, optional change, a Sparkline and a caption. Put several in a `CardGrid`.

- `label`, `value` (IBM Plex Sans 600, tabular figures).
- `delta` text with `trend` (`up`, `down`, `flat`). `good` (`up` default, or `down`) says which direction is good, so colour means good or bad, not up or down: a rise in refunds is `danger`. `tone` overrides the colour. An arrow and a hidden "Up" or "Down" word carry the direction.
- `caption` sits next to the delta ("vs last 30 days"). `sparkline` takes a node, for example `<Sparkline data={...} />`.
- Text: `extras.stat.up`, `.down`, `.flat`.

Do: keep labels short and values formatted for the locale.
Don't: use a status colour for a delta that is neither good nor bad; use `flat`.
