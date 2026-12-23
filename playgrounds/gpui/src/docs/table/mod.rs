#[path = "../../../../examples/table/empty.rs"]
mod empty;
mod playground;
#[path = "../../../../examples/table/selection_and_toolbar.rs"]
mod selection_and_toolbar;
#[path = "../../../../examples/table/sorting.rs"]
mod sorting;
#[path = "../../../../examples/table/sticky_header.rs"]
mod sticky_header;

use super::{ApiPart, Doc, Example, api, key, mouse, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Table",
            note: "Made with Table::new(id), over the type of its rows.",
            rows: &[
                api(
                    "caption",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the table for screen readers.",
                ),
                api(
                    "child",
                    &["TableEmpty"],
                    None,
                    "Text shown when there are no rows.",
                ),
                api(
                    "columns",
                    &["impl IntoIterator<Item = TableColumn<T>>"],
                    None,
                    "The columns, left to right.",
                ),
                api(
                    "max_height",
                    &["Pixels"],
                    None,
                    "Scrolls the rows inside this height. A virtual table defaults to 400px.",
                ),
                api(
                    "on_column_resize",
                    &["Fn(&SharedString, Pixels, &mut Window, &mut App)"],
                    None,
                    "Runs when a drag ends and on each key press.",
                ),
                api(
                    "on_selection_change",
                    &["Fn(&[SharedString], &mut Window, &mut App)"],
                    None,
                    "Runs with the ids of the selected rows.",
                ),
                api(
                    "on_sort_change",
                    &["Fn(Option<&TableSort>, &mut Window, &mut App)"],
                    None,
                    "Runs when a sort button is pressed.",
                ),
                api(
                    "resizable",
                    &["bool"],
                    Some("false"),
                    "Adds a drag handle on the right edge of each header.",
                ),
                api(
                    "row_id",
                    &["Fn(&T) -> SharedString"],
                    None,
                    "Id used by the selection. Without it, the index of the row.",
                ),
                api(
                    "rows",
                    &["impl Into<Rc<[T]>>"],
                    None,
                    "The rows. Keep the same Rc while they do not change.",
                ),
                api(
                    "selectable",
                    &["bool"],
                    Some("false"),
                    "Adds a checkbox column with select-all.",
                ),
                api(
                    "selected",
                    &["impl IntoIterator<Item = impl Into<SharedString>>"],
                    None,
                    "The ids of the selected rows.",
                ),
                api("sort", &["Option<TableSort>"], None, "The sorted column."),
                api(
                    "sticky_header",
                    &["bool"],
                    Some("false"),
                    "Pins the header while the rows scroll inside max_height.",
                ),
                api(
                    "toolbar",
                    &["TableToolbar"],
                    None,
                    "Filter bar above the grid. It reads the selection.",
                ),
                api(
                    "virtual_rows",
                    &["bool"],
                    Some("false"),
                    "Draws only the rows in view, for lists of thousands.",
                ),
            ],
        },
        ApiPart {
            name: "TableColumn",
            note: "Made with TableColumn::new(key, label).",
            rows: &[
                api(
                    "cell",
                    &["Fn(&T, &mut Window, &mut App) -> impl IntoElement"],
                    None,
                    "Draws the cell of a row, on one line.",
                ),
                api(
                    "align",
                    &["TableAlign"],
                    Some("TableAlign::Left"),
                    "Side of the text.",
                ),
                api(
                    "max_width",
                    &["Pixels"],
                    None,
                    "The most a resize can give.",
                ),
                api(
                    "min_width",
                    &["Pixels"],
                    Some("48px"),
                    "The least a resize can leave.",
                ),
                api("numeric", &["bool"], Some("false"), "Tabular figures."),
                api(
                    "resizable",
                    &["bool"],
                    Some("true"),
                    "Whether a resizable table adds a handle to it.",
                ),
                api(
                    "sortable",
                    &["Fn(&T) -> impl Into<SortValue>"],
                    None,
                    "Makes the header a sort button.",
                ),
                api(
                    "width",
                    &["Pixels"],
                    None,
                    "Fixed width. The others share what is left.",
                ),
            ],
        },
    ],
    donts: &["Colour whole rows."],
    dos: &["Right align money and counts.", "Put a Badge in a status column."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/table/sorting.rs"),
            text: "A sort button goes ascending, then descending, then off.",
            title: "Sorting",
            tsx: include_str!("../../../../examples/table/sorting.tsx"),
            view: sorting::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/table/selection_and_toolbar.rs"),
            text: "The toolbar shows the count and the bulk actions. The app filters the rows.",
            title: "Selection and toolbar",
            tsx: include_str!("../../../../examples/table/selection_and_toolbar.tsx"),
            view: selection_and_toolbar::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/table/empty.rs"),
            text: "Say why there is nothing to show.",
            title: "Empty",
            tsx: include_str!("../../../../examples/table/empty.tsx"),
            view: |_, cx| stateless(empty::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/table/sticky_header.rs"),
            text: "Set a max height so the rows have something to scroll in.",
            title: "Sticky header",
            tsx: include_str!("../../../../examples/table/sticky_header.tsx"),
            view: |_, cx| stateless(sticky_header::example, cx),
        },
    ],
    instead: &[
        ("List", "Rows with a title and actions, on a phone."),
        ("DataList", "The fields of one record."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves through the sort buttons, checkboxes and resize handles."),
        key(&["Enter", "Space"], "On a header, sorts: ascending, descending, off."),
        key(&["Space"], "Toggles the focused checkbox, or the focused row of a virtual table."),
        key(&["Left", "Right"], "On a resize handle, resizes by 10px."),
        key(&["Shift+Left", "Shift+Right"], "On a resize handle, resizes by 50px."),
        key(
            &["Home", "End"],
            "On a resize handle, sets the smallest or largest width. In a virtual table, goes to the first or last row.",
        ),
        key(&["Up", "Down"], "Moves between the rows of a virtual table."),
        key(&["PageUp", "PageDown"], "Moves one page of rows in a virtual table."),
    ],
    mouse: &[
        mouse(
            &["Drag"],
            "a column edge",
            "Changes the width of the column when the table is resizable.",
        ),
    ],
    name: "table",
    playground: Some(playground::view),
    summary: "Data table where every cell shares one line, with a surface header row.",
};
