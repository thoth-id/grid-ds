use super::column;
use super::schedule_support::{at, day, status_line};
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, ParentElement, Render, SharedString, Window,
};
use grid_gpui::{Language, MonthView, ScheduleEvent, Strings, Tone, Weekday};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    Strings::new(Language::PtBr).apply(cx);

    cx.new(|_| Page {
        last: "Clique em um dia ou em \"+N mais\".".into(),
    })
    .into()
}

struct Page {
    last: SharedString,
}

fn events() -> Vec<ScheduleEvent> {
    vec![
        ScheduleEvent::new("m1", "Paulo Mendes", at(2, 9, 0)).end(at(2, 9, 30)),
        ScheduleEvent::new("m2", "Ana Beatriz Lima", at(2, 14, 0)).end(at(2, 15, 0)).tone(Tone::Warning),
        ScheduleEvent::new("m3", "João Pereira", at(9, 10, 0)).end(at(9, 11, 0)),
        ScheduleEvent::new("m4", "Fernanda Costa", at(15, 9, 30)).end(at(15, 10, 30)).tone(Tone::Warning),
        ScheduleEvent::new("m5", "Renato Dias", at(15, 11, 0)).end(at(15, 11, 30)),
        ScheduleEvent::new("m6", "Luiza Martins", at(16, 8, 30)).end(at(16, 9, 0)),
        ScheduleEvent::new("m7", "Carlos Eduardo", at(16, 9, 30)).end(at(16, 10, 30)),
        ScheduleEvent::new("m8", "Helena Barros", at(16, 11, 30)).end(at(16, 12, 30)).tone(Tone::Danger),
        ScheduleEvent::new("m9", "Sofia Ramos", at(16, 14, 0)).end(at(16, 15, 30)).tone(Tone::Warning),
        ScheduleEvent::new("m10", "Gabriel Nunes", at(16, 16, 0)).end(at(16, 16, 30)),
        ScheduleEvent::new("m11", "Marcos Vieira", at(18, 10, 0)).end(at(18, 11, 30)),
        ScheduleEvent::new("m12", "Treinamento da equipe", at(18, 0, 0)).end(at(18, 0, 0)).all_day(true),
        ScheduleEvent::new("m13", "Patrícia Moura", at(22, 15, 0)).end(at(22, 16, 0)),
        ScheduleEvent::new("m14", "Plantão de fim de ano", at(24, 0, 0)).end(at(26, 0, 0)).all_day(true),
        ScheduleEvent::new("m15", "Beatriz Campos", at(29, 9, 0)).end(at(29, 10, 0)),
    ]
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (select, click) = (cx.entity(), cx.entity());

        column()
            .child(status_line(&self.last, cx))
            .child(
                MonthView::new("month")
                    .events(events())
                    .date(day(16))
                    .now(at(16, 10, 20))
                    .week_start(Weekday::Sunday)
                    .on_day_click(move |date, _, cx| {
                        let text = format!("day {date}");

                        click.update(cx, |page, cx| {
                            page.last = text.into();
                            cx.notify();
                        });
                    })
                    .on_select(move |event, _, cx| {
                        let text = format!("open {}", event.id);

                        select.update(cx, |page, cx| {
                            page.last = text.into();
                            cx.notify();
                        });
                    }),
            )
    }
}
