use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{IconName, Size, Toggle, tokens};

struct Marks {
    pressed: [bool; 3],
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Marks {
        pressed: [true, false, false],
    })
    .into()
}

impl Render for Marks {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let items = [
            ("favourite", "Favourite", IconName::Favorite, Size::Md),
            ("notifications", "Notifications", IconName::Notifications, Size::Sm),
            ("lock", "Lock", IconName::Lock, Size::Lg),
        ];
        let toggles = items.into_iter().enumerate().map(|(index, item)| {
            let (id, label, icon, size) = item;
            let view = cx.entity();

            Toggle::new(id, label)
                .icon(icon)
                .icon_only(true)
                .size(size)
                .pressed(self.pressed[index])
                .on_pressed_change(move |pressed, _, cx| {
                    view.update(cx, |marks, cx| {
                        marks.pressed[index] = pressed;
                        cx.notify();
                    })
                })
        });

        div()
            .flex()
            .items_center()
            .gap(tokens::SPACE_3)
            .children(toggles)
    }
}
