use super::knob::{Bench, bench};
use super::meter::levels;
use super::{column, matrix, row, still};
use gpui::{AnyView, App, IntoElement, Window, div, prelude::*, px};
use grid_gpui::{Fader, FaderUnit, Orientation};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Units", view: units },
    super::Tab { label: "States", view: states },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    bench(
        |page, handle, window, _| {
            let l = levels(2, 1.1, window);
            let master = page.number("master", -8.0);

            div()
                .flex()
                .flex_wrap()
                .items_start()
                .gap(px(40.0))
                .child(
                    Fader::new("master")
                        .label("Master volume")
                        .value(master)
                        .meter([l[0] + master * 0.5, l[1] + master * 0.5])
                        .on_value_change(Bench::store(handle, "master")),
                )
                .child(
                    Fader::new("mic")
                        .label("Mic volume")
                        .default_value(-3.0)
                        .value(page.number("mic", -3.0))
                        .meter(l[1])
                        .on_value_change(Bench::store(handle, "mic")),
                )
                .child(
                    Fader::new("voice")
                        .label("Voice volume")
                        .default_value(-14.0)
                        .value(page.number("voice", -14.0))
                        .length(140.0)
                        .on_value_change(Bench::store(handle, "voice")),
                )
                .child(
                    column()
                        .gap(px(24.0))
                        .child(
                            Fader::new("monitor")
                                .label("Monitor volume")
                                .orientation(Orientation::Horizontal)
                                .value(page.number("monitor", 0.0))
                                .meter([l[1], l[0]])
                                .on_value_change(Bench::store(handle, "monitor")),
                        )
                        .child(
                            Fader::new("headphones")
                                .label("Headphones volume")
                                .orientation(Orientation::Horizontal)
                                .default_value(-20.0)
                                .value(-20.0)
                                .length(180.0)
                                .disabled(true),
                        ),
                )
                .child(
                    Fader::new("chat")
                        .label("Chat send")
                        .unit(FaderUnit::Percent)
                        .default_value(60.0)
                        .value(page.number("chat", 60.0))
                        .meter(l[0])
                        .on_value_change(Bench::store(handle, "chat")),
                )
                .child(
                    row().w_full().child(
                        Fader::new("stream")
                            .label("Stream send")
                            .unit(FaderUnit::Percent)
                            .orientation(Orientation::Horizontal)
                            .default_value(35.0)
                            .value(page.number("stream", 35.0))
                            .length(180.0)
                            .on_value_change(Bench::store(handle, "stream")),
                    ),
                )
        },
        cx,
    )
}

fn orientation(index: usize) -> Orientation {
    if index == 0 { Orientation::Vertical } else { Orientation::Horizontal }
}

fn volume(id: (&'static str, usize), index: usize) -> Fader {
    Fader::new(id)
        .label("Volume")
        .orientation(orientation(index))
        .when(index == 1, |fader| fader.length(140.0))
}

fn units(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["db", "percent"], &["vertical", "horizontal"], cx, |row, unit| {
                let fader = volume(("unit", row * 2 + unit), row);

                if unit == 0 {
                    fader.value(-6.0)
                } else {
                    fader.unit(FaderUnit::Percent).value(60.0)
                }
                .into_any_element()
            })
        },
        cx,
    )
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["default", "meter", "disabled"], &["vertical", "horizontal"], cx, |row, state| {
                let fader = volume(("state", row * 3 + state), row).value(-6.0);

                match state {
                    1 => fader.meter([-20.0, -26.0]),
                    2 => fader.disabled(true),
                    _ => fader,
                }
                .into_any_element()
            })
        },
        cx,
    )
}
