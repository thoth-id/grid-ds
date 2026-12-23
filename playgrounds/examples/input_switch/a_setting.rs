use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{InputSwitch, tokens};

struct ASetting {
    email: bool,
    summary: bool,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ASetting {
        email: true,
        summary: false,
    })
    .into()
}

impl Render for ASetting {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let email_view = cx.entity();
        let summary_view = cx.entity();

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputSwitch::new("email")
                    .label("Email notifications")
                    .checked(self.email)
                    .on_checked_change(move |checked, _, cx| {
                        email_view.update(cx, |view, cx| {
                            view.email = checked;
                            cx.notify();
                        });
                    }),
            )
            .child(
                InputSwitch::new("summary")
                    .label("Weekly summary")
                    .checked(self.summary)
                    .on_checked_change(move |checked, _, cx| {
                        summary_view.update(cx, |view, cx| {
                            view.summary = checked;
                            cx.notify();
                        });
                    }),
            )
    }
}
