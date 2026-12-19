use super::bar_chart::caption;
use super::knob::{Bench, bench};
use gpui::{AnyView, App, KeyDownEvent, Window, div, prelude::*, px};
use grid_gpui::{IconName, Pad, PadGrid, ignores_shortcut, tokens};

const PADS: [(&str, &str, &str, &str, IconName, bool); 4] = [
    ("applause", "Applause", "Q", "0:06", IconName::VolumeUp, false),
    ("drum", "Drum roll", "W", "0:04", IconName::MusicNote, false),
    ("rimshot", "Rimshot", "E", "0:02", IconName::GraphicEq, false),
    ("airhorn", "Air horn", "R", "0:03", IconName::Campaign, true),
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    bench(
        |page, handle, window, cx| {
            let selected = page.number("selected", 0.0) as usize;
            let playing = page.number("playing", 1.0) as i32;

            // Grid does not bind keys: the page takes focus when nothing has it, and
            // triggers the pad of a pressed key like a click, unless focus is elsewhere
            // (such as the search field).
            let focus = window.use_state(cx, |_, cx| cx.focus_handle()).read(cx).clone();
            let trigger = Bench::store(handle, "playing");
            let focus_handle = focus.clone();

            if window.focused(cx).is_none() {
                focus.focus(window, cx);
            }

            div()
                .track_focus(&focus)
                .on_key_down(move |event: &KeyDownEvent, window, cx| {
                    let stroke = &event.keystroke;

                    if !focus_handle.contains_focused(window, cx) || stroke.modifiers.shift || ignores_shortcut(event, window) {
                        return;
                    }

                    let pressed = PADS.iter().position(|(_, _, key, _, _, disabled)| {
                        !disabled && key.eq_ignore_ascii_case(&stroke.key)
                    });

                    if let Some(index) = pressed {
                        trigger(if playing == index as i32 { -1.0 } else { index as f32 }, window, cx);
                    }
                })
                .flex()
                .flex_col()
                .gap(tokens::SPACE_4)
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
