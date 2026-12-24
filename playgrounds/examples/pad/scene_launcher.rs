use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Group, GroupLayout, IconName, Pad, tokens};

struct Scenes {
    last: &'static str,
    selected: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Scenes {
        last: "none",
        selected: "Intro",
    })
    .into()
}

impl Render for Scenes {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let pads = ["Intro", "Interview", "Screen share"].map(|scene| {
            let (selecting, starting) = (cx.entity(), cx.entity());

            Pad::new(scene, scene)
                .icon(IconName::Videocam)
                .selected(self.selected == scene)
                .on_select(move |_, cx| {
                    selecting.update(cx, |scenes, cx| {
                        scenes.selected = scene;
                        cx.notify();
                    })
                })
                .on_trigger(move |_, cx| {
                    starting.update(cx, |scenes, cx| {
                        scenes.last = scene;
                        cx.notify();
                    })
                })
        });
        let outro = Pad::new("outro", "Outro")
            .icon(IconName::Videocam)
            .disabled(true);

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_2)
            .w_full()
            .max_w(px(680.0))
            .child(
                Group::new("scenes")
                    .label("Scenes")
                    .layout(GroupLayout::Grid)
                    .min_width(px(160.0))
                    .pads(pads.into_iter().chain([outro])),
            )
            .child(format!(
                "Selected: {}. Last started: {}.",
                self.selected, self.last
            ))
    }
}
