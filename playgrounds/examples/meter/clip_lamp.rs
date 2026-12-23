use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Button, Meter, PeakStyle, tokens};

struct ClipLamp {
    is_loud: bool,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ClipLamp { is_loud: false }).into()
}

impl Render for ClipLamp {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let meter = Meter::new("input")
            .label("Input level")
            .clip(true)
            .peak_style(PeakStyle::Tick)
            .value(if self.is_loud { 0.0 } else { -14.0 });
        let text = if self.is_loud {
            "Lower the input"
        } else {
            "Overload the input"
        };
        let toggle = Button::new("overload", text).on_click(move |_, _, cx| {
            view.update(cx, |page, cx| {
                page.is_loud = !page.is_loud;
                cx.notify();
            })
        });

        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(tokens::SPACE_4)
            .child(meter)
            .child(toggle)
    }
}
