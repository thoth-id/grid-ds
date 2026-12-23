use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::InputSlider;

struct ARangeWithAFormat {
    budget: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ARangeWithAFormat { budget: 1800.0 }).into()
}

fn brl(value: f32) -> String {
    let digits = format!("{}", value.round() as i64);
    let mut grouped = String::new();

    for (index, digit) in digits.chars().enumerate() {
        if index > 0 && (digits.len() - index).is_multiple_of(3) {
            grouped.push('.');
        }

        grouped.push(digit);
    }

    format!("R$ {grouped}")
}

impl Render for ARangeWithAFormat {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let slider = InputSlider::new("budget")
            .label("Budget")
            .max(5000.0)
            .step(100.0)
            .value(self.budget)
            .format(|value| brl(value).into())
            .on_value_change(move |value, _, cx| {
                view.update(cx, |view, cx| {
                    view.budget = value;
                    cx.notify();
                })
            });

        div().w_full().max_w(px(420.0)).child(slider)
    }
}
