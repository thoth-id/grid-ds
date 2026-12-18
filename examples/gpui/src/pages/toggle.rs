use super::row;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, prelude::*};
use grid_gpui::{IconName, Size, Toggle};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        archived: true,
        compact: false,
    })
    .into()
}

struct Page {
    archived: bool,
    compact: bool,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let compact = page.clone();

        row()
            .child(
                Toggle::new("archived", "Show archived")
                    .pressed(self.archived)
                    .on_pressed_change(move |pressed, _, cx| {
                        page.update(cx, |page, cx| {
                            page.archived = pressed;
                            cx.notify();
                        })
                    }),
            )
            .child(
                Toggle::new("compact", "Compact list")
                    .icon(IconName::Menu)
                    .icon_only(true)
                    .pressed(self.compact)
                    .on_pressed_change(move |pressed, _, cx| {
                        compact.update(cx, |page, cx| {
                            page.compact = pressed;
                            cx.notify();
                        })
                    }),
            )
            .child(Toggle::new("small", "Small").size(Size::Sm).pressed(true))
            .child(Toggle::new("disabled", "Disabled").disabled(true))
    }
}
