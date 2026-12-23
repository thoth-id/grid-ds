use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{IconName, TileItem, TilePicker};

struct Sources {
    value: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Sources {
        value: vec!["microphone".into()],
    })
    .into()
}

impl Render for Sources {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let picker = TilePicker::new("sources")
            .label("Sources to record")
            .aspect(3.0)
            .columns(3)
            .multiple(true)
            .items([
                TileItem::new("microphone", "Microphone").icon(IconName::Mic),
                TileItem::new("camera", "Camera").icon(IconName::Videocam),
                TileItem::new("screen", "Screen").icon(IconName::ScreenShare),
            ])
            .value(self.value.clone())
            .on_value_change(move |value, _, cx| {
                view.update(cx, |sources, cx| {
                    sources.value = value.to_vec();
                    cx.notify();
                })
            });

        div().w_full().max_w(px(560.0)).child(picker)
    }
}
