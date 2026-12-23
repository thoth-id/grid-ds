use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::InputColor;

struct PickAColour {
    colour: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| PickAColour {
        colour: "#1f5fbf".into(),
    })
    .into()
}

impl Render for PickAColour {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let field = InputColor::new("label-colour")
            .label("Label colour")
            .hint("Used on the tags of this project.")
            .value(self.colour.clone())
            .on_value_change(move |colour, _, cx| {
                view.update(cx, |view, cx| {
                    view.colour = colour.clone();
                    cx.notify();
                })
            });

        div().w_full().max_w(px(300.0)).child(field)
    }
}
