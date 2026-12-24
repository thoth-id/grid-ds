use super::knob::{Bench, bench};
use super::example_shortcuts::PAD;
use super::{caption, matrix, row_block, stack, still};
use gpui::{AnyView, App, ElementId, IntoElement, Window, div, prelude::*, px};
use grid_gpui::{Group, GroupLayout, IconName, Pad, ShortcutsExt, tokens};

const PADS: [(&str, &str, &str, &str, IconName, bool); 4] = [
    ("applause", "Applause", "Q", "0:06", IconName::VolumeUp, false),
    ("drum", "Drum roll", "W", "0:04", IconName::MusicNote, false),
    ("rimshot", "Rimshot", "E", "0:02", IconName::GraphicEq, false),
    ("airhorn", "Air horn", "R", "0:03", IconName::Campaign, true),
];

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
    super::Tab { label: "Grids", view: grids },
];

fn pad_grid(id: impl Into<ElementId>, label: &'static str) -> Group {
    Group::new(id).label(label).layout(GroupLayout::Grid)
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["default", "selected", "active", "disabled"], &["plain", "shortcut"], cx, |row, col| {
                let pad = Pad::new(("state", row * 4 + col), "Applause")
                    .icon(IconName::VolumeUp)
                    .selected(col == 1)
                    .active(col == 2)
                    .progress(if col == 2 { 42.0 } else { 0.0 })
                    .disabled(col == 3)
                    .on_trigger(|_, _| {});
                let pad = if row == 1 { pad.shortcut("Q").meta("0:06") } else { pad };

                div()
                    .w(px(170.0))
                    .child(pad_grid(("sample", row * 4 + col), "Sample").min_width(px(150.0)).pads([pad]))
                    .into_any_element()
            })
        },
        cx,
    )
}

fn grids(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let names = ["Intro", "Interview", "Screen share", "Break", "Outro", "Q and A"];

            [("Min width 120", 120.0), ("Min width 200", 200.0)].iter().enumerate().fold(
                stack(),
                |stack, (grid, (text, min_width))| {
                    stack.child(row_block(
                        text,
                        div().w(px(640.0)).child(
                            pad_grid(("scenes", grid), "Scenes").min_width(px(*min_width)).pads(
                                names.iter().enumerate().map(|(index, name)| {
                                    Pad::new(("scene", grid * 10 + index), *name)
                                        .icon(IconName::Videocam)
                                        .on_trigger(|_, _| {})
                                }),
                            ),
                        ),
                        cx,
                    ))
                },
            )
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    bench(
        |page, handle, window, cx| {
            let selected = page.number("selected", 0.0) as usize;
            let playing = page.number("playing", 1.0) as i32;

            // The page takes focus when nothing has it. Its keys come from the catalog in
            // `example_shortcuts.rs` and trigger the pad like a click, unless focus is elsewhere
            // (such as the search field).
            let focus = window.use_state(cx, |_, cx| cx.focus_handle()).read(cx).clone();
            let press = |index: i32| {
                let trigger = Bench::store(handle, "playing");

                move |window: &mut Window, cx: &mut App| {
                    trigger(if playing == index { -1.0 } else { index as f32 }, window, cx)
                }
            };

            if window.focused(cx).is_none() {
                focus.focus(window, cx);
            }

            div()
                .key_context(PAD)
                .track_focus(&focus)
                .on_shortcut("pad.applause", press(0))
                .on_shortcut("pad.drum", press(1))
                .on_shortcut("pad.rimshot", press(2))
                .flex()
                .flex_col()
                .gap(tokens::SPACE_4)
                .child(
                    div()
                        .child(caption(
                            "Soundboard: click or press a key to play, right-click or Shift+Enter to select",
                            cx,
                        ))
                        .child(pad_grid("soundboard", "Soundboard").pads(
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
                        .child(pad_grid("scenes", "Scenes").min_width(px(150.0)).pads(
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
