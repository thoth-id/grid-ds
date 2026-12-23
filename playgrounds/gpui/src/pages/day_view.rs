use super::schedule_support::{at, day, opened, pane, span, status_line, when, who};
use super::{column, row, still};
use gpui::{
    AnyView, App, AppContext, Context, Div, IntoElement, ParentElement, Render, SharedString, Window, px,
};
use grid_gpui::{
    DayView, ScheduleEvent, ScheduleResource, ScheduleSlot, Tone,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Resources", view: resources_tab },
    super::Tab { label: "Slots", view: slots_tab },
    super::Tab { label: "Options", view: options_tab },
];

fn plain_events() -> Vec<ScheduleEvent> {
    vec![
        ScheduleEvent::new("p1", "Luiza Martins", at(16, 9, 0)).end(at(16, 9, 45)),
        ScheduleEvent::new("p2", "Paulo Mendes", at(16, 10, 15)).end(at(16, 11, 0)),
        ScheduleEvent::new("p3", "Helena Barros", at(16, 11, 30)).end(at(16, 12, 30)).tone(Tone::Danger),
    ]
}

fn two_events() -> Vec<ScheduleEvent> {
    events()
        .into_iter()
        .filter(|event| event.resource_id.as_ref().map(|id| id.as_ref()) != Some("marina"))
        .collect()
}

fn all_day_events() -> Vec<ScheduleEvent> {
    let mut events = two_events();

    events.push(ScheduleEvent::new("tr", "Team training", at(16, 0, 0)).end(at(16, 0, 0)).all_day(true));
    events
}

fn two_resources() -> Vec<ScheduleResource> {
    vec![
        ScheduleResource::new("camila", "Dr. Camila Rocha"),
        ScheduleResource::new("andre", "Dr. André Souza"),
    ]
}

/// A day grid of the specimen tabs, as high as its box.
fn grid(id: &'static str, events: Vec<ScheduleEvent>) -> DayView {
    DayView::new(id)
        .events(events)
        .date(day(16))
        .now(at(16, 10, 20))
        .height(px(318.0))
}

fn pane_of(caption: &'static str, grid: DayView, cx: &App) -> Div {
    pane(caption, 600.0, 320.0, grid, cx)
}

fn resources_tab(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let hours = |grid: DayView| grid.start_hour(9).end_hour(13);

            row()
                .child(pane_of("No resources", hours(grid("none", plain_events())), cx))
                .child(pane_of(
                    "Two resources",
                    hours(grid("two", two_events()).resources(two_resources())),
                    cx,
                ))
                .child(pane_of(
                    "Three resources with a sub label",
                    hours(grid("three", events()).resources([
                        ScheduleResource::new("camila", "Dr. Camila Rocha").sub("Dermatology"),
                        ScheduleResource::new("andre", "Dr. André Souza").sub("General practice"),
                        ScheduleResource::new("marina", "Marina Alves").sub("Physiotherapy"),
                    ])),
                    cx,
                ))
        },
        cx,
    )
}

fn slots_tab(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let slot = |id: &'static str, slot: ScheduleSlot| {
                grid(id, two_events())
                    .resources(two_resources())
                    .start_hour(9)
                    .end_hour(13)
                    .slot(slot)
            };

            row()
                .child(pane_of("15 minutes", slot("quarter", ScheduleSlot::Quarter), cx))
                .child(pane_of("30 minutes", slot("half", ScheduleSlot::Half), cx))
                .child(pane_of("60 minutes", slot("hour", ScheduleSlot::Hour), cx))
        },
        cx,
    )
}

fn options_tab(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let base = |id: &'static str| {
                grid(id, all_day_events())
                    .resources(two_resources())
                    .start_hour(8)
                    .end_hour(14)
            };

            row()
                .child(pane_of("Work hours 10 to 13", base("work").work_start(10).work_end(13), cx))
                .child(pane_of("All-day row", base("all-day").all_day_row(true), cx))
                .child(pane_of("Read only", base("read-only").read_only(true), cx))
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        events: events(),
        last: "Drag an appointment to another professional or time.".into(),
    })
    .into()
}

struct Page {
    events: Vec<ScheduleEvent>,
    last: SharedString,
}

fn events() -> Vec<ScheduleEvent> {
    let camila = |event: ScheduleEvent| event.resource_id("camila").location("Room 1");
    let andre = |event: ScheduleEvent| event.resource_id("andre").location("Room 2");
    let marina = |event: ScheduleEvent| event.resource_id("marina").location("Physiotherapy room");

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
                        ScheduleResource::new("camila", "Dr. Camila Rocha").sub("Dermatology"),
                        ScheduleResource::new("andre", "Dr. André Souza").sub("General practice"),
                        ScheduleResource::new("marina", "Marina Alves").sub("Physiotherapy"),
                    ])
                    .date(day(16))
                    .now(at(16, 10, 20))
                    .start_hour(9)
                    .end_hour(15)
                    .slot(ScheduleSlot::Quarter)
                    .work_start(9)
                    .work_end(13)
                    .on_slot_click(move |start, resource, _, cx| {
                        let text = format!("Free slot: {}, {}", when(*start), who(resource));

                        slot.update(cx, |page, cx| {
                            page.last = text.into();
                            cx.notify();
                        });
                    })
                    .on_create(move |range, _, cx| {
                        let text = format!(
                            "New appointment: {}, {}",
                            span(range.start, range.end),
                            who(range.resource_id.as_ref())
                        );

                        create.update(cx, |page, cx| {
                            page.last = text.into();
                            cx.notify();
                        });
                    })
                    .on_event_change(move |event, new, _, cx| {
                        let (id, title, new) = (event.id.clone(), event.title.clone(), new.clone());

                        change.update(cx, |page, cx| {
                            page.last = format!(
                                "Moved {title}: {}, {}",
                                span(new.start, new.end),
                                who(new.resource_id.as_ref())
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
                        let text = opened(event);

                        select.update(cx, |page, cx| {
                            page.last = text.into();
                            cx.notify();
                        });
                    }),
            )
    }
}
