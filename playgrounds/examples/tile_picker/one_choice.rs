use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{IconName, TileItem, TilePicker};

struct WindowPicker {
    value: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| WindowPicker {
        value: vec!["editor".into()],
    })
    .into()
}

impl Render for WindowPicker {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let picker = TilePicker::new("window")
            .label("Window to share")
            .columns(3)
            .items([
                TileItem::new("browser", "Browser")
                    .description("Grid docs")
                    .icon(IconName::Web),
                TileItem::new("editor", "Editor")
                    .description("main.rs")
                    .icon(IconName::Code),
                TileItem::new("terminal", "Terminal")
                    .description("zsh")
                    .icon(IconName::Terminal)
                    .disabled(true),
            ])
            .value(self.value.clone())
            .on_value_change(move |value, _, cx| {
                view.update(cx, |picker, cx| {
                    picker.value = value.to_vec();
                    cx.notify();
                })
            });

        div().w_full().max_w(px(560.0)).child(picker)
    }
}
