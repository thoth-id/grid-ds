#[path = "../../../../examples/flow_graph/a_small_flow.rs"]
mod a_small_flow;
#[path = "../../../../examples/flow_graph/following_a_path.rs"]
mod following_a_path;
mod playground;
#[path = "../../../../examples/flow_graph/states_and_live_signal.rs"]
mod states_and_live_signal;
#[path = "../../../../examples/flow_graph/switching_views.rs"]
mod switching_views;

use super::{ApiPart, Doc, Example, api, key};

const TONE: &[&str] = &["FlowTone"];
const STYLE: &[&str] = &["FlowEdgeStyle"];
const TEXT: &[&str] = &["impl Into<SharedString>"];

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "FlowGraph",
            note: "Made with FlowGraph::new(id). The app owns the selected card.",
            rows: &[
                api(
                    "actions",
                    &["impl IntoElement"],
                    None,
                    "Content at the end of the header, such as a view switch.",
                ),
                api(
                    "columns",
                    &["impl IntoIterator<Item = FlowColumn>"],
                    None,
                    "Columns from left to right.",
                ),
                api("description", TEXT, None, "Line under the title."),
                api(
                    "edges",
                    &["impl IntoIterator<Item = FlowEdge>"],
                    None,
                    "Lines between cards. They cannot be edited by the user.",
                ),
                api(
                    "label",
                    TEXT,
                    Some("Flow graph"),
                    "Names the graph when there is no title.",
                ),
                api(
                    "legend",
                    &["impl IntoIterator<Item = FlowLegendItem>"],
                    None,
                    "Key under the graph that explains the lines.",
                ),
                api(
                    "nodes",
                    &["impl IntoIterator<Item = FlowNode>"],
                    None,
                    "The cards, in the order they stack.",
                ),
                api(
                    "on_select",
                    &["Fn(Option<&str>, &mut Window, &mut App)"],
                    None,
                    "Runs with the id of the card to select, or None to clear.",
                ),
                api(
                    "selected",
                    &["Option<impl Into<SharedString>>"],
                    None,
                    "Id of the selected card.",
                ),
                api(
                    "still",
                    &["bool"],
                    Some("false"),
                    "Freezes the moving dashes of animated lines.",
                ),
                api(
                    "title",
                    TEXT,
                    None,
                    "Heading of the graph, which also names it.",
                ),
            ],
        },
        ApiPart {
            name: "FlowColumn",
            note: "Made with FlowColumn::new(id, label).",
            rows: &[
                api(
                    "align",
                    &["FlowAlign"],
                    Some("Center"),
                    "Where the cards of the column sit: Center or Start.",
                ),
                api("icon", &["IconName"], None, "Icon before the label."),
            ],
        },
        ApiPart {
            name: "FlowNode",
            note: "Made with FlowNode::new(id, column, title). Long titles are cut.",
            rows: &[
                api("icon", &["IconName"], None, "Icon before the title."),
                api("subtitle", TEXT, None, "Short mono status, such as Master 100%."),
                api(
                    "tone",
                    TONE,
                    Some("Ink"),
                    "Muted fades the title. Success, Warning and Danger colour the subtitle, only \
                     for a real state.",
                ),
            ],
        },
        ApiPart {
            name: "FlowEdge",
            note: "Made with FlowEdge::new(from, to), the ids of two cards.",
            rows: &[
                api(
                    "animated",
                    &["bool"],
                    Some("false"),
                    "Moves a soft dash along a solid line, unless motion is reduced.",
                ),
                api("style", STYLE, Some("Solid"), "Tells groups of lines apart."),
                api(
                    "tone",
                    TONE,
                    Some("Ink"),
                    "Quiet for a second group, Muted for off, a state tone for a real state.",
                ),
            ],
        },
        ApiPart {
            name: "FlowLegendItem",
            note: "Made with FlowLegendItem::new(label).",
            rows: &[
                api("style", STYLE, Some("Solid"), "Style of the sample line."),
                api("tone", TONE, Some("Ink"), "Tone of the sample line."),
            ],
        },
    ],
    donts: &[
        "Use Success or Warning as decoration to colour a group.",
        "Draw more than about 40 edges; a dense graph stops being readable.",
    ],
    dos: &[
        "Tell groups of lines apart with style.",
        "Explain each style in the legend.",
    ],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/flow_graph/a_small_flow.rs"),
            text: "Click a card to keep its whole path and dim the rest. Dashed lines are muted.",
            title: "A small flow",
            tsx: include_str!("../../../../examples/flow_graph/a_small_flow.tsx"),
            view: a_small_flow::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/flow_graph/following_a_path.rs"),
            text: "The app keeps the selection. Click the card again or press Esc to clear.",
            title: "Following a path",
            tsx: include_str!("../../../../examples/flow_graph/following_a_path.tsx"),
            view: following_a_path::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/flow_graph/switching_views.rs"),
            text: "The header takes a title, a description and actions.",
            title: "Switching views",
            tsx: include_str!("../../../../examples/flow_graph/switching_views.tsx"),
            view: switching_views::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/flow_graph/states_and_live_signal.rs"),
            text: "State tones mark real states, and animated lines show a live signal.",
            title: "States and live signal",
            tsx: include_str!("../../../../examples/flow_graph/states_and_live_signal.tsx"),
            view: states_and_live_signal::example,
        },
    ],
    instead: &[
        ("Stepper", "One path of steps in order."),
        ("Tree", "Items with one parent each."),
        ("Table", "Many links that read better as rows."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves into and out of the graph, which is one tab stop."),
        key(&["Up", "Down"], "Moves to the card above or below in the column."),
        key(
            &["Left", "Right"],
            "Moves to the nearest card of the next column, a connected one first.",
        ),
        key(&["Home", "End"], "Moves to the first or last card of the column."),
        key(&["Enter", "Space"], "Selects the focused card, or clears it."),
        key(&["Esc"], "Clears the selection."),
    ],
    mouse: &[],
    name: "flow_graph",
    playground: Some(playground::view),
    summary: "A routing diagram of cards in columns, joined by curved lines. It shows links; users \
              cannot edit them.",
};
