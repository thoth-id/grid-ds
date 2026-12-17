use super::still;
use gpui::{AnyView, App, Div, Window, div, point, prelude::*, px};
use grid_gpui::{ActionTone, ActiveTheme, ContextMenu, MenuItem};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    let colors = cx.theme().colors.clone();

    div().child(
        ContextMenu::new("area")
            .default_position(point(px(140.0), px(36.0)))
            .items([
                MenuItem::new("Open"),
                MenuItem::new("Rename").shortcut("F2"),
                MenuItem::separator(),
                MenuItem::new("Delete").tone(ActionTone::Danger),
            ])
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_center()
                    .h(px(190.0))
                    .border_1()
                    .border_dashed()
                    .border_color(colors.line_strong)
                    .text_color(colors.ink_muted)
                    .child("Right-click here"),
            ),
    )
}
