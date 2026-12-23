use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Knob, KnobLayout, KnobSize, tokens};

const CHANNELS: [(&str, &str); 2] = [("Voice", "Voice level"), ("Music", "Music level")];

struct InlineInARow {
    levels: [f32; 2],
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| InlineInARow {
        levels: [70.0, 45.0],
    })
    .into()
}

impl Render for InlineInARow {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let rows = CHANNELS
            .into_iter()
            .enumerate()
            .map(|(index, (name, label))| {
                let view = view.clone();
                let knob = Knob::new(label)
                    .aria_label(label)
                    .layout(KnobLayout::Inline)
                    .size(KnobSize::Sm)
                    .default_value([70.0, 45.0][index])
                    .value(self.levels[index])
                    .format(|value| format!("{value}%").into())
                    .on_value_change(move |value, _, cx| {
                        view.update(cx, |page, cx| {
                            page.levels[index] = value;
                            cx.notify();
                        })
                    });

                div()
                    .flex()
                    .items_center()
                    .gap(tokens::SPACE_3)
                    .child(div().w(px(56.0)).child(name))
                    .child(knob)
            });

        div().flex().flex_col().gap(tokens::SPACE_3).children(rows)
    }
}
