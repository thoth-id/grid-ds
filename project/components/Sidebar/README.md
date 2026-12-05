# Sidebar

Left navigation column on `surface`, with sections, icons, counts, a header and a footer.

- `sections`: `{label?, items: {label, icon?, href?, onClick?, active?, badge?}[]}[]`, `header`, `footer`, `label`.
- Fills the height of its parent; the list scrolls on its own.
- The current page uses `surface-pressed`, not colour.

Do: use in the Product variant; on phones, put the same sections in a `Sheet` with `side="left"`.
Don't: nest more than one level.
