use super::bar_chart::caption;
use super::knob::{Bench, bench};
use gpui::{AnyView, App, Window, div, prelude::*, px};
use grid_gpui::{IconName, Pad, PadGrid, tokens};

const PADS: [(&str, &str, &str, &str, IconName, bool); 4] = [
    ("applause", "Applause", "Q", "0:06", IconName::VolumeUp, false),
    ("drum", "Drum roll", "W", "0:04", IconName::MusicNote, false),
    ("rimshot", "Rimshot", "E", "0:02", IconName::GraphicEq, false),
    ("airhorn", "Air horn", "R", "0:03", IconName::Campaign, true),
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    bench(
        |page, handle, _, cx| {
            let selected = page.number("selected", 0.0) as usize;
            let playing = page.number("playing", 1.0) as i32;

            div()
                .flex()
                .flex_col()
                .gap(tokens::SPACE_6)
                .child(
                    div()
                        .child(caption(
                            "Soundboard: click or press a key to play, right-click or Shift+Enter to select",
                            cx,
                        ))
                        .child(PadGrid::new("soundboard", "Soundboard").pads(
                            PADS.iter().enumerate().map(|(index, (id, label, key, meta, icon, disabled))| {
                                let (select, trigger) =
                                    (Bench::store(handle, "selected"), Bench::store(handle, "playing"));
                                let is_playing = playing == index as i32;

                                Pad::new(*id, *label)
                                    .shortcut(*key)
                                    .meta(*meta)
                                    .icon(*icon)
                                    .disabled(*disabled)
                                    .active(is_playing)
                                    .progress(if is_playing { 42.0 } else { 0.0 })
                                    .selected(selected == index)
                                    .on_select(move |window, cx| select(index as f32, window, cx))
                                    .on_trigger(move |window, cx| {
                                        trigger(if is_playing { -1.0 } else { index as f32 }, window, cx)
                                    })
                            }),
                        )),
                )
                .child(
                    div()
                        .child(caption("Scene launcher, no shortcuts", cx).text_size(px(12.0)))
                        .child(PadGrid::new("scenes", "Scenes").min_width(150.0).pads(
                            ["Intro", "Interview", "Screen share"].map(|name| {
                                Pad::new(name, name)
                                    .icon(IconName::Videocam)
                                    .on_trigger(|_, _| {})
                            }),
                        )),
                )
        },
        cx,
    )
}
