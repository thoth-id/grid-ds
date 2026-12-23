use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Agenda, Date, DateTime, ScheduleEvent, ScheduleToolbar, ScheduleView, tokens};

struct AgendaPages {
    date: Date,
}

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| AgendaPages {
        date: at("2026-03-16").date,
    })
    .into()
}

impl Render for AgendaPages {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let toolbar = ScheduleToolbar::new("pages-toolbar")
            .agenda_days(7)
            .date(self.date)
            .now(at("2026-03-16T08:00"))
            .view(ScheduleView::Agenda)
            .views([ScheduleView::Agenda])
            .on_date_change(move |date, _, cx| {
                let date = *date;

                view.update(cx, |page, cx| {
                    page.date = date;
                    cx.notify();
                })
            });
        let agenda = Agenda::new("pages-agenda").date(self.date).days(7).events([
            ScheduleEvent::new("e1", "Paulo Mendes", at("2026-03-16T09:00")),
            ScheduleEvent::new("e2", "Ana Lima", at("2026-03-19T11:00")),
            ScheduleEvent::new("e3", "Renato Dias", at("2026-03-24T10:00")),
        ]);

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_3)
            .w_full()
            .child(toolbar)
            .child(
                div()
                    .id("pages-box")
                    .h(px(240.0))
                    .overflow_y_scroll()
                    .child(agenda),
            )
    }
}
