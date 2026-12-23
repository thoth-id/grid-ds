#[path = "../../../../examples/sortable/a_grid_of_widgets.rs"]
mod a_grid_of_widgets;
#[path = "../../../../examples/sortable/a_priority_list.rs"]
mod a_priority_list;
#[path = "../../../../examples/sortable/in_a_row.rs"]
mod in_a_row;
mod playground;
#[path = "../../../../examples/sortable/reorder_a_list.rs"]
mod reorder_a_list;

use super::{ApiPart, Doc, Example, api, key, mouse};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[ApiPart {
        name: "Sortable",
        note: "Made with Sortable::new(id, item_id). The app owns the items. There is no live \
               region, so the new position goes into the name of the item.",
        rows: &[
            api(
                "items",
                &["impl Into<Rc<[T]>>"],
                None,
                "The items, in order.",
            ),
            api(
                "on_items_change",
                &["Fn(Vec<T>, &mut Window, &mut App)"],
                None,
                "Gets the new order when an item is dropped elsewhere.",
            ),
            api(
                "label",
                &["impl Into<SharedString>"],
                None,
                "Names the list for screen readers.",
            ),
            api(
                "render_item",
                &["Fn(&T, &mut Window, &mut App) -> AnyElement"],
                None,
                "Draws the content of an item.",
            ),
            api(
                "item_label",
                &["Fn(&T) -> SharedString"],
                None,
                "Names an item for screen readers. Default: its id.",
            ),
            api(
                "layout",
                &["SortableLayout"],
                Some("SortableLayout::Vertical"),
                "Vertical, Horizontal or Grid. Also sets the arrow keys that move an item.",
            ),
            api(
                "min_width",
                &["Pixels"],
                Some("px(160.0)"),
                "Least width of a cell in the grid layout.",
            ),
            api(
                "handle",
                &["bool"],
                Some("false"),
                "Drags only by a grip on the left.",
            ),
            api(
                "locked",
                &["Fn(&T) -> bool"],
                None,
                "Items that cannot be moved or passed. They must be last in the list.",
            ),
            api("disabled", &["bool"], Some("false"), "Turns dragging off."),
            api(
                "max_height",
                &["Pixels"],
                None,
                "Limits the height of the list, which then scrolls.",
            ),
            api(
                "scroll_with",
                &["&ScrollHandle"],
                None,
                "The scrollable area around the list, so a drag near its edges scrolls it.",
            ),
        ],
    }],
    donts: &[
        "Use it as the only way to set an order people care about; offer move up and move down too.",
        "Leave buttons or links in an item without handle.",
    ],
    dos: &[
        "Save the new order as soon as on_items_change fires, and keep a way to undo.",
        "Name the list with label.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/sortable/reorder_a_list.rs"),
            text: "Drag a whole row.",
            title: "Reorder a list",
            tsx: include_str!("../../../../examples/sortable/reorder_a_list.tsx"),
            view: reorder_a_list::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/sortable/a_priority_list.rs"),
            text: "A grip to drag by, a rank in each row and locked rows that stay at the end.",
            title: "A priority list",
            tsx: include_str!("../../../../examples/sortable/a_priority_list.tsx"),
            view: a_priority_list::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/sortable/in_a_row.rs"),
            text: "The horizontal layout moves items with the left and right arrows.",
            title: "In a row",
            tsx: include_str!("../../../../examples/sortable/in_a_row.tsx"),
            view: in_a_row::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/sortable/a_grid_of_widgets.rs"),
            text: "Cells wrap to the width. Up and down move an item by a whole row.",
            title: "A grid of widgets",
            tsx: include_str!("../../../../examples/sortable/a_grid_of_widgets.tsx"),
            view: a_grid_of_widgets::example,
        },
    ],
    instead: &[
        ("Kanban", "Cards that also move between columns."),
        ("Table", "An order that comes from a column, not from the person."),
        ("List", "Rows in a fixed order, with actions."),
    ],
    keyboard: &[
        key(
            &["Tab"],
            "Moves between the items, or their grips. While an item is picked up, it cancels.",
        ),
        key(&["Enter", "Space"], "Picks the focused item up, then drops it."),
        key(&["Up", "Down"], "Moves a picked up item in a vertical list, or by a row in a grid."),
        key(&["Left", "Right"], "Moves a picked up item in a horizontal list or a grid."),
        key(&["Esc"], "Puts the item back where it was."),
    ],
    mouse: &[
        mouse(&["Drag"], "", "Moves an item, by its grip when handle is set."),
    ],
    name: "sortable",
    playground: Some(playground::view),
    summary: "A list whose items are put in order by dragging them or with the keyboard.",
};
