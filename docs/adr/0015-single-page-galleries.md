# 0015. Galleries as one page with tabbed specimens

- Status: Superseded by ADR-0022 (the specimens and the tab check stand)
- Date: 2026-12-19
- Supersedes the gallery interface of 0012 (sidebar plus one component at a time). The rest of 0012 stands.

## Context

The galleries showed one component at a time, so comparing components or browsing a family (DayView, WeekView, MonthView, Agenda, ScheduleToolbar) meant many clicks. Each preview mixed every variant in loose rows with no labels. Design system playgrounds such as Radix Themes show every component on one long page, with each variant set in a labelled table.

## Decision

- Both galleries are one scrolling page with the same interface: a top bar with search, theme and density; a sidebar of every component grouped by the `@dsCard group` tag, which scrolls to the section and follows the scroll position; and one section per component in catalog order, with its support badges and notes.
- Each section is a card with tabs. The first tab, "Overview", is the existing content: the React `preview.html` in an iframe and the GPUI page. The next tabs are specimens, usually labelled matrices of variants, sizes and states.
- React specimens live in `examples/react/specimens/<group>.js` (`gallery.add('Name', [tab('Label', render)])`, helpers in `examples/react/kit.js`). GPUI specimens are the `TABS` const of the component's page (`Tab { label, view }`, helpers in `pages/mod.rs`).
- `scripts/gallery.py` fails when the tabs of a component differ between the two sides (labels and order). The content of each tab is compared by eye with `scripts/parity.py`, which still compares the Overview tab.
- Previews stay as they are: they are the Claude Design cards, the test fixtures and the parity input. Specimens are gallery only and are not shipped in the npm package or the design export.

## Consequences

- A new component may add specimen tabs, and must add them on both sides with the same labels.
- `examples/gpui -- --page <name> --shot` still renders the Overview page; `--tab <label>` renders a specimen tab.
- Sections render when they come near the viewport (React) or through a virtualized list (GPUI), so the page stays fast with every component on it.
- Rejected: one specimen file per component (115 sequential script loads), rewriting the previews as tabbed specimens (they feed the design export and tests), a composite `Schedule` component (new public API for what a gallery section shows).
