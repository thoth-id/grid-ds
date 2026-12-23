use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Agenda, Date, DateTime, ScheduleEvent, tokens};

struct ARangeInPages {
    loads: usize,
}

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ARangeInPages { loads: 0 }).into()
}

impl Render for ARangeInPages {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let events = [
            ScheduleEvent::new("e1", "Last week, not listed", at("2026-03-13T09:00")),
            ScheduleEvent::new("e2", "Paulo Mendes", at("2026-03-16T09:00")),
            ScheduleEvent::new("e3", "Ana Beatriz Lima", at("2026-03-16T10:00")),
            ScheduleEvent::new("e4", "João Pereira", at("2026-03-17T09:00")),
            ScheduleEvent::new("e5", "Fernanda Costa", at("2026-03-18T11:00")),
            ScheduleEvent::new("e6", "Renato Dias", at("2026-03-19T15:00")),
        ];
        let agenda = Agenda::new("pages")
            .date(Date::parse("2026-03-16").expect("the example date is valid"))
            .days(7)
            .events(events)
            .page_size(2)
            .on_load_more(move |_, cx| {
                view.update(cx, |page, cx| {
                    page.loads += 1;
                    cx.notify();
                })
            });

        div()
            .id("a-range-in-pages")
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .h(px(360.0))
            .overflow_y_scroll()
            .child(agenda)
            .child(format!("Load more pressed: {}", self.loads))
    }
}
