use super::column;
use super::schedule_support::{at, day, status_line};
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, ParentElement, Render, SharedString, Window,
};
use grid_gpui::{Agenda, Language, ScheduleEvent, ScheduleResource, Strings, Tone};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    Strings::new(Language::PtBr).apply(cx);

    cx.new(|_| Page {
        last: "Clique em um compromisso para abrir.".into(),
    })
    .into()
}

struct Page {
    last: SharedString,
}

fn events() -> Vec<ScheduleEvent> {
    let camila = |event: ScheduleEvent| event.resource_id("camila").location("Sala 1");
    let andre = |event: ScheduleEvent| event.resource_id("andre").location("Sala 2");
    let marina = |event: ScheduleEvent| event.resource_id("marina").location("Sala de fisioterapia");

    vec![
        camila(ScheduleEvent::new("a1", "Luiza Martins", at(16, 8, 30)).end(at(16, 9, 0))),
        andre(ScheduleEvent::new("a2", "Carlos Eduardo", at(16, 11, 0)).end(at(16, 12, 0))),
        camila(ScheduleEvent::new("a3", "Helena Barros", at(16, 11, 30)).end(at(16, 12, 30)).tone(Tone::Danger)),
        andre(ScheduleEvent::new("a4", "Sofia Ramos", at(16, 14, 0)).end(at(16, 15, 30)).tone(Tone::Warning)),
        andre(ScheduleEvent::new("a5", "Gabriel Nunes", at(17, 9, 0)).end(at(17, 9, 30))),
        camila(ScheduleEvent::new("a6", "Patrícia Moura", at(17, 15, 0)).end(at(17, 16, 0))),
        ScheduleEvent::new("a7", "Treinamento da equipe", at(18, 0, 0)).end(at(18, 0, 0)).all_day(true),
        camila(ScheduleEvent::new("a8", "Marcos Vieira", at(18, 10, 0)).end(at(18, 11, 30))),
        andre(ScheduleEvent::new("a9", "Beatriz Campos", at(19, 9, 0)).end(at(19, 10, 0))),
        marina(ScheduleEvent::new("a10", "Patrícia Nunes", at(21, 9, 0)).end(at(21, 10, 0)).tone(Tone::Warning)),
        marina(ScheduleEvent::new("a11", "Marcelo Tavares", at(21, 13, 0)).end(at(21, 14, 30))),
        camila(ScheduleEvent::new("a12", "Ana Beatriz Lima", at(22, 10, 0)).end(at(22, 11, 0))),
    ]
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let select = cx.entity();

        column().child(status_line(&self.last, cx)).child(
            Agenda::new("agenda")
                .events(events())
                .resources([
                    ScheduleResource::new("camila", "Dra. Camila Rocha"),
                    ScheduleResource::new("andre", "Dr. André Souza"),
                    ScheduleResource::new("marina", "Marina Alves"),
                ])
                .date(day(16))
                .page_size(6)
                .on_select(move |event, _, cx| {
                    let id = event.id.clone();

                    select.update(cx, |page, cx| {
                        page.last = format!("open {id}").into();
                        cx.notify();
                    });
                }),
        )
    }
}
