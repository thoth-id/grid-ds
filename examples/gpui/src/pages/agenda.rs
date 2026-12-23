use super::schedule_support::{at, day, opened, status_line};
use super::{captioned, column, row, still};
use gpui::{
    AnyElement, AnyView, App, AppContext, Context, IntoElement, ParentElement, Render, SharedString, Window,
    Styled, div, px,
};
use grid_gpui::{Agenda, ScheduleEvent, ScheduleResource, Tone};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Resources", view: resources_tab },
    super::Tab { label: "Range", view: range_tab },
];

fn pros() -> [ScheduleResource; 3] {
    [
        ScheduleResource::new("camila", "Dr. Camila Rocha"),
        ScheduleResource::new("andre", "Dr. André Souza"),
        ScheduleResource::new("marina", "Marina Alves"),
    ]
}

fn specimen(id: &'static str) -> Agenda {
    Agenda::new(id).events(events()).date(day(16))
}

fn framed(agenda: Agenda) -> AnyElement {
    div().w(px(600.0)).child(agenda).into_any_element()
}

fn resources_tab(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            row()
                .child(captioned("Without resources", cx, [framed(specimen("none").page_size(6))]))
                .child(captioned(
                    "With resources",
                    cx,
                    [framed(specimen("with").resources(pros()).page_size(6))],
                ))
        },
        cx,
    )
}

fn range_tab(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            row()
                .child(captioned(
                    "The next 2 days",
                    cx,
                    [framed(specimen("two-days").resources(pros()).days(2))],
                ))
                .child(captioned(
                    "Everything, 4 a page",
                    cx,
                    [framed(specimen("all").resources(pros()).page_size(4))],
                ))
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        last: "Click an appointment to open it.".into(),
    })
    .into()
}

struct Page {
    last: SharedString,
}

fn events() -> Vec<ScheduleEvent> {
    let camila = |event: ScheduleEvent| event.resource_id("camila").location("Room 1");
    let andre = |event: ScheduleEvent| event.resource_id("andre").location("Room 2");
    let marina = |event: ScheduleEvent| event.resource_id("marina").location("Physiotherapy room");

    vec![
        camila(ScheduleEvent::new("a1", "Luiza Martins", at(16, 8, 30)).end(at(16, 9, 0))),
        andre(ScheduleEvent::new("a2", "Carlos Eduardo", at(16, 11, 0)).end(at(16, 12, 0))),
        camila(ScheduleEvent::new("a3", "Helena Barros", at(16, 11, 30)).end(at(16, 12, 30)).tone(Tone::Danger)),
        andre(ScheduleEvent::new("a4", "Sofia Ramos", at(16, 14, 0)).end(at(16, 15, 30)).tone(Tone::Warning)),
        andre(ScheduleEvent::new("a5", "Gabriel Nunes", at(17, 9, 0)).end(at(17, 9, 30))),
        camila(ScheduleEvent::new("a6", "Patrícia Moura", at(17, 15, 0)).end(at(17, 16, 0))),
        ScheduleEvent::new("a7", "Team training", at(18, 0, 0)).end(at(18, 0, 0)).all_day(true),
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
                    ScheduleResource::new("camila", "Dr. Camila Rocha"),
                    ScheduleResource::new("andre", "Dr. André Souza"),
                    ScheduleResource::new("marina", "Marina Alves"),
                ])
                .date(day(16))
                .page_size(6)
                .on_select(move |event, _, cx| {
                    let text = opened(event);

                    select.update(cx, |page, cx| {
                        page.last = text.into();
                        cx.notify();
                    });
                }),
        )
    }
}
