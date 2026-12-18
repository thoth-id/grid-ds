use super::column;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, prelude::*};
use grid_gpui::{IconName, ToggleGroup, ToggleGroupItem, tokens};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        status: vec!["paid".into(), "due".into()],
        channels: vec!["stereo".into()],
    })
    .into()
}

struct Page {
    status: Vec<SharedString>,
    channels: Vec<SharedString>,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let channels = page.clone();

        column()
            .gap(tokens::SPACE_4)
            .child(
                ToggleGroup::new("status")
                    .label("Status filter")
                    .items([
                        ToggleGroupItem::new("paid", "Paid"),
                        ToggleGroupItem::new("due", "Due"),
                        ToggleGroupItem::new("overdue", "Overdue"),
                        ToggleGroupItem::new("draft", "Draft").disabled(true),
                    ])
                    .value(self.status.clone())
                    .on_value_change(move |value, _, cx| {
                        page.update(cx, |page, cx| {
                            page.status = value.to_vec();
                            cx.notify();
                        })
                    }),
            )
            .child(
                ToggleGroup::new("channels")
                    .label("Channels")
                    .multiple(false)
                    .items([
                        ToggleGroupItem::new("mono", "Mono"),
                        ToggleGroupItem::new("stereo", "Stereo"),
                        ToggleGroupItem::new("surround", "Surround").icon(IconName::Menu),
                    ])
                    .value(self.channels.clone())
                    .on_value_change(move |value, _, cx| {
                        channels.update(cx, |page, cx| {
                            page.channels = value.to_vec();
                            cx.notify();
                        })
                    }),
            )
    }
}
