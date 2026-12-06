# TemplateMobile

Group: Templates

Import: none. A page template is not exported; copy its structure and build it from the components it lists.

Start here for a phone screen: `AppBar` with a large title, a `Card` summary, a `List` of rows with `Badge` status, a `TabBar` and a `BottomSheet` (closed by default) opened by a button to filter the list.

The screen is a flex column: the scroll area holds the `AppBar` (sticky) and the content, the `TabBar` sits below it with `fixed={false}` and the sheet is `contained`. In a real app drop both props, so the bar and the sheet use the viewport.
