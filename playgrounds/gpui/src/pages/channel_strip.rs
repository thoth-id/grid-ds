use super::knob::{Bench, bench};
use super::meter::levels;
use super::{matrix, still};
use gpui::{AnyView, App, IntoElement, Window, div, prelude::*};
use grid_gpui::ChannelStrip;

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
    super::Tab { label: "Lengths", view: lengths },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    bench(
        |page, handle, window, _| {
            let l = levels(5, 1.2, window);
            let channels = [
                ("Voice", "voice", [l[0] - 4.0; 2], -4.0, 0.0, false),
                ("Guitar", "guitar", [l[1], l[2]], -10.0, 0.0, false),
                ("Tambourine", "tambourine", [l[3] - 6.0, l[2] - 6.0], -16.0, -30.0, true),
                ("Track", "track", [l[4] + 8.0; 2], 2.0, 25.0, false),
            ];

            div().flex().children(channels.into_iter().enumerate().map(
                |(index, (label, key, level, volume, pan, muted))| {
                    let (volume_key, pan_key, mute_key, solo_key) = (
                        format!("{key}-volume"),
                        format!("{key}-pan"),
                        format!("{key}-mute"),
                        format!("{key}-solo"),
                    );
                    let strip = ChannelStrip::new(key, label)
                        .joined(index > 0)
                        .volume(page.number(&volume_key, volume))
                        .pan(page.number(&pan_key, pan))
                        .muted(page.flag(&mute_key, muted))
                        .solo(page.flag(&solo_key, false))
                        .on_volume_change(Bench::store(handle, &volume_key))
                        .on_pan_change(Bench::store(handle, &pan_key))
                        .on_muted_change(Bench::store_flag(handle, &mute_key))
                        .on_solo_change(Bench::store_flag(handle, &solo_key));

                    if level[0] == level[1] {
                        strip.level(level[0])
                    } else {
                        strip.level(level)
                    }
                },
            ))
        },
        cx,
    )
}

fn strip(id: (&'static str, usize)) -> ChannelStrip {
    ChannelStrip::new(id, "Guitar")
        .level([-18.0, -24.0])
        .volume(-6.0)
        .pan(0.0)
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["default", "muted", "solo", "disabled"], &["strip"], cx, |_, state| {
                let strip = strip(("state", state));

                match state {
                    1 => strip.muted(true),
                    2 => strip.solo(true),
                    3 => strip.disabled(true),
                    _ => strip,
                }
                .into_any_element()
            })
        },
        cx,
    )
}

fn lengths(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["120", "160", "220"], &["strip"], cx, |_, length| {
                strip(("length", length))
                    .length([120.0, 160.0, 220.0][length])
                    .into_any_element()
            })
        },
        cx,
    )
}
