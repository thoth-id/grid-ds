use super::bar_chart::caption;
use super::knob::{Bench, bench};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{XyPad, XyValue};

fn labelled(text: &'static str, pad: XyPad, cx: &App) -> Div {
    div().child(caption(text, cx)).child(pad)
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    bench(
        |page, handle, _, cx| {
            let (store_x, store_y) = (Bench::store(handle, "vocal-x"), Bench::store(handle, "vocal-y"));
            let (surdo_x, surdo_y) = (Bench::store(handle, "surdo-x"), Bench::store(handle, "surdo-y"));

            div()
                .flex()
                .flex_wrap()
                .items_start()
                .gap(px(24.0))
                .child(labelled(
                    "Backing vocal: pan and reverb send",
                    XyPad::new("vocal")
                        .value(XyValue {
                            x: page.number("vocal-x", -30.0),
                            y: page.number("vocal-y", 25.0),
                        })
                        .x_label("Pan")
                        .y_label("Reverb")
                        .label("Backing vocal pan and reverb send")
                        .on_value_change(move |value, window, cx| {
                            store_x(value.x, window, cx);
                            store_y(value.y, window, cx);
                        }),
                    cx,
                ))
                .child(labelled(
                    "Bass drum: pan and delay, smaller",
                    XyPad::new("surdo")
                        .default_value(XyValue { x: 50.0, y: 60.0 })
                        .value(XyValue {
                            x: page.number("surdo-x", 50.0),
                            y: page.number("surdo-y", 60.0),
                        })
                        .size(140.0)
                        .x_label("Pan")
                        .y_label("Delay")
                        .step(5.0)
                        .label("Bass drum pan and delay send")
                        .on_value_change(move |value, window, cx| {
                            surdo_x(value.x, window, cx);
                            surdo_y(value.y, window, cx);
                        }),
                    cx,
                ))
                .child(labelled(
                    "Disabled",
                    XyPad::new("disabled")
                        .size(140.0)
                        .value(XyValue { x: 0.0, y: 0.0 })
                        .disabled(true),
                    cx,
                ))
        },
        cx,
    )
}
