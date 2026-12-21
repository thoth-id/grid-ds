# 0018. Every focus ring is drawn inside the control

- Status: Accepted
- Date: 2026-12-20

## Context

Grid drew two kinds of focus ring. Buttons, checkboxes, radios, switches and links had a 2px ring 1px outside their edge. Fields, list and menu items, tabs, table cells and regions had it inside. The rule in `shared/rules.md` named only buttons and fields, so new components had to guess. The outside ring also needs room: a parent with `overflow: hidden` cuts it, and a control in a `Group` has to be raised above its neighbours.

We compared both options on every component of the gallery, in light and dark. Everything outside failed in lists, menus, tabs and scrolling panels, where the ring was cut or covered the next row. Everything inside worked, except that a 16px checkbox, radio or switch barely changed when focused.

## Decision

Every focus ring is inside, with one formula in both packages:

- The outer 2px of the focused element are drawn in `focus`, over its own border.
- The next 1px inward is drawn in the page colour (`bg`). On fields and outlined buttons it cannot be seen; on filled buttons, selected items and checked boxes it keeps the ring apart from the fill.
- Checkbox, radio and switch put the ring on their row (box and label), like a list item. A checkbox with no label of its own, such as the one that selects a table row, puts it on the cell or row that holds it.

## Consequences

- One rule for every component, written in `shared/rules.md`. A ring never needs room outside the element, so it is never clipped and never covers a neighbour.
- Focused buttons look slightly different: the ring sits on their edge instead of around it.
- Focused checkboxes, radios and switches show a larger ring around the whole row.
- Rejected: everything outside, because rings were cut in lists, menus, tabs and scrolling panels. Rejected: an outside ring for small controls only, because it keeps an exception in the rule. Rejected: a thicker border on the 16px box, because it was too hard to see.
