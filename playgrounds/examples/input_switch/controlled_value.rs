use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{InputSwitch, tokens};

struct ControlledValue {
    public: bool,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ControlledValue { public: false }).into()
}

impl Render for ControlledValue {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let public_view = cx.entity();
        let note = if self.public {
            "Anyone can see it."
        } else {
            "Only your team can see it."
        };

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputSwitch::new("public")
                    .label("Public profile")
                    .checked(self.public)
                    .on_checked_change(move |checked, _, cx| {
                        public_view.update(cx, |view, cx| {
                            view.public = checked;
                            cx.notify();
                        });
                    }),
            )
            .child(note)
    }
}
