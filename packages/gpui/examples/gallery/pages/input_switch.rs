use super::row;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, prelude::*, px};
use grid_gpui::InputSwitch;

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        notifications: true,
        dark: false,
    })
    .into()
}

struct Page {
    notifications: bool,
    dark: bool,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let notifications = page.clone();
        let dark = page;

        row()
            .gap(px(32.0))
            .child(
                InputSwitch::new("notifications")
                    .label("Notifications")
                    .checked(self.notifications)
                    .on_checked_change(move |checked, _, cx| {
                        notifications.update(cx, |page, cx| {
                            page.notifications = checked;
                            cx.notify();
                        })
                    }),
            )
            .child(
                InputSwitch::new("dark")
                    .label("Dark mode")
                    .checked(self.dark)
                    .on_checked_change(move |checked, _, cx| {
                        dark.update(cx, |page, cx| {
                            page.dark = checked;
                            cx.notify();
                        })
                    }),
            )
            .child(
                InputSwitch::new("managed")
                    .label("Managed by admin")
                    .checked(true)
                    .locked(true),
            )
            .child(
                InputSwitch::new("beta")
                    .label("Beta features")
                    .disabled(true),
            )
    }
}
