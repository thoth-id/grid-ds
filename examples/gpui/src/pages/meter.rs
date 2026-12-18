use super::bar_chart::caption;
use super::{column, noise, row, still, tick};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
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

fn labelled(text: &'static str, meter: impl IntoElement, cx: &App) -> Div {
    div().child(caption(text, cx)).child(meter)
}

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
