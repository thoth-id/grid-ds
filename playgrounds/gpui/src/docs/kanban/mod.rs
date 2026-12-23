#[path = "../../../../examples/kanban/a_limit_per_column.rs"]
mod a_limit_per_column;
#[path = "../../../../examples/kanban/cards_and_a_footer.rs"]
mod cards_and_a_footer;
#[path = "../../../../examples/kanban/drag_by_the_grip.rs"]
mod drag_by_the_grip;
#[path = "../../../../examples/kanban/move_cards.rs"]
mod move_cards;
mod playground;

use super::{ApiPart, Doc, Example, api, key, mouse};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Kanban",
            note: "Made with Kanban::new(id, item_id). The app owns the columns. There is no \
                   live region, so the new position goes into the name of the card.",
            rows: &[
                api(
                    "columns",
                    &["impl Into<Rc<[KanbanColumn<T>]>>"],
                    None,
                    "The columns, left to right.",
                ),
                api(
                    "on_columns_change",
                    &["Fn(Vec<KanbanColumn<T>>, KanbanMove, &mut Window, &mut App)"],
                    None,
                    "Gets the new columns and the move when a card is dropped elsewhere.",
                ),
                api(
                    "render_card",
                    &["Fn(&T, &mut Window, &mut App) -> AnyElement"],
                    None,
                    "Draws the content of a card.",
                ),
                api(
                    "card_label",
                    &["Fn(&T) -> SharedString"],
                    None,
                    "Names a card for screen readers. Default: its id.",
                ),
                api(
                    "footer",
                    &["Fn(&KanbanColumn<T>, &mut Window, &mut App) -> AnyElement"],
                    None,
                    "Content under the cards of a column.",
                ),
                api(
                    "handle",
                    &["bool"],
                    Some("false"),
                    "Drags only by a grip on the left.",
                ),
                api("disabled", &["bool"], Some("false"), "Turns dragging off."),
                api(
                    "max_height",
                    &["Pixels"],
                    None,
                    "Limits the height of the board, which then scrolls.",
                ),
            ],
        },
        ApiPart {
            name: "KanbanColumn",
            note: "Made with KanbanColumn::new(id, title).",
            rows: &[
                api(
                    "items",
                    &["impl IntoIterator<Item = T>"],
                    None,
                    "The cards, top to bottom.",
                ),
                api(
                    "limit",
                    &["usize"],
                    None,
                    "Shows count / limit, as a warning past it. It does not block drops.",
                ),
            ],
        },
        ApiPart {
            name: "KanbanMove",
            note: "What on_columns_change gets next to the new columns.",
            rows: &[
                api("item_id", &["SharedString"], None, "The card that moved."),
                api("from", &["KanbanPosition"], None, "Where it was."),
                api("to", &["KanbanPosition"], None, "Where it is now."),
            ],
        },
        ApiPart {
            name: "KanbanPosition",
            note: "A place on the board.",
            rows: &[
                api("column", &["SharedString"], None, "Id of the column."),
                api(
                    "index",
                    &["usize"],
                    None,
                    "Position in the column, from 0.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it as the only way to change a card's status; offer a menu or a field in the card \
         details too.",
        "Put buttons or links in a card without handle.",
    ],
    dos: &[
        "Keep limits for the columns that should stay short, such as In progress.",
        "Save the columns as soon as on_columns_change fires.",
    ],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/kanban/move_cards.rs"),
            text: "Drag a card inside its column or to another one. An empty column shows a drop \
                   area.",
            title: "Move cards",
            tsx: include_str!("../../../../examples/kanban/move_cards.tsx"),
            view: move_cards::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/kanban/a_limit_per_column.rs"),
            text: "Past the limit the count becomes a warning badge.",
            title: "A limit per column",
            tsx: include_str!("../../../../examples/kanban/a_limit_per_column.tsx"),
            view: a_limit_per_column::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/kanban/cards_and_a_footer.rs"),
            text: "Draw each card your way and put an action under a column.",
            title: "Cards and a footer",
            tsx: include_str!("../../../../examples/kanban/cards_and_a_footer.tsx"),
            view: cards_and_a_footer::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/kanban/drag_by_the_grip.rs"),
            text: "For cards with buttons or links.",
            title: "Drag by the grip",
            tsx: include_str!("../../../../examples/kanban/drag_by_the_grip.tsx"),
            view: drag_by_the_grip::example,
        },
    ],
    instead: &[
        ("Sortable", "One list to put in order."),
        ("Table", "Many fields per record, sorted by column."),
    ],
    keyboard: &[
        key(
            &["Tab"],
            "Enters and leaves the board, which is one Tab stop. It cancels a picked up card.",
        ),
        key(&["Up", "Down"], "Moves focus in a column, or a picked up card."),
        key(
            &["Left", "Right"],
            "Moves focus to the next column with cards, or a picked up card to the next column.",
        ),
        key(&["Home", "End"], "Moves focus to the first or last card of the column."),
        key(&["Enter", "Space"], "Picks the focused card up, then drops it."),
        key(&["Esc"], "Puts the card back where it was."),
    ],
    mouse: &[
        mouse(&["Drag"], "", "Moves a card, by its grip when handle is set."),
    ],
    name: "kanban",
    playground: Some(playground::view),
    summary: "A board of columns with cards that move by drag and drop or with the keyboard.",
};
