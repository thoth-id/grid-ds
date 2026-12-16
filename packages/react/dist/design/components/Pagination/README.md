# Pagination

Joined page buttons with previous and next; long ranges collapse with an ellipsis.

- `pageCount`, `page`/`defaultPage`, `onPageChange(page)`, `label`, `previousLabel`, `nextLabel` (for translation).
- Texts come from `GridProvider`; `previousLabel` and `nextLabel` override them for one instance.

Do: put it under the table it controls, aligned right.
Don't: use for feeds; load more as people scroll.
