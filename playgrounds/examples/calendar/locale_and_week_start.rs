use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{Calendar, Date, Language, Weekday};

struct LocaleAndWeekStart {
    day: Option<Date>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| LocaleAndWeekStart {
        day: Date::new(2026, 12, 18),
    })
    .into()
}

impl Render for LocaleAndWeekStart {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        Calendar::new("locale")
            .locale(Language::PtBr)
            .week_start(Weekday::Monday)
            .value(self.day)
            .on_value_change(cx.listener(|view, value: &Date, _, cx| {
                view.day = Some(*value);
                cx.notify();
            }))
    }
}
