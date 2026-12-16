# TemplateTablePage

Group: Templates

Import: none. A page template is not exported; copy its structure and build it from the components it lists.

Start here for a list of records: filters in a `Group`, search, a sortable and selectable table, a bulk action bar that appears with a selection, `Pagination` and an `EmptyState` for no results. The "Show empty state" switch previews the empty case.

Uses `AppShell`, `PageHeader`, `Group`, `Input.Search`, `Input.Select` (`native`), `Input.Switch`, `Table`, `Badge`, `Button`, `Pagination` and `EmptyState`.

Sorting here applies to the visible page; with server data, sort and filter on the server and pass the page of rows.

Do: reset to page 1 and clear the selection when a filter changes.
Don't: keep the bulk bar visible with nothing selected.
