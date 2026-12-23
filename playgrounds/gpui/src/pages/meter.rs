use super::{column, labelled, matrix, noise, row, still, tick};
use gpui::{AnyView, App, IntoElement, Window, prelude::*, px};
use grid_gpui::{Meter, MeterUnit, Orientation, PeakStyle, tokens};

/// Moving levels in dBFS, the same curves as the React preview, redrawn every frame.
pub fn levels(count: usize, speed: f32, window: &mut Window) -> Vec<f32> {
    let Some(step) = tick(window) else {
        return (0..count)
            .map(|index| -22.0 + 12.0 * (1.0 + index as f32 * 1.3).sin())
            .collect();
    };
    let t = step * 0.08;

    (0..count)
        .map(|index| {
            let i = index as f32;
            let base = -22.0
                + 14.0 * (t * speed * (1.0 + i * 0.37) + i).sin()
                + 6.0 * (t * speed * 3.1 + i * 2.0).sin();
            let burst = if (t * 0.9 + i * 1.7).sin() > 0.92 { 12.0 } else { 0.0 };
            let noise = (noise(step, i) - 0.5) * 5.0;

            (base + burst + noise).clamp(-60.0, 0.0)
        })
        .collect()
}

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
    super::Tab { label: "Units", view: units },
    super::Tab { label: "Levels", view: levels_tab },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |window, cx| {
            let l = levels(7, 1.3, window);

            row()
                .items_start()
                .gap(tokens::SPACE_6)
                .child(labelled("Mono", Meter::new("mono").value(l[0]).label("Mic level"), cx))
                .child(labelled(
                    "Stereo",
                    Meter::new("stereo")
                        .value([l[1], l[2]])
                        .labels(true)
                        .label("Master level"),
                    cx,
                ))
                .child(labelled(
                    "Linear 0..1",
                    Meter::new("linear")
                        .unit(MeterUnit::Linear)
                        .value((l[3] + 60.0) / 60.0)
                        .segments(16)
                        .length(120.0)
                        .label("Input"),
                    cx,
                ))
                .child(labelled(
                    "Tick + clip",
                    Meter::new("tick")
                        .value([l[6] + 14.0, l[1] + 10.0])
                        .labels(true)
                        .peak_style(PeakStyle::Tick)
                        .clip(true)
                        .label("Tambourine level"),
                    cx,
                ))
                .child(
                    column()
                        .gap(px(16.0))
                        .child(labelled(
                            "Horizontal mono",
                            Meter::new("h-mono")
                                .orientation(Orientation::Horizontal)
                                .value(l[4])
                                .label("System level"),
                            cx,
                        ))
                        .child(labelled(
                            "Horizontal stereo",
                            Meter::new("h-stereo")
                                .orientation(Orientation::Horizontal)
                                .value([l[5], l[2]])
                                .labels(true)
                                .thickness(8.0)
                                .label("Music level"),
                            cx,
                        ))
                        .child(labelled(
                            "Static, no peak",
                            Meter::new("h-static")
                                .orientation(Orientation::Horizontal)
                                .value(-6.0)
                                .peak(false)
                                .length(120.0)
                                .label("Voice level"),
                            cx,
                        )),
                )
        },
        cx,
    )
}

fn orientation(index: usize) -> Orientation {
    if index == 0 { Orientation::Vertical } else { Orientation::Horizontal }
}

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["mono", "stereo"], &["vertical", "horizontal"], cx, |row, channels| {
                let meter = Meter::new(("layout", row * 2 + channels))
                    .orientation(orientation(row))
                    .label("Level");

                if channels == 0 {
                    meter.value(-18.0)
                } else {
                    meter.value([-18.0, -24.0]).labels(true)
                }
                .into_any_element()
            })
        },
        cx,
    )
}

fn units(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["db", "linear"], &["vertical", "horizontal"], cx, |row, unit| {
                let meter = Meter::new(("unit", row * 2 + unit))
                    .orientation(orientation(row))
                    .label("Level");

                if unit == 0 {
                    meter.value(-18.0)
                } else {
                    meter.unit(MeterUnit::Linear).value(0.6)
                }
                .into_any_element()
            })
        },
        cx,
    )
}

fn levels_tab(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["-30 dB", "-12 dB", "-3 dB", "0 dB"], &["clip off", "clip on"], cx, |row, level| {
                Meter::new(("level", row * 4 + level))
                    .value([-30.0, -12.0, -3.0, 0.0][level])
                    .clip(row == 1)
                    .label("Level")
                    .into_any_element()
            })
        },
        cx,
    )
}
