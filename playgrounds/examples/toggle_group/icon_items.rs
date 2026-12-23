use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window};
use grid_gpui::{IconName, Size, ToggleGroup, ToggleGroupItem};

struct Sources {
    value: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Sources {
        value: vec!["mic".into()],
    })
    .into()
}

impl Render for Sources {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let item = |value, label, icon| {
            ToggleGroupItem::new(value, label)
                .icon(icon)
                .icon_only(true)
        };

        ToggleGroup::new("sources")
            .label("Sources")
            .size(Size::Sm)
            .items([
                item("mic", "Microphone", IconName::Mic),
                item("camera", "Camera", IconName::Videocam),
                item("screen", "Screen", IconName::ScreenShare),
            ])
            .value(self.value.clone())
            .on_value_change(move |value, _, cx| {
                view.update(cx, |sources, cx| {
                    sources.value = value.to_vec();
                    cx.notify();
                })
            })
    }
}
