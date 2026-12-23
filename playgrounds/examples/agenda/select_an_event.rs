use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*, px};
use grid_gpui::{Agenda, DateTime, ScheduleEvent, tokens};

struct SelectAnEvent {
    opened: SharedString,
}

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| SelectAnEvent {
        opened: "nothing".into(),
    })
    .into()
}

impl Render for SelectAnEvent {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let events = [
            ScheduleEvent::new("e1", "Paulo Mendes", at("2026-03-16T09:00"))
                .end(at("2026-03-16T09:30"))
                .location("Room 1"),
            ScheduleEvent::new("e2", "Ana Beatriz Lima", at("2026-03-16T10:00"))
                .end(at("2026-03-16T11:00"))
                .location("Room 2"),
            ScheduleEvent::new("e3", "João Pereira", at("2026-03-17T09:00"))
                .end(at("2026-03-17T10:00"))
                .location("Room 1"),
        ];
        let agenda = Agenda::new("select")
            .events(events)
            .on_select(move |event, _, cx| {
                let title = event.title.clone();

                view.update(cx, |page, cx| {
                    page.opened = title;
                    cx.notify();
                })
            });

        div()
            .id("select-an-event")
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .h(px(320.0))
            .overflow_y_scroll()
            .child(agenda)
            .child(format!("Opened: {}", self.opened))
    }
}
