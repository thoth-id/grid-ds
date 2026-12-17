use super::column;
use super::schedule_support::{at, day, status_line};
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, ParentElement, Render, SharedString, Window,
};
use grid_gpui::{
    DayView, Language, ScheduleEvent, ScheduleResource, ScheduleSlot, Strings, Tone,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    Strings::new(Language::PtBr).apply(cx);

    cx.new(|_| Page {
        events: events(),
        last: "Arraste um compromisso para outro profissional ou horário.".into(),
    })
    .into()
}

struct Page {
    events: Vec<ScheduleEvent>,
    last: SharedString,
}

fn events() -> Vec<ScheduleEvent> {
    let camila = |event: ScheduleEvent| event.resource_id("camila").location("Sala 1");
    let andre = |event: ScheduleEvent| event.resource_id("andre").location("Sala 2");
    let marina = |event: ScheduleEvent| event.resource_id("marina").location("Sala de fisioterapia");

    vec![
        camila(ScheduleEvent::new("d1", "Luiza Martins", at(16, 9, 0)).end(at(16, 9, 45))),
        camila(ScheduleEvent::new("d2", "Paulo Mendes", at(16, 10, 15)).end(at(16, 11, 0))),
        camila(ScheduleEvent::new("d3", "Helena Barros", at(16, 11, 30)).end(at(16, 12, 30)).tone(Tone::Danger)),
        andre(ScheduleEvent::new("d4", "Fernanda Costa", at(16, 9, 30)).end(at(16, 10, 30)).tone(Tone::Warning)),
        andre(ScheduleEvent::new("d5", "Renato Dias", at(16, 10, 0)).end(at(16, 10, 30))),
        andre(ScheduleEvent::new("d6", "Carlos Eduardo", at(16, 11, 0)).end(at(16, 12, 0))),
        marina(ScheduleEvent::new("d7", "Patrícia Nunes", at(16, 9, 0)).end(at(16, 10, 0))),
        marina(ScheduleEvent::new("d8", "Marcelo Tavares", at(16, 13, 0)).end(at(16, 14, 30))),
    ]
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (slot, create, change, select) = (cx.entity(), cx.entity(), cx.entity(), cx.entity());

        column()
            .child(status_line(&self.last, cx))
            .child(
                DayView::new("day")
                    .events(self.events.clone())
                    .resources([
                        ScheduleResource::new("camila", "Dra. Camila Rocha").sub("Dermatologia"),
                        ScheduleResource::new("andre", "Dr. André Souza").sub("Clínica geral"),
                        ScheduleResource::new("marina", "Marina Alves").sub("Fisioterapia"),
                    ])
                    .date(day(16))
                    .now(at(16, 10, 20))
                    .start_hour(9)
                    .end_hour(15)
                    .slot(ScheduleSlot::Quarter)
                    .work_start(9)
                    .work_end(13)
                    .on_slot_click(move |start, resource, _, cx| {
                        let text = format!("slot {start} {}", resource.map_or("", |id| id.as_ref()));

                        slot.update(cx, |page, cx| {
                            page.last = text.into();
                            cx.notify();
                        });
                    })
                    .on_create(move |range, _, cx| {
                        let text = format!(
                            "create {} {} {}",
                            range.start,
                            range.end,
                            range.resource_id.as_ref().map_or("", |id| id.as_ref())
                        );

                        create.update(cx, |page, cx| {
                            page.last = text.into();
                            cx.notify();
                        });
                    })
                    .on_event_change(move |event, new, _, cx| {
                        let (id, new) = (event.id.clone(), new.clone());

                        change.update(cx, |page, cx| {
                            page.last = format!(
                                "change {id} {} {} {}",
                                new.start,
                                new.end,
                                new.resource_id.as_ref().map_or("", |id| id.as_ref())
                            )
                            .into();

                            if let Some(event) = page.events.iter_mut().find(|event| event.id == id) {
                                event.start = new.start;
                                event.end = Some(new.end);
                                event.resource_id = new.resource_id;
                            }

                            cx.notify();
                        });
                    })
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
