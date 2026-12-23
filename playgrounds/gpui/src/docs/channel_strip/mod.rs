#[path = "../../../../examples/channel_strip/a_mixer.rs"]
mod a_mixer;
mod playground;
#[path = "../../../../examples/channel_strip/solo_mutes_the_others.rs"]
mod solo_mutes_the_others;
#[path = "../../../../examples/channel_strip/without_a_meter.rs"]
mod without_a_meter;

use super::{ApiPart, Doc, Example, api, key, mouse};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "ChannelStrip",
            note: "Made with ChannelStrip::new(id, label). The app owns every value.",
            rows: &[
                api(
                    "level",
                    &["impl Into<MeterValue>"],
                    None,
                    "Level of the meter beside the fader, in dB.",
                ),
                api("volume", &["f32"], Some("0.0"), "Fader value in dB."),
                api(
                    "on_volume_change",
                    &["Fn(f32, &mut Window, &mut App)"],
                    None,
                    "Gets the new fader value.",
                ),
                api("pan", &["f32"], Some("0.0"), "Pan from -100 to 100."),
                api(
                    "on_pan_change",
                    &["Fn(f32, &mut Window, &mut App)"],
                    None,
                    "Gets the new pan.",
                ),
                api("muted", &["bool"], Some("false"), "Presses Mute and dims the fader."),
                api(
                    "on_muted_change",
                    &["Fn(bool, &mut Window, &mut App)"],
                    None,
                    "Runs when Mute is pressed.",
                ),
                api("solo", &["bool"], Some("false"), "Presses Solo."),
                api(
                    "on_solo_change",
                    &["Fn(bool, &mut Window, &mut App)"],
                    None,
                    "Runs when Solo is pressed.",
                ),
                api("length", &["f32"], Some("160.0"), "Length of the fader in px."),
                api("disabled", &["bool"], Some("false"), "Turns off every control."),
                api(
                    "joined",
                    &["bool"],
                    Some("false"),
                    "Shares its left border with the strip before it. React does it by itself.",
                ),
            ],
        },
    ],
    donts: &["Nest strips in cards. The strip has its own border.", "Expect Mute to silence the audio. The app does that."],
    dos: &["Lay out four to eight strips in one row.", "Scroll the row on a small screen."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/channel_strip/a_mixer.rs"),
            text: "Strips side by side share their borders. The row scrolls on a small screen.",
            title: "A mixer",
            tsx: include_str!("../../../../examples/channel_strip/a_mixer.tsx"),
            view: a_mixer::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/channel_strip/solo_mutes_the_others.rs"),
            text: "Muting is controlled, so solo can mute every other channel. A silenced channel ignores Mute. The app silences the audio.",
            title: "Solo mutes the others",
            tsx: include_str!("../../../../examples/channel_strip/solo_mutes_the_others.tsx"),
            view: solo_mutes_the_others::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/channel_strip/without_a_meter.rs"),
            text: "Leave level out when there is nothing to meter. length sets the fader, and disabled turns off every control.",
            title: "Without a meter",
            tsx: include_str!("../../../../examples/channel_strip/without_a_meter.tsx"),
            view: without_a_meter::example,
        },
    ],
    instead: &[
        ("Fader", "One level, without pan, mute or solo."),
        ("SendMatrix", "Sends from many sources to many mixes."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves through pan, fader, Mute and Solo."),
        key(&["Up", "Right"], "Raises the pan or the volume by one step."),
        key(&["Down", "Left"], "Lowers the pan or the volume by one step."),
        key(&["PageUp", "PageDown"], "Moves ten steps."),
        key(&["Home", "End"], "Goes to the lowest or highest value."),
        key(&["Enter", "Space"], "Presses the focused Mute or Solo."),
    ],
    mouse: &[
        mouse(&["Double click"], "", "Puts the pan at the centre, or the volume at 0 dB."),
        mouse(&["Drag"], "", "Moves the knob or the fader cap."),
        mouse(&["Shift+Drag"], "", "Moves ten times slower, for fine control."),
        mouse(
            &["Scroll up", "Scroll down"],
            "",
            "Raises or lowers the focused pan knob by five steps.",
        ),
        mouse(&["Shift+Scroll"], "", "Moves by one step instead of five."),
    ],
    name: "channel_strip",
    playground: Some(playground::view),
    summary: "One mixer channel: name, pan knob, fader with its meter, and Mute and Solo.",
};
