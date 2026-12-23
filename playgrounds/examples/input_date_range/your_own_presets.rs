use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, DateRange, DateRangePreset, InputDateRange, tokens};

/// The sprints the app offers, each with its first and last day.
fn presets() -> Vec<DateRangePreset> {
    [
        ("This sprint", (2026, 12, 14), (2026, 12, 25)),
        ("Last sprint", (2026, 11, 30), (2026, 12, 11)),
    ]
    .into_iter()
    .filter_map(|(label, start, end)| {
        let start = Date::new(start.0, start.1, start.2)?;
        let end = Date::new(end.0, end.1, end.2)?;

        Some(DateRangePreset::new(label, DateRange { start, end }))
    })
    .collect()
}

struct YourOwnPresets {
    sprint: Option<DateRange>,
    vacation: Option<DateRange>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| YourOwnPresets {
        sprint: None,
        vacation: None,
    })
    .into()
}

impl Render for YourOwnPresets {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(320.0))
            .child(
                InputDateRange::new("sprint")
                    .label("Sprint")
                    .presets(presets())
                    .value(self.sprint)
                    .on_value_change(cx.listener(|view, value: &Option<DateRange>, _, cx| {
                        view.sprint = *value;
                        cx.notify();
                    })),
            )
            .child(
                InputDateRange::new("vacation")
                    .label("Vacation")
                    .show_presets(false)
                    .value(self.vacation)
                    .on_value_change(cx.listener(|view, value: &Option<DateRange>, _, cx| {
                        view.vacation = *value;
                        cx.notify();
                    })),
            )
    }
}
