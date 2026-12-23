use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Knob, KnobSize};

struct Sizes {
    values: [f32; 3],
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Sizes {
        values: [25.0, 50.0, 75.0],
    })
    .into()
}

impl Render for Sizes {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let knobs = [("Low", KnobSize::Sm), ("Mid", KnobSize::Md), ("High", KnobSize::Lg)]
            .into_iter()
            .enumerate()
            .map(|(index, (label, size))| {
                let view = view.clone();

                Knob::new(label)
                    .label(label)
                    .size(size)
                    .default_value([25.0, 50.0, 75.0][index])
                    .value(self.values[index])
                    .on_value_change(move |value, _, cx| {
                        view.update(cx, |page, cx| {
                            page.values[index] = value;
                            cx.notify();
                        })
                    })
            });

        div().flex().items_start().gap(px(32.0)).children(knobs)
    }
}
