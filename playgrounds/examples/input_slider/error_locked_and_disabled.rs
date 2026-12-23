use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Field, InputSlider, tokens};

struct ErrorLockedAndDisabled {
    opacity: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ErrorLockedAndDisabled {
        opacity: 20.0,
    })
    .into()
}

impl Render for ErrorLockedAndDisabled {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let opacity = InputSlider::new("opacity")
            .label("Opacity")
            .value(self.opacity)
            .on_value_change(move |value, _, cx| {
                view.update(cx, |view, cx| {
                    view.opacity = value;
                    cx.notify();
                })
            });

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .max_w(px(420.0))
            .child(
                Field::new()
                    .error("Keep it at 30 or more.")
                    .child(opacity),
            )
            .child(
                Field::new().hint("Set by your plan.").child(
                    InputSlider::new("quota")
                        .label("Quota")
                        .value(40.0)
                        .locked(true),
                ),
            )
            .child(
                InputSlider::new("contrast")
                    .label("Contrast")
                    .value(70.0)
                    .disabled(true),
            )
    }
}
