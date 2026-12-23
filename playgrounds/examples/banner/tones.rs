use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{
    Banner, BannerContent, BannerTone, SegmentedControl, SegmentedControlItem, tokens,
};

const TONES: [(&str, &str, BannerTone); 4] = [
    ("neutral", "Neutral", BannerTone::Neutral),
    ("info", "Info", BannerTone::Info),
    ("warning", "Warning", BannerTone::Warning),
    ("danger", "Danger", BannerTone::Danger),
];

struct Tones {
    tone: usize,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Tones { tone: 0 }).into()
}

impl Render for Tones {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let (value, _, tone) = TONES[self.tone];
        let picker = SegmentedControl::new("tone")
            .label("Tone")
            .items(TONES.map(|(value, label, _)| SegmentedControlItem::new(value, label)))
            .value(value)
            .on_value_change(move |value, _, cx| {
                view.update(cx, |view, cx| {
                    view.tone = TONES
                        .iter()
                        .position(|(name, ..)| *name == value.as_ref())
                        .unwrap_or_default();
                    cx.notify();
                })
            });

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_3)
            .w_full()
            .child(div().flex().justify_center().child(picker))
            .child(
                Banner::new("maintenance")
                    .tone(tone)
                    .child(BannerContent::new("The system will be down on Sunday.")),
            )
    }
}
