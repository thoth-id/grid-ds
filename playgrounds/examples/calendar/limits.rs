use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{Calendar, Date};

struct Limits {
    day: Option<Date>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Limits {
        day: Date::new(2026, 12, 18),
    })
    .into()
}

impl Render for Limits {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let mut calendar = Calendar::new("limits")
            .value(self.day)
            .on_value_change(cx.listener(|view, value: &Date, _, cx| {
                view.day = Some(*value);
                cx.notify();
            }));

        if let (Some(first), Some(last)) = (Date::new(2026, 12, 10), Date::new(2026, 12, 24)) {
            calendar = calendar.min(first).max(last);
        }

        calendar
    }
}
