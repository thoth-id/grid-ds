use super::{matrix, row, size, still};
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, prelude::*};
use grid_gpui::{IconName, Size, Toggle};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Sizes", view: sizes },
    super::Tab { label: "States", view: states },
];

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["sm", "md", "lg"], &["off", "on", "icon"], cx, |row, col| {
                if row == 2 {
                    Toggle::new(("size", row * 3 + col), "Compact list")
                        .icon(IconName::Menu)
                        .icon_only(true)
                        .size(size(col))
                        .into_any_element()
                } else {
                    Toggle::new(("size", row * 3 + col), "Archived")
                        .size(size(col))
                        .pressed(row == 1)
                        .into_any_element()
                }
            })
        },
        cx,
    )
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["off", "on", "disabled"], &["text", "icon"], cx, |row, col| {
                let (id, label) = (("state", row * 3 + col), if row == 0 { "Archived" } else { "Compact list" });
                let toggle = Toggle::new(id, label).pressed(col == 1).disabled(col == 2);

                if row == 1 { toggle.icon(IconName::Menu).icon_only(true) } else { toggle }.into_any_element()
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        archived: true,
        compact: false,
        small: true,
    })
    .into()
}

struct Page {
    archived: bool,
    compact: bool,
    small: bool,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let (compact, small) = (page.clone(), page.clone());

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
            .child(
                Toggle::new("small", "Small")
                    .size(Size::Sm)
                    .pressed(self.small)
                    .on_pressed_change(move |pressed, _, cx| {
                        small.update(cx, |page, cx| {
                            page.small = pressed;
                            cx.notify();
                        })
                    }),
            )
            .child(Toggle::new("disabled", "Disabled").disabled(true))
    }
}
