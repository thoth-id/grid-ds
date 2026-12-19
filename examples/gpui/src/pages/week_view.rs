use super::column;
use super::schedule_support::{at, day, opened, span, status_line, week_events, when};
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, ParentElement, Render, SharedString, Window,
};
use grid_gpui::{
    ScheduleEvent, ScheduleSlot, Weekday, WeekView,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        events: week_events(),
        last: "Click a free slot, drag to create, or move and resize an appointment.".into(),
        next: 100,
    })
    .into()
}

struct Page {
    events: Vec<ScheduleEvent>,
    last: SharedString,
    next: u32,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (slot, create, change, select) = (cx.entity(), cx.entity(), cx.entity(), cx.entity());

        column()
            .child(status_line(&self.last, cx))
            .child(
                WeekView::new("week")
                    .events(self.events.clone())
                    .date(day(16))
                    .now(at(16, 10, 20))
                    .week_start(Weekday::Monday)
                    .start_hour(8)
                    .end_hour(19)
                    .slot(ScheduleSlot::Half)
                    .work_start(9)
                    .work_end(17)
                    .work_days([
                        Weekday::Monday,
                        Weekday::Tuesday,
                        Weekday::Wednesday,
                        Weekday::Thursday,
                        Weekday::Friday,
                        Weekday::Saturday,
                    ])
                    .on_slot_click(move |start, _, _, cx| {
                        let text = format!("Free slot: {}", when(*start));

                        slot.update(cx, |page, cx| {
                            page.last = text.into();
                            cx.notify();
                        });
                    })
                    .on_create(move |range, _, cx| {
                        let (start, end) = (range.start, range.end);

                        create.update(cx, |page, cx| {
                            page.last = format!("New appointment: {}", span(start, end)).into();
                            page.next += 1;
                            page.events.push(
                                ScheduleEvent::new(format!("n{}", page.next), "New slot", start).end(end),
                            );
                            cx.notify();
                        });
                    })
                    .on_event_change(move |event, new, _, cx| {
                        let (id, title, new) = (event.id.clone(), event.title.clone(), new.clone());

                        change.update(cx, |page, cx| {
                            page.last = format!("Moved {title}: {}", span(new.start, new.end)).into();

                            if let Some(event) = page.events.iter_mut().find(|event| event.id == id) {
                                event.start = new.start;
                                event.end = Some(new.end);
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
