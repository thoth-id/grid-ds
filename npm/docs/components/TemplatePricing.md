# TemplatePricing

Group: Templates

Import: none. A page template is not exported; copy its structure and build it from the components it lists.

Start here for a pricing page in the Site variant: a monthly/annual `SegmentedControl` that changes the prices, three plans joined by shared `line` borders, a full comparison `Table`, a FAQ and a closing call to action. The annual price shows the monthly equivalent, the yearly charge and "economize 2 meses".

Uses `SegmentedControl`, `Badge`, `Button`, `Table`, `Accordion` and the site classes `gds-container`, `gds-section`, `gds-display` and `gds-lead`. The preview is wrapped in `GridProvider` with `Grid.strings.ptBR`.

Do: mark the recommended plan with a `Badge` and the only `primary` button; keep plan cells the same height so rows line up.
Don't: give the recommended plan a coloured border, glow or gradient; use a check icon with a text alternative in the table, never colour alone.
