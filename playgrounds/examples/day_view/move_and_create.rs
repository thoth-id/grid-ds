use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, DateTime, DayView, ScheduleEvent, ScheduleResource, tokens};

struct MoveAndCreate {
    events: Vec<ScheduleEvent>,
    message: String,
}

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

fn to_time(value: DateTime) -> String {
    format!("{:02}:{:02}", value.time.hour, value.time.minute)
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| MoveAndCreate {
        events: vec![
            ScheduleEvent::new("e1", "Paulo Mendes", at("2026-03-16T09:00"))
                .end(at("2026-03-16T10:00"))
                .resource_id("camila"),
            ScheduleEvent::new("e2", "Ana Lima", at("2026-03-16T10:00"))
                .end(at("2026-03-16T11:00"))
                .resource_id("andre"),
        ],
        message: "Drag an event, or drag over empty slots.".into(),
    })
    .into()
}

impl Render for MoveAndCreate {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (create, change, select, slot) =
            (cx.entity(), cx.entity(), cx.entity(), cx.entity());
        let calendar = DayView::new("move-and-create")
            .date(Date::parse("2026-03-16").expect("the example date is valid"))
            .end_hour(13)
            .events(self.events.clone())
            .height(px(360.0))
            .now(at("2026-03-16T08:30"))
            .resources([
                ScheduleResource::new("camila", "Dr. Camila"),
                ScheduleResource::new("andre", "Dr. André"),
            ])
            .on_create(move |range, _, cx| {
                create.update(cx, |page, cx| {
                    let id = format!("new-{}", page.events.len());
                    let mut event =
                        ScheduleEvent::new(id, "New booking", range.start).end(range.end);

                    event.resource_id = range.resource_id.clone();
                    page.events.push(event);
                    page.message =
                        format!("Created {} to {}", to_time(range.start), to_time(range.end));
                    cx.notify();
                })
            })
            .on_event_change(move |event, moved, _, cx| {
                change.update(cx, |page, cx| {
                    if let Some(item) = page.events.iter_mut().find(|item| item.id == event.id) {
                        item.start = moved.start;
                        item.end = Some(moved.end);
                        item.resource_id = moved.resource_id.clone();
                    }

                    page.message = format!("{} moved to {}", event.title, to_time(moved.start));
                    cx.notify();
                })
            })
            .on_select(move |event, _, cx| {
                select.update(cx, |page, cx| {
                    page.message = format!("Opened {}", event.title);
                    cx.notify();
                })
            })
            .on_slot_click(move |start, _, _, cx| {
                slot.update(cx, |page, cx| {
                    page.message = format!("Empty slot at {}", to_time(*start));
                    cx.notify();
                })
            });

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .child(calendar)
            .child(self.message.clone())
    }
}
