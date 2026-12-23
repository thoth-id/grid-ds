use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, DateRange, InputDateRange};

struct Limits {
    stay: Option<DateRange>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let stay = Date::new(2026, 12, 14)
        .zip(Date::new(2026, 12, 18))
        .map(|(start, end)| DateRange { start, end });

    cx.new(|_| Limits { stay }).into()
}

impl Render for Limits {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let mut field = InputDateRange::new("stay")
            .label("Stay")
            .show_presets(false)
            .hint("Between December 10 and 24.")
            .value(self.stay)
            .on_value_change(cx.listener(|view, value: &Option<DateRange>, _, cx| {
                view.stay = *value;
                cx.notify();
            }));

        if let (Some(first), Some(last)) = (Date::new(2026, 12, 10), Date::new(2026, 12, 24)) {
            field = field.min(first).max(last);
        }

        div().w(px(320.0)).child(field)
    }
}
