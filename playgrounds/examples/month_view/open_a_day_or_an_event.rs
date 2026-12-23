use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, DateTime, MonthView, ScheduleEvent, tokens};

struct OpenADayOrAnEvent {
    message: String,
}

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| OpenADayOrAnEvent {
        message: "Press a day number or an event.".into(),
    })
    .into()
}

impl Render for OpenADayOrAnEvent {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (day, event) = (cx.entity(), cx.entity());
        let month = MonthView::new("open-a-day")
            .date(Date::parse("2026-03-01").expect("the example date is valid"))
            .events([
                ScheduleEvent::new("e1", "Paulo Mendes", at("2026-03-04T09:00")),
                ScheduleEvent::new("e2", "Ana Lima", at("2026-03-18T10:00")),
            ])
            .now(at("2026-03-18T12:00"))
            .on_day_click(move |date, _, cx| {
                let message = format!("Day {date}");

                day.update(cx, |page, cx| {
                    page.message = message;
                    cx.notify();
                })
            })
            .on_select(move |chosen, _, cx| {
                let message = format!("Opened {}", chosen.title);

                event.update(cx, |page, cx| {
                    page.message = message;
                    cx.notify();
                })
            });

        div()
            .id("open-a-day-box")
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .h(px(600.0))
            .overflow_y_scroll()
            .child(month)
            .child(self.message.clone())
    }
}
