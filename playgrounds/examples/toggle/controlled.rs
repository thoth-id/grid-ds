use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{IconName, Toggle, tokens};

struct View {
    grid_lines: bool,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| View { grid_lines: true }).into()
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let status = if self.grid_lines {
            "Grid lines are shown"
        } else {
            "Grid lines are hidden"
        };

        div()
            .flex()
            .items_center()
            .gap(tokens::SPACE_3)
            .child(
                Toggle::new("grid-lines", "Grid lines")
                    .icon(IconName::Table)
                    .pressed(self.grid_lines)
                    .on_pressed_change(move |pressed, _, cx| {
                        view.update(cx, |view, cx| {
                            view.grid_lines = pressed;
                            cx.notify();
                        })
                    }),
            )
            .child(status)
    }
}
