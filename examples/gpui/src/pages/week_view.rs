use super::schedule_support::{at, day, opened, pane, span, status_line, week_events, when};
use super::{column, row, still};
use gpui::{
    AnyView, App, AppContext, Context, Div, IntoElement, ParentElement, Render, SharedString, Window, px,
};
use grid_gpui::{
    ScheduleEvent, ScheduleSlot, Weekday, WeekView,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Slots", view: slots_tab },
    super::Tab { label: "Days", view: days_tab },
    super::Tab { label: "Options", view: options_tab },
];

const WORK_WEEK: [Weekday; 5] = [
    Weekday::Monday,
    Weekday::Tuesday,
    Weekday::Wednesday,
    Weekday::Thursday,
    Weekday::Friday,
];

/// A week grid of the specimen tabs, as high as its box.
fn grid(id: &'static str) -> WeekView {
    WeekView::new(id)
        .events(week_events())
        .date(day(16))
        .now(at(16, 10, 20))
        .week_start(Weekday::Monday)
        .start_hour(8)
        .end_hour(17)
        .height(px(318.0))
}

fn pane_of(caption: &'static str, grid: WeekView, cx: &App) -> Div {
    pane(caption, 840.0, 320.0, grid, cx)
}

fn slots_tab(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            row()
                .child(pane_of("15 minutes", grid("quarter").slot(ScheduleSlot::Quarter), cx))
                .child(pane_of("30 minutes", grid("half").slot(ScheduleSlot::Half), cx))
                .child(pane_of("60 minutes", grid("hour").slot(ScheduleSlot::Hour), cx))
        },
        cx,
    )
}

fn days_tab(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            row()
                .child(pane_of(
                    "Week starts on Sunday",
                    grid("sunday").week_start(Weekday::Sunday).work_days(WORK_WEEK),
                    cx,
                ))
                .child(pane_of(
                    "Week starts on Monday",
                    grid("monday").week_start(Weekday::Monday).work_days(WORK_WEEK),
                    cx,
                ))
                .child(pane_of(
                    "Six work days",
                    grid("six").week_start(Weekday::Monday).work_days(WORK_WEEK.into_iter().chain([Weekday::Saturday])),
                    cx,
                ))
        },
        cx,
    )
}

fn options_tab(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            row()
                .child(pane_of(
                    "Work hours 10 to 14",
                    grid("work").work_start(10).work_end(14).work_days(WORK_WEEK),
                    cx,
                ))
                .child(pane_of("All-day row", grid("all-day").all_day_row(true).work_days(WORK_WEEK), cx))
                .child(pane_of("Read only", grid("read-only").read_only(true).work_days(WORK_WEEK), cx))
        },
        cx,
    )
}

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
