#[path = "../../../../examples/send_matrix/knobs_in_decibels.rs"]
mod knobs_in_decibels;
#[path = "../../../../examples/send_matrix/mute_a_source_from_its_row.rs"]
mod mute_a_source_from_its_row;
mod playground;
#[path = "../../../../examples/send_matrix/sources_to_mixes.rs"]
mod sources_to_mixes;

use super::{ApiPart, Doc, Example, api, key, mouse};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "SendMatrix",
            note: "Made with SendMatrix::new(id, label), which names the table. The app owns every value.",
            rows: &[
                api("rows", &["impl IntoIterator<Item = SendRow>"], None, "The sources."),
                api("columns", &["impl IntoIterator<Item = SendColumn>"], None, "The mixes."),
                api("value", &["SendValues"], None, "Sends by row id and column id."),
                api(
                    "on_cell_change",
                    &["Fn(&str, &str, SendCell, &mut Window, &mut App)"],
                    None,
                    "Gets the row, the column and the new send. React: onValueChange gets all of them.",
                ),
                api("control", &["SendControl"], Some("SendControl::Fader"), "Fader or Knob."),
                api("unit", &["SendUnit"], Some("SendUnit::Percent"), "Percent or Db."),
                api(
                    "master",
                    &["impl IntoIterator<Item = (&str, f32)>"],
                    None,
                    "One level per column, in a last row.",
                ),
                api(
                    "on_master_change",
                    &["Fn(&str, f32, &mut Window, &mut App)"],
                    None,
                    "Gets the column and its new level.",
                ),
                api(
                    "master_label",
                    &["impl Into<SharedString>"],
                    Some("\"Master\""),
                    "Name of that row.",
                ),
                api(
                    "row_actions",
                    &["Fn(&str, &mut Window, &mut App) -> AnyElement"],
                    None,
                    "Content at the end of a row header. Gets the row id.",
                ),
                api(
                    "on_hidden_change",
                    &["Fn(&str, bool, &mut Window, &mut App)"],
                    None,
                    "Runs when the eye of a column is pressed.",
                ),
            ],
        },
        ApiPart {
            name: "SendRow",
            note: "Made with SendRow::new(id, label).",
            rows: &[
                api("description", &["impl Into<SharedString>"], None, "A line under the name."),
                api("icon", &["IconName"], None, "Icon before the name."),
                api(
                    "level",
                    &["impl Into<MeterValue>"],
                    None,
                    "Level of the source in dB. Adds the meters.",
                ),
                api("muted", &["bool"], Some("false"), "Turns off the sends of the row."),
            ],
        },
        ApiPart {
            name: "SendColumn",
            note: "Made with SendColumn::new(id, label).",
            rows: &[
                api("description", &["impl Into<SharedString>"], None, "A line under the name."),
                api("icon", &["IconName"], None, "Icon before the name."),
                api("hidden", &["bool"], Some("false"), "Collapses the column. The app owns it."),
            ],
        },
        ApiPart {
            name: "SendCell",
            note: "A struct with two public fields.",
            rows: &[
                api("level", &["f32"], Some("0.0"), "Level in the unit of the matrix."),
                api("on", &["bool"], Some("false"), "Whether the send is on."),
            ],
        },
        ApiPart {
            name: "SendValues",
            note: "Made with SendValues::new(). A send that is not set is off at 0.",
            rows: &[
                api("get", &["&str", "&str"], None, "Returns the send of a row and a column."),
                api(
                    "set",
                    &["impl Into<SharedString>", "impl Into<SharedString>", "SendCell"],
                    None,
                    "Sets the send of a row and a column.",
                ),
            ],
        },
    ],
    donts: &["Use it for more than about eight columns.", "Show an eye button that does nothing: handle the hidden change."],
    dos: &["Keep the switch even at level 0, so a send can be muted without losing its level.", "Name the table with label."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/send_matrix/sources_to_mixes.rs"),
            text: "Source levels add meters, master adds a last row, and the app owns which columns are hidden.",
            title: "Sources to mixes",
            tsx: include_str!("../../../../examples/send_matrix/sources_to_mixes.tsx"),
            view: sources_to_mixes::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/send_matrix/knobs_in_decibels.rs"),
            text: "SendControl::Knob is more compact. SendUnit::Db runs from -60 to 6.",
            title: "Knobs in decibels",
            tsx: include_str!("../../../../examples/send_matrix/knobs_in_decibels.tsx"),
            view: knobs_in_decibels::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/send_matrix/mute_a_source_from_its_row.rs"),
            text: "row_actions adds a control to each row. A muted row turns its sends off.",
            title: "Mute a source from its row",
            tsx: include_str!("../../../../examples/send_matrix/mute_a_source_from_its_row.tsx"),
            view: mute_a_source_from_its_row::example,
        },
    ],
    instead: &[
        ("ChannelStrip", "One mix, with a strip for each source."),
        ("Table", "Rows of data to read or sort."),
        ("Fader", "A single send."),
    ],
    keyboard: &[
        key(
            &["Tab"],
            "Moves through the eye buttons, then row by row: the row's actions, then each level and switch. The level of an off or muted send is skipped.",
        ),
        key(&["Up", "Right"], "Raises the focused level by one step."),
        key(&["Down", "Left"], "Lowers the focused level by one step."),
        key(&["PageUp", "PageDown"], "Moves ten steps."),
        key(&["Home", "End"], "Goes to the lowest or highest level."),
        key(&["Enter", "Space"], "Presses the focused switch or eye button."),
    ],
    mouse: &[
        mouse(&["Drag"], "", "Moves a level: along a fader, or up and down on a knob."),
        mouse(&["Shift+Drag"], "", "Moves ten times slower, for fine control."),
        mouse(&["Double click"], "", "Puts a fader at 0, and a knob at its lowest level."),
        mouse(&["Scroll up", "Scroll down"], "", "Raises or lowers a focused knob by five steps."),
        mouse(&["Shift+Scroll"], "", "Moves by one step instead of five."),
    ],
    name: "send_matrix",
    playground: Some(playground::view),
    summary: "A routing grid: sources in rows, mixes in columns, and one send with a level and a switch in each cell.",
};
