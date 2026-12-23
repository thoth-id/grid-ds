# GridProvider

Group: Foundations

Import: `import { GridProvider } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface GridProviderProps {
  children?: ReactNode;
  /**
   * Draws the links of `Sidebar`, `AppShell`, `TabBar`, `Breadcrumb` and `List`, to use a client router.
   * Keep it outside the component that renders the provider. A nested provider inherits it.
   */
  linkComponent?: GridLinkComponent;
  /**
   * BCP 47 tag used by date, number and chart components that have no locale prop of their own,
   * e.g. 'pt-BR'.
   */
  locale?: string;
  /**
   * Masks registered for every `Input.Mask` below, by name. Build them with `defineMasks`.
   * A nested provider adds to its parent's.
   */
  masks?: Record<string, MaskDefinition>;
  /**
   * The shortcuts of the app, built with `defineShortcuts`, for `useShortcuts` below. A nested provider adds to
   * its parent's.
   */
  shortcuts?: ShortcutCatalog;
  /**
   * Overrides for built-in texts. Missing keys fall back to English.
   * Use `Grid.strings.ptBR` for Brazilian Portuguese.
   */
  strings?: Partial<GridStrings>;
}
```

Translates every built-in text (labels, placeholders, screen reader announcements) and sets the default locale for dates, numbers and charts. Without it Grid speaks English. It also draws the toasts of `Toast.show` and the dialogs of `Confirm.ask` and `Confirm.alert`, which need it mounted.

```js
h(Grid.GridProvider, { locale: 'pt-BR', strings: Grid.strings.ptBR }, app)
```

- `strings`: a (partial) dictionary keyed by `component.name`. Missing keys fall back to English. `Grid.strings.en` lists every key with its default and `Grid.strings.ptBR` is a complete Brazilian Portuguese dictionary.
- `locale`: a BCP 47 tag. `Calendar`, `Input.Date`, `Input.DateRange`, `Input.Number` and the charts use it when their own `locale` prop is missing.
- Override single texts by spreading: `strings: { ...Grid.strings.ptBR, 'dialog.close': 'Sair' }`.
- A text prop (`placeholder`, `label`, `previousLabel`...) on a component always wins over the dictionary.
- Texts with values use `{name}` placeholders, for example `'{n} selected'`. Keys ending in `.one` are used when `n` is 1. `Grid.fmt(template, vars)` fills them in your own code.
- `linkComponent`: draws the links of `Sidebar`, `AppShell`, `TabBar`, `Breadcrumb` and `List` (items with `href`), so a client router handles them. It gets `href`, `children`, `onClick`, `className` and the ARIA props (`GridLinkProps`) and must render an `<a>` with them. With TanStack Router: `function AppLink({ href, ...props }) { return h(Link, { to: href, activeOptions: { exact: true }, ...props }) }`. Keep `exact`: by default `Link` is also active under its path and then sets `aria-current="page"` over yours, so a `Breadcrumb` parent would be announced as the current page. Every `href` goes through it, external ones too. Cmd, Ctrl and middle clicks stay with the browser. A nested provider inherits it.
- `masks`: masks of your app for `Input.Mask`, built with `defineMasks` and listed in the IDE through `interface Register { masks: typeof masks }` (see the `Input.Mask` README). A nested provider adds to the masks of its parent.
- `shortcuts`: the shortcuts of your app for `useShortcuts`, built with `defineShortcuts` and listed in the IDE through `interface Register { shortcuts: typeof shortcuts }` (see `KeyboardShortcuts`). A nested provider adds to the shortcuts of its parent.
- With more than one provider on the page only one draws them: the outermost, and of providers side by side the first one mounted.
- Wrap the app once, at the root. Texts you pass as children or props (button captions, table headings) stay yours to translate.

Do: set `locale` and `strings` together so the words and the date formats agree.
Don't: edit `Grid.strings.en`; pass a new dictionary object on every render, keep it in a constant.
