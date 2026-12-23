#[path = "../../../../examples/transport/a_running_clock.rs"]
mod a_running_clock;
mod playground;
#[path = "../../../../examples/transport/record.rs"]
mod record;
#[path = "../../../../examples/transport/sizes.rs"]
mod sizes;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Transport",
            note: "Made with Transport::new(id). The app owns playing, recording and looping.",
            rows: &[
                api("playing", &["bool"], Some("false"), "Shows Pause in place of Play."),
                api(
                    "on_playing_change",
                    &["Fn(bool, &mut Window, &mut App)"],
                    None,
                    "Gets true on Play, and false on Pause or Stop.",
                ),
                api("on_stop", &["Fn(&mut Window, &mut App)"], None, "Runs when Stop is pressed."),
                api("recording", &["bool"], Some("false"), "Presses Record."),
                api(
                    "on_recording_change",
                    &["Fn(bool, &mut Window, &mut App)"],
                    None,
                    "Gets the state of Record. Stop sends false.",
                ),
                api("looping", &["bool"], Some("false"), "Presses Loop. React: loop."),
                api(
                    "on_loop_change",
                    &["Fn(bool, &mut Window, &mut App)"],
                    None,
                    "Gets the state of Loop.",
                ),
                api("on_back", &["Fn(&mut Window, &mut App)"], None, "Runs when Back is pressed."),
                api(
                    "on_forward",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when Forward is pressed.",
                ),
                api(
                    "controls",
                    &["impl IntoIterator<Item = TransportControl>"],
                    Some("all"),
                    "Back, Record, Forward and Loop.",
                ),
                api("time", &["f32"], None, "Position in seconds. Shows the readout."),
                api("duration", &["f32"], None, "Length in seconds, so a long take shows hours."),
                api("size", &["Size"], Some("Size::Md"), "Height of the buttons."),
                api("disabled", &["bool"], Some("false"), "Turns off every button."),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    Some("\"Transport\""),
                    "Names the group.",
                ),
            ],
        },
    ],
    donts: &["Leave Back or Forward without a handler.", "Give two transports on a page the same name."],
    dos: &["Drive time from the audio clock.", "Hide Record with controls when the app cannot record."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/transport/a_running_clock.rs"),
            text: "time shows the readout. The app drives it from its audio clock, and Stop rewinds it.",
            title: "A running clock",
            tsx: include_str!("../../../../examples/transport/a_running_clock.tsx"),
            view: a_running_clock::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/transport/record.rs"),
            text: "Record is danger only while recording. controls picks the optional buttons.",
            title: "Record",
            tsx: include_str!("../../../../examples/transport/record.tsx"),
            view: record::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/transport/sizes.rs"),
            text: "sm, md and lg. Give each transport its own name when there are several.",
            title: "Sizes",
            tsx: include_str!("../../../../examples/transport/sizes.tsx"),
            view: sizes::example,
        },
    ],
    instead: &[
        ("Button", "A single action."),
        ("ToggleGroup", "A choice between options."),
        ("Waveform", "Seeking in a recording."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves through the buttons."),
        key(&["Enter", "Space"], "Presses the focused button."),
    ],
    mouse: &[],
    name: "transport",
    playground: Some(playground::view),
    summary: "Joined play, stop, record, loop and skip buttons, with an optional time readout.",
};
