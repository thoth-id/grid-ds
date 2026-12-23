use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{InputColor, tokens};

const PRESETS: [&str; 4] = ["#c62828", "#9a4a00", "#157030", "#1f5fbf"];

struct YourOwnSwatches {
    colour: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| YourOwnSwatches {
        colour: PRESETS[0].into(),
    })
    .into()
}

impl Render for YourOwnSwatches {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let field = InputColor::new("chart-line")
            .label("Chart line")
            .presets(PRESETS)
            .value(self.colour.clone())
            .on_value_change(move |colour, _, cx| {
                view.update(cx, |view, cx| {
                    view.colour = colour.clone();
                    cx.notify();
                })
            });

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .max_w(px(300.0))
            .child(field)
            .child(format!("Saved: {}", self.colour))
    }
}
