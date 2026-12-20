use super::Tone;
use super::icon::Icon;
use super::month_view::{chip, event_chip};
use super::schedule_event::{ScheduleChange, ScheduleEvent, ScheduleSlot};
use super::sortable::{drag_scroll, follow, scroll_by};
use crate::core::dates::{Date, Time};
use crate::core::schedule::{
    Arrow, DateTime, Hours, MIN_SPAN, Span, WorkHours, arrow_target, format_day_short, format_span,
    format_time, layout, off_ranges, segments,
};
use crate::density::Density;
use crate::shared::{scrollbar, tabular};
use crate::strings::{ActiveStrings, Language};
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, Bounds, CursorStyle, ElementId, FocusHandle, FontWeight, IntoElement,
    KeyDownEvent, MouseButton, MouseDownEvent, ParentElement, Pixels, Point, RenderOnce, Role,
    ScrollHandle, SharedString, Window, canvas, div, point, prelude::*, px, relative,
};
use gpui_base::ScrollbarAxis;
use std::cell::RefCell;
use std::collections::HashMap;
use std::ops::Range;
use std::rc::Rc;

type CreateHandler = Rc<dyn Fn(&ScheduleChange, &mut Window, &mut App)>;
type ChangeHandler = Rc<dyn Fn(&ScheduleEvent, &ScheduleChange, &mut Window, &mut App)>;
type SelectHandler = Rc<dyn Fn(&ScheduleEvent, &mut Window, &mut App)>;
type SlotHandler = Rc<dyn Fn(&DateTime, Option<&SharedString>, &mut Window, &mut App)>;
type EventRenderer = Rc<dyn Fn(&ScheduleEvent, &mut Window, &mut App) -> AnyElement>;
type Commit = Rc<dyn Fn(&SharedString, ScheduleChange, &mut Window, &mut App)>;

const GUTTER: Pixels = px(64.0);
const COLUMN_MIN: Pixels = px(104.0);

/// How far the pointer moves before a press becomes a drag.
const DRAG_START: f32 = 5.0;

/// A column of the grid: a day, or a resource on one day.
pub(crate) struct Col {
    /// The name of the column for screen readers.
    pub aria: SharedString,
    pub date: Date,
    pub head: AnyElement,
    pub key: SharedString,
    /// Only events of this resource show in the column.
    pub resource: Option<SharedString>,
}

/// What a week view and a day view share.
#[derive(Default)]
pub(crate) struct GridOptions {
    pub all_day_row: bool,
    pub date: Option<Date>,
    pub end_hour: Option<u32>,
    pub events: Vec<ScheduleEvent>,
    pub height: Option<Pixels>,
    pub label: Option<SharedString>,
    pub language: Option<Language>,
    pub now: Option<DateTime>,
    pub on_create: Option<CreateHandler>,
    pub on_event_change: Option<ChangeHandler>,
    pub on_select: Option<SelectHandler>,
    pub on_slot_click: Option<SlotHandler>,
    pub read_only: bool,
    pub render_event: Option<EventRenderer>,
    pub slot: ScheduleSlot,
    pub start_hour: Option<u32>,
    pub work: WorkHours,
}

/// The builder methods of a time grid, on a struct with an `options` field.
macro_rules! grid_options {
    () => {
        /// Always show the all-day row. It also shows when an event needs it.
        pub fn all_day_row(mut self, all_day_row: bool) -> Self {
            self.options.all_day_row = all_day_row;
            self
        }

        /// Any day of the week or day shown. Default: the day of `now`.
        pub fn date(mut self, date: $crate::Date) -> Self {
            self.options.date = Some(date);
            self
        }

        /// Hour where the grid ends, up to 24. Default 18.
        pub fn end_hour(mut self, end_hour: u32) -> Self {
            self.options.end_hour = Some(end_hour);
            self
        }

        pub fn events(
            mut self,
            events: impl IntoIterator<Item = $crate::components::schedule_event::ScheduleEvent>,
        ) -> Self {
            self.options.events = events.into_iter().collect();
            self
        }

        /// The most the grid is tall; it scrolls and keeps its header. Default: as tall as its
        /// hours.
        pub fn height(mut self, height: gpui::Pixels) -> Self {
            self.options.height = Some(height);
            self
        }

        /// Names the grid for screen readers.
        pub fn label(mut self, label: impl Into<gpui::SharedString>) -> Self {
            self.options.label = Some(label.into());
            self
        }

        /// Sets the language of weekday names and times. Default: the language of the app texts.
        pub fn locale(mut self, language: $crate::Language) -> Self {
            self.options.language = Some(language);
            self
        }

        /// The time of the now line, which is only drawn on today. The standard library has no
        /// local time, so the app gives it, again as time passes; without it the UTC time is used.
        pub fn now(mut self, now: $crate::DateTime) -> Self {
            self.options.now = Some(now);
            self
        }

        /// Runs with the range that was dragged over empty slots, and the resource of its column.
        pub fn on_create(
            mut self,
            handler: impl Fn(&$crate::ScheduleChange, &mut gpui::Window, &mut gpui::App) + 'static,
        ) -> Self {
            self.options.on_create = Some(std::rc::Rc::new(handler));
            self
        }

        /// Runs when an event was moved or resized, with its new time. Update `events` to keep it;
        /// until then the event goes back.
        pub fn on_event_change(
            mut self,
            handler: impl Fn(
                &$crate::ScheduleEvent,
                &$crate::ScheduleChange,
                &mut gpui::Window,
                &mut gpui::App,
            ) + 'static,
        ) -> Self {
            self.options.on_event_change = Some(std::rc::Rc::new(handler));
            self
        }

        /// Runs on a click, Enter or Space on an event.
        pub fn on_select(
            mut self,
            handler: impl Fn(&$crate::ScheduleEvent, &mut gpui::Window, &mut gpui::App) + 'static,
        ) -> Self {
            self.options.on_select = Some(std::rc::Rc::new(handler));
            self
        }

        /// Runs on a click on an empty slot, with the start of the slot and the resource of its
        /// column.
        pub fn on_slot_click(
            mut self,
            handler: impl Fn(
                &$crate::DateTime,
                Option<&gpui::SharedString>,
                &mut gpui::Window,
                &mut gpui::App,
            ) + 'static,
        ) -> Self {
            self.options.on_slot_click = Some(std::rc::Rc::new(handler));
            self
        }

        /// Turns dragging, resizing and slot clicks off. Events can still be opened.
        pub fn read_only(mut self, read_only: bool) -> Self {
            self.options.read_only = read_only;
            self
        }

        /// Replaces the content of an event block.
        pub fn render_event(
            mut self,
            render: impl Fn(
                &$crate::ScheduleEvent,
                &mut gpui::Window,
                &mut gpui::App,
            ) -> gpui::AnyElement
            + 'static,
        ) -> Self {
            self.options.render_event = Some(std::rc::Rc::new(render));
            self
        }

        /// Minutes per slot. Events snap to it. Default `Half`.
        pub fn slot(mut self, slot: $crate::ScheduleSlot) -> Self {
            self.options.slot = slot;
            self
        }

        /// First visible hour. Default 8.
        pub fn start_hour(mut self, start_hour: u32) -> Self {
            self.options.start_hour = Some(start_hour);
            self
        }

        /// The weekdays that are working days. The others are shaded.
        pub fn work_days(mut self, days: impl IntoIterator<Item = $crate::Weekday>) -> Self {
            self.options.work.days = Some(days.into_iter().collect());
            self
        }

        /// Hours outside `work_start` and `work_end` are shaded.
        pub fn work_end(mut self, hour: u32) -> Self {
            self.options.work.end = Some(hour);
            self
        }

        pub fn work_start(mut self, hour: u32) -> Self {
            self.options.work.start = Some(hour);
            self
        }
    };
}

pub(crate) use grid_options;

/// What a pointer press became: creating over empty slots, moving an event, or resizing its end.
#[derive(Clone)]
enum Gesture {
    Create {
        column: usize,
        anchor: i32,
    },
    Move {
        id: SharedString,
        grab: f32,
        minutes: i32,
        resource: Option<SharedString>,
    },
    Resize {
        id: SharedString,
        column: usize,
        start: DateTime,
        resource: Option<SharedString>,
    },
}

/// What the drag would do if it ended now.
#[derive(Clone)]
enum Preview {
    Create {
        column: usize,
        range: Range<i32>,
    },
    Change {
        id: SharedString,
        change: ScheduleChange,
    },
}

#[derive(Clone)]
struct Drag {
    gesture: Gesture,
    press: Point<Pixels>,
    at: Point<Pixels>,
    started: bool,
    preview: Option<Preview>,
}

/// Where the columns are, to turn a pointer position into a time.
struct Geometry {
    bounds: Vec<Bounds<Pixels>>,
    columns: Rc<Vec<(Date, Option<SharedString>)>>,
    hours: Hours,
}

impl Geometry {
    fn minute_at(&self, column: usize, y: Pixels) -> Option<f32> {
        let bounds = self.bounds.get(column)?;

        Some(
            self.hours
                .minute_at(f32::from((y - bounds.top()) / bounds.size.height)),
        )
    }

    fn nearest_column(&self, x: Pixels) -> usize {
        let distance = |bounds: &Bounds<Pixels>| {
            if x < bounds.left() {
                bounds.left() - x
            } else if x > bounds.right() {
                x - bounds.right()
            } else {
                px(0.0)
            }
        };

        self.bounds
            .iter()
            .enumerate()
            .min_by(|(_, a), (_, b)| f32::from(distance(a)).total_cmp(&f32::from(distance(b))))
            .map_or(0, |(index, _)| index)
    }

    fn plan(&self, gesture: &Gesture, at: Point<Pixels>) -> Option<Preview> {
        let hours = &self.hours;

        match gesture {
            Gesture::Create { column, anchor } => {
                let current = hours.floor(self.minute_at(*column, at.y)?);

                Some(Preview::Create {
                    column: *column,
                    range: hours.created(*anchor, current),
                })
            }
            Gesture::Move {
                id,
                grab,
                minutes,
                resource,
                ..
            } => {
                let target = self.nearest_column(at.x);
                let (date, column_resource) = self.columns.get(target)?;
                let start = hours.moved_start(self.minute_at(target, at.y)?, *grab);
                let start = DateTime::on_day(*date, start);

                Some(Preview::Change {
                    id: id.clone(),
                    change: ScheduleChange {
                        start,
                        end: start.add_minutes(i64::from(*minutes)),
                        resource_id: column_resource.clone().or_else(|| resource.clone()),
                    },
                })
            }
            Gesture::Resize {
                id,
                column,
                start,
                resource,
            } => {
                let date = self.columns.get(*column)?.0;
                let end = hours.resized_end(start.minute_of(date), self.minute_at(*column, at.y)?);

                Some(Preview::Change {
                    id: id.clone(),
                    change: ScheduleChange {
                        start: *start,
                        end: DateTime::on_day(date, end),
                        resource_id: resource.clone(),
                    },
                })
            }
        }
    }
}

/// The events of each column in the order the arrow keys walk them.
#[derive(Default)]
struct Nav {
    keys: Vec<Vec<SharedString>>,
    starts: Vec<Vec<i32>>,
}

#[derive(Default)]
struct State {
    active: Option<SharedString>,
    columns: Rc<RefCell<Vec<Bounds<Pixels>>>>,
    drag: Option<Drag>,
    /// The last press turned into a drag, so the click that follows it must not open the event.
    dragged: bool,
    /// The event to focus once the app has moved it.
    focus_event: Option<SharedString>,
    handles: Rc<RefCell<HashMap<SharedString, (SharedString, FocusHandle)>>>,
    horizontal: ScrollHandle,
    /// What a screen reader should read for an event that was just changed.
    message: Option<(SharedString, SharedString)>,
    vertical: ScrollHandle,
}

/// Returns the column header of a day: its weekday and number.
pub(crate) fn day_head(date: Date, today: bool, language: Language, cx: &App) -> AnyElement {
    let colors = &cx.theme().colors;

    div()
        .flex()
        .items_center()
        .gap(tokens::SPACE_2)
        .child(
            div()
                .text_color(colors.ink_muted)
                .child(crate::core::dates::weekday_short(language, date.weekday())),
        )
        .child(
            div()
                .relative()
                .flex()
                .items_center()
                .justify_center()
                .min_w(px(24.0))
                .h(px(24.0))
                .px(tokens::SPACE_1)
                .font_features(tabular())
                .child(date.day.to_string())
                .when(today, |number| {
                    number.child(
                        div()
                            .absolute()
                            .inset_0()
                            .border_1()
                            .border_color(colors.ink),
                    )
                }),
        )
        .into_any_element()
}

/// The time grid of a week view and a day view: columns of hours with events placed at their time.
#[derive(IntoElement)]
pub(crate) struct ScheduleGrid {
    pub cols: Vec<Col>,
    pub id: ElementId,
    pub label: SharedString,
    pub options: GridOptions,
}

fn density_scale(density: Density) -> f32 {
    match density {
        Density::Compact => 0.86,
        Density::Default => 1.0,
        Density::Comfortable => 1.14,
    }
}

impl RenderOnce for ScheduleGrid {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let Self {
            cols,
            id,
            label,
            options,
        } = self;
        let GridOptions {
            all_day_row,
            end_hour,
            events,
            height,
            language,
            now,
            on_create,
            on_event_change,
            on_select,
            on_slot_click,
            read_only,
            render_event,
            slot,
            start_hour,
            work,
            ..
        } = options;
        let language = super::calendar::language(language, cx);
        let now = now.unwrap_or_else(DateTime::now_utc);
        let can_edit = !read_only;
        let hours = Hours {
            range: start_hour.unwrap_or(8) as i32 * 60..end_hour.unwrap_or(18).min(24) as i32 * 60,
            slot: slot.minutes(),
        };
        let theme = cx.theme();
        let colors = theme.colors.clone();
        let density = theme.density;
        let size = density.text_size();
        let per_minute = slot.height() * (60.0 / hours.slot as f32) * density_scale(density) / 60.0;
        let column_height = per_minute * hours.span() as f32;
        let top_of = |minute: i32| per_minute * (minute - hours.range.start) as f32;
        let root_focus = window
            .use_keyed_state((id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let state = window.use_keyed_state((id.clone(), "state"), cx, |_, _| State::default());
        let events = Rc::new(events);
        let column_info: Rc<Vec<(Date, Option<SharedString>)>> = Rc::new(
            cols.iter()
                .map(|col| (col.date, col.resource.clone()))
                .collect(),
        );

        let mut spans: Vec<Span> = events.iter().map(ScheduleEvent::span).collect();
        let mut resources: Vec<Option<SharedString>> = events
            .iter()
            .map(|event| event.resource_id.clone())
            .collect();
        let dragging_id = state
            .read(cx)
            .drag
            .as_ref()
            .and_then(|drag| match &drag.preview {
                Some(Preview::Change { id, change }) if drag.started => {
                    Some((id.clone(), change.clone()))
                }
                _ => None,
            });

        if let Some((moved, change)) = &dragging_id
            && let Some(index) = events.iter().position(|event| &event.id == moved)
        {
            spans[index] = Span::new(change.start, Some(change.end), spans[index].all_day);
            resources[index] = change.resource_id.clone();
        }

        let in_column =
            |index: usize, col: &Col| col.resource.is_none() || resources[index] == col.resource;
        let mut columns_data = Vec::with_capacity(cols.len());

        for col in &cols {
            let mut found = segments(
                &spans,
                |index| in_column(index, col),
                col.date,
                &hours.range,
            );

            layout(&mut found);

            let mut all_day: Vec<usize> = (0..spans.len())
                .filter(|&index| {
                    spans[index].all_day && spans[index].on(col.date) && in_column(index, col)
                })
                .collect();

            all_day.sort_by(|&a, &b| spans[a].order(&spans[b]));
            columns_data.push((found, all_day, off_ranges(col.date, &work, &hours.range)));
        }

        let has_all_day = all_day_row
            || columns_data
                .iter()
                .any(|(_, all_day, _)| !all_day.is_empty());
        let key_of = |index: usize, col: &Col| -> SharedString {
            format!("{}@{}", events[index].id, col.key).into()
        };
        let nav = {
            let mut nav = Nav::default();

            for (col, (found, all_day, _)) in cols.iter().zip(&columns_data) {
                let mut timed: Vec<_> = found.iter().collect();

                timed.sort_by_key(|seg| (seg.start, seg.end));

                let mut keys: Vec<SharedString> =
                    all_day.iter().map(|&index| key_of(index, col)).collect();
                let mut starts = vec![-1; all_day.len()];

                keys.extend(timed.iter().map(|seg| key_of(seg.index, col)));
                starts.extend(timed.iter().map(|seg| seg.start));
                nav.keys.push(keys);
                nav.starts.push(starts);
            }

            nav
        };
        let first_key = nav.keys.iter().find_map(|keys| keys.first().cloned());
        let active = state
            .read(cx)
            .active
            .clone()
            .filter(|key| nav.keys.iter().flatten().any(|known| known == key))
            .or(first_key);
        let nav = Rc::new(nav);

        let handles = state.read(cx).handles.clone();
        let focus_event = state.update(cx, |state, _| state.focus_event.take());

        handles.borrow_mut().clear();

        let commit: Commit = {
            let events = events.clone();
            let state = state.clone();
            let on_change = on_event_change.clone();

            Rc::new(move |event_id, change, window, cx| {
                let Some(index) = events.iter().position(|event| &event.id == event_id) else {
                    return;
                };
                let original = events[index].span();
                let same = original.start == change.start
                    && original.end == change.end
                    && events[index].resource_id == change.resource_id;

                if same {
                    return;
                }

                let when = format!(
                    "{}, {} - {}",
                    format_day_short(change.start.date, language),
                    format_time(change.start.time, language),
                    format_time(change.end.time, language)
                );
                let text = cx.text_with(
                    Text::ScheduleChanged,
                    &[("title", &events[index].title.to_string()), ("when", &when)],
                );

                state.update(cx, |state, cx| {
                    state.focus_event = Some(event_id.clone());
                    state.message = Some((event_id.clone(), text));
                    cx.notify();
                });

                if let Some(on_change) = &on_change {
                    on_change(&events[index], &change, window, cx);
                }
            })
        };

        let measured = state.read(cx).columns.clone();
        let geometry = {
            let (measured, column_info, hours) =
                (measured.clone(), column_info.clone(), hours.clone());

            move || Geometry {
                bounds: measured.borrow().clone(),
                columns: column_info.clone(),
                hours: hours.clone(),
            }
        };

        let start_drag: Rc<dyn Fn(Gesture, Point<Pixels>, &mut Window, &mut App)> = {
            let state = state.clone();

            Rc::new(move |gesture, at, _, cx| {
                state.update(cx, |state, cx| {
                    state.message = None;
                    state.drag = Some(Drag {
                        gesture,
                        press: at,
                        at,
                        started: false,
                        preview: None,
                    });
                    cx.notify();
                });
            })
        };

        let finish: Rc<dyn Fn(&mut Window, &mut App)> = {
            let (state, commit) = (state.clone(), commit.clone());
            let column_info = column_info.clone();
            let (on_create, on_slot_click) = (on_create.clone(), on_slot_click.clone());

            Rc::new(move |window, cx| {
                let Some(drag) = state.update(cx, |state, cx| {
                    cx.notify();
                    state.drag.take()
                }) else {
                    return;
                };

                if drag.started {
                    let state = state.clone();

                    cx.defer(move |cx| state.update(cx, |state, _| state.dragged = false));
                }

                if !drag.started {
                    if let (Gesture::Create { column, anchor }, Some(handler)) =
                        (&drag.gesture, &on_slot_click)
                    {
                        let (date, resource) = &column_info[*column];

                        handler(
                            &DateTime::on_day(*date, *anchor),
                            resource.as_ref(),
                            window,
                            cx,
                        );
                    }

                    return;
                }

                match drag.preview {
                    Some(Preview::Create { column, range }) => {
                        let Some(handler) = &on_create else {
                            return;
                        };
                        let (date, resource) = &column_info[column];
                        let change = ScheduleChange {
                            start: DateTime::on_day(*date, range.start),
                            end: DateTime::on_day(*date, range.end),
                            resource_id: resource.clone(),
                        };

                        handler(&change, window, cx);
                    }
                    Some(Preview::Change { id, change }) => commit(&id, change, window, cx),
                    None => {}
                }
            })
        };

        let tracker = {
            let (moving, framing) = (state.clone(), state.clone());
            let (finish_up, geometry_move, geometry_frame) =
                (finish.clone(), geometry.clone(), geometry.clone());
            let (vertical, horizontal) = {
                let state = state.read(cx);

                (state.vertical.clone(), state.horizontal.clone())
            };
            let scrolls_down = height.is_some();

            follow(
                state.read(cx).drag.is_some(),
                move |at, _, cx| {
                    moving.update(cx, |state, cx| {
                        let Some(drag) = state.drag.as_mut() else {
                            return;
                        };

                        drag.at = at;

                        if !drag.started {
                            let moved = (at.x - drag.press.x).abs() + (at.y - drag.press.y).abs();

                            if f32::from(moved) < DRAG_START {
                                return;
                            }

                            drag.started = true;
                            state.dragged = true;
                        }

                        let Some(drag) = state.drag.as_mut() else {
                            return;
                        };

                        drag.preview = geometry_move().plan(&drag.gesture, at);
                        cx.notify();
                    });
                },
                move |_, window, cx| finish_up(window, cx),
                Some(Rc::new(move |_, cx| {
                    let Some(Drag {
                        at, started: true, ..
                    }) = framing.read(cx).drag.clone()
                    else {
                        return;
                    };
                    let mut delta = drag_scroll(at, horizontal.bounds(), true);

                    if scrolls_down {
                        delta.y = drag_scroll(at, vertical.bounds(), false).y;
                    }

                    if delta == point(px(0.0), px(0.0)) {
                        return;
                    }

                    scroll_by(&horizontal, point(delta.x, px(0.0)));
                    scroll_by(&vertical, point(px(0.0), delta.y));
                    framing.update(cx, |state, cx| {
                        if let Some(drag) = state.drag.as_mut() {
                            drag.preview = geometry_frame().plan(&drag.gesture, at);
                        }

                        cx.notify();
                    });
                })),
            )
        };

        let create_ghost = state
            .read(cx)
            .drag
            .as_ref()
            .and_then(|drag| match &drag.preview {
                Some(Preview::Create { column, range }) if drag.started => {
                    Some((*column, range.clone()))
                }
                _ => None,
            });

        let mut head_cells = Vec::new();
        let mut body_columns = Vec::new();
        let mut all_day_cells = Vec::new();
        let mut cols = cols;

        for (column_index, (col, (found, all_day, off))) in
            cols.iter_mut().zip(columns_data).enumerate()
        {
            head_cells.push(
                div()
                    .id((id.clone(), format!("colhead-{}", col.key)))
                    .role(Role::ColumnHeader)
                    .flex()
                    .items_center()
                    .justify_center()
                    .gap(tokens::SPACE_2)
                    .flex_1()
                    .min_w_0()
                    .min_h(tokens::CONTROL_LG)
                    .p(tokens::SPACE_2)
                    .border_l_1()
                    .border_color(colors.line)
                    .font_weight(FontWeight::MEDIUM)
                    .child(std::mem::replace(&mut col.head, div().into_any_element())),
            );

            let all_day_chips: Vec<AnyElement> = all_day
                .iter()
                .map(|&index| {
                    let event = &events[index];
                    let key = key_of(index, col);
                    let focus = window
                        .use_keyed_state((id.clone(), format!("focus-{key}")), cx, |_, cx| {
                            cx.focus_handle()
                        })
                        .read(cx)
                        .clone();
                    let is_active = active.as_ref() == Some(&key);
                    let mut content = event_chip(event, &spans[index], language, false, cx);

                    content.time = None;
                    handles
                        .borrow_mut()
                        .insert(key.clone(), (event.id.clone(), focus.clone()));

                    if state
                        .read(cx)
                        .message
                        .as_ref()
                        .is_some_and(|(owner, _)| *owner == event.id)
                    {
                        content.label = state
                            .read(cx)
                            .message
                            .clone()
                            .map(|(_, text)| text)
                            .unwrap_or_default();
                    }

                    let (select, owned) = (on_select.clone(), event.clone());
                    let (nav, handles, key_for_nav) = (nav.clone(), handles.clone(), key.clone());

                    chip(
                        (id.clone(), format!("event-{key}")),
                        content,
                        &focus,
                        is_active,
                        window,
                        cx,
                    )
                    .on_click(move |_, window, cx| {
                        if let Some(select) = &select {
                            select(&owned, window, cx);
                        }
                    })
                    .on_key_down(move |event, window, cx| {
                        walk(event, &key_for_nav, &nav, &handles, window, cx);
                    })
                    .into_any_element()
                })
                .collect();

            all_day_cells.push(
                div()
                    .id((id.clone(), format!("all-day-{}", col.key)))
                    .role(Role::GridCell)
                    .aria_label(col.aria.clone())
                    .flex()
                    .flex_col()
                    .gap(px(2.0))
                    .flex_1()
                    .min_w_0()
                    .min_h(size + px(14.0))
                    .p(tokens::SPACE_1)
                    .border_l_1()
                    .border_color(colors.line)
                    .children(all_day_chips),
            );

            let mut layers: Vec<AnyElement> = Vec::new();

            layers.push({
                let measured = measured.clone();
                let count = column_info.len();

                canvas(
                    move |bounds, _, _| {
                        let mut measured = measured.borrow_mut();

                        measured.resize(count, bounds);
                        measured[column_index] = bounds;
                    },
                    |_, _, _, _| (),
                )
                .absolute()
                .top_0()
                .left_0()
                .size_full()
                .into_any_element()
            });

            for (from, to) in off {
                layers.push(
                    div()
                        .absolute()
                        .left_0()
                        .right_0()
                        .top(relative(from / 100.0))
                        .h(relative((to - from) / 100.0))
                        .bg(colors.surface)
                        .into_any_element(),
                );
            }

            for minute in (hours.range.start..hours.range.end).step_by(hours.slot as usize) {
                let is_hour = (minute - hours.range.start) % 60 == 0;

                layers.push(
                    div()
                        .absolute()
                        .left_0()
                        .right_0()
                        .top(top_of(minute))
                        .h(px(1.0))
                        .bg(if is_hour {
                            colors.line
                        } else {
                            colors.line.opacity(0.5)
                        })
                        .into_any_element(),
                );
            }

            let mut ordered: Vec<_> = found.iter().collect();

            ordered.sort_by_key(|seg| {
                dragging_id
                    .as_ref()
                    .is_some_and(|(moved, _)| *moved == events[seg.index].id)
            });

            for seg in ordered {
                let index = seg.index;
                let event = &events[index];
                let span = &spans[index];
                let key = key_of(index, col);
                let focus = window
                    .use_keyed_state((id.clone(), format!("focus-{key}")), cx, |_, cx| {
                        cx.focus_handle()
                    })
                    .read(cx)
                    .clone();

                handles
                    .borrow_mut()
                    .insert(key.clone(), (event.id.clone(), focus.clone()));

                let is_dragging = dragging_id
                    .as_ref()
                    .is_some_and(|(moved, _)| *moved == event.id);
                let is_active = active.as_ref() == Some(&key);
                let shows_focus =
                    focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
                let minutes = seg.end - seg.start;
                let (is_short, is_tall) = (minutes <= 30, minutes >= 60);
                let time = format_span(span, language);
                let status = event.status_text(false, cx);
                let announced = state
                    .read(cx)
                    .message
                    .clone()
                    .filter(|(owner, _)| *owner == event.id)
                    .map(|(_, text)| text);
                let aria = announced.unwrap_or_else(|| {
                    [
                        Some(event.title.to_string()),
                        Some(time.clone()),
                        status.as_ref().map(ToString::to_string),
                    ]
                    .into_iter()
                    .flatten()
                    .filter(|part| !part.is_empty())
                    .collect::<Vec<_>>()
                    .join(", ")
                    .into()
                });
                let (fill, border, text, icon_color) = match event.tone {
                    Tone::Warning => (
                        colors.warning_bg,
                        colors.warning,
                        colors.ink,
                        colors.warning,
                    ),
                    Tone::Danger => (
                        colors.danger_bg,
                        colors.danger,
                        colors.danger,
                        colors.danger,
                    ),
                    _ => (
                        colors.surface_hover,
                        colors.line_strong,
                        colors.ink,
                        colors.ink,
                    ),
                };
                let is_neutral = !matches!(event.tone, Tone::Warning | Tone::Danger);
                let hover = colors.surface_pressed;

                let content: AnyElement = match &render_event {
                    Some(render) => render(event, window, cx),
                    None => div()
                        .flex()
                        .min_w_0()
                        .when(!is_short, |content| content.flex_col())
                        .when(is_short, |content| {
                            content.flex_1().items_center().gap(tokens::SPACE_2)
                        })
                        .child(
                            div()
                                .flex()
                                .items_center()
                                .gap(tokens::SPACE_1)
                                .min_w_0()
                                .when(is_short, |main| main.flex_shrink(1.0).flex_grow(0.0))
                                .when_some(event.icon(), |main, icon| {
                                    main.child(
                                        div()
                                            .flex_none()
                                            .text_color(icon_color)
                                            .child(Icon::new(icon).size(px(12.0))),
                                    )
                                })
                                .child(
                                    div()
                                        .min_w_0()
                                        .overflow_hidden()
                                        .text_ellipsis()
                                        .whitespace_nowrap()
                                        .font_weight(FontWeight::SEMIBOLD)
                                        .when(event.tone == Tone::Danger, |title| {
                                            title.line_through()
                                        })
                                        .child(event.title.clone()),
                                ),
                        )
                        .child(
                            div()
                                .min_w_0()
                                .overflow_hidden()
                                .text_ellipsis()
                                .whitespace_nowrap()
                                .when(is_short, |time| time.flex_1())
                                .text_color(if event.tone == Tone::Danger {
                                    text
                                } else {
                                    colors.ink_muted
                                })
                                .font_family(tokens::FONT_MONO)
                                .font_features(tabular())
                                .text_size(px(11.0))
                                .child(time),
                        )
                        .when(is_tall, |content| {
                            content.children(event.location.clone().map(|location| {
                                div()
                                    .min_w_0()
                                    .overflow_hidden()
                                    .text_ellipsis()
                                    .whitespace_nowrap()
                                    .text_color(colors.ink_muted)
                                    .text_size(px(12.0))
                                    .child(location)
                            }))
                        })
                        .into_any_element(),
                };

                let press = {
                    let (state, start_drag, measured) =
                        (state.clone(), start_drag.clone(), measured.clone());
                    let (id, resource) = (event.id.clone(), resources[index].clone());
                    let (start, minutes_long) = (span.start, span.minutes().max(MIN_SPAN));
                    let (date, hours) = (col.date, hours.clone());

                    move |event: &MouseDownEvent,
                          window: &mut Window,
                          cx: &mut App,
                          resize: bool| {
                        cx.stop_propagation();
                        state.update(cx, |state, _| state.dragged = false);

                        if !can_edit {
                            return;
                        }

                        let Some(bounds) = measured.borrow().get(column_index).copied() else {
                            return;
                        };
                        let raw = hours.minute_at(f32::from(
                            (event.position.y - bounds.top()) / bounds.size.height,
                        ));
                        let gesture = if resize {
                            Gesture::Resize {
                                id: id.clone(),
                                column: column_index,
                                start,
                                resource: resource.clone(),
                            }
                        } else {
                            Gesture::Move {
                                id: id.clone(),
                                grab: raw - start.minute_of(date) as f32,
                                minutes: minutes_long,
                                resource: resource.clone(),
                            }
                        };

                        start_drag(gesture, event.position, window, cx);
                    }
                };
                let press_resize = press.clone();
                let (select, owned) = (on_select.clone(), event.clone());
                let (state_click, nav_keys, nav_handles) =
                    (state.clone(), nav.clone(), handles.clone());
                let key_for_nav = key.clone();
                let nudge = {
                    let (commit, event_id) = (commit.clone(), event.id.clone());
                    let (hours, date, column_info) = (hours.clone(), col.date, column_info.clone());
                    let (event_start, event_end) = (span.start, span.end);
                    let (resource, duration) =
                        (resources[index].clone(), span.minutes().max(MIN_SPAN));

                    move |arrow: Arrow, shift: bool, window: &mut Window, cx: &mut App| {
                        let start = event_start.minute_of(date);
                        let down = arrow == Arrow::Down;
                        let change = if shift {
                            if !matches!(arrow, Arrow::Up | Arrow::Down) {
                                return;
                            }

                            let end = hours.nudged_end(start, event_end.minute_of(date), down);

                            ScheduleChange {
                                start: event_start,
                                end: DateTime::on_day(date, end),
                                resource_id: resource.clone(),
                            }
                        } else if matches!(arrow, Arrow::Up | Arrow::Down) {
                            let moved = DateTime::on_day(date, hours.nudged_start(start, down));

                            ScheduleChange {
                                start: moved,
                                end: moved.add_minutes(i64::from(duration)),
                                resource_id: resource.clone(),
                            }
                        } else {
                            let Some(target) = column_index
                                .checked_add_signed(if arrow == Arrow::Right { 1 } else { -1 })
                                .and_then(|target| column_info.get(target))
                            else {
                                return;
                            };
                            let moved = DateTime::on_day(target.0, start);

                            ScheduleChange {
                                start: moved,
                                end: moved.add_minutes(i64::from(duration)),
                                resource_id: target.1.clone().or_else(|| resource.clone()),
                            }
                        };

                        commit(&event_id, change, window, cx);
                    }
                };

                let mut block = div()
                    .id((id.clone(), format!("event-{key}")))
                    .role(Role::Button)
                    .aria_label(aria)
                    .track_focus(&focus.clone().tab_stop(is_active))
                    .absolute()
                    .top(top_of(seg.start))
                    .h(per_minute * minutes as f32)
                    .left(relative(seg.lane as f32 / seg.lanes as f32))
                    .w(relative(1.0 / seg.lanes as f32))
                    .when(seg.lane > 0, |block| block.ml(px(-1.0)))
                    .flex()
                    .when(!is_short, |block| block.flex_col().py(px(2.0)))
                    .when(is_short, |block| block.items_center())
                    .overflow_hidden()
                    .px(tokens::SPACE_2)
                    .border_1()
                    .border_color(border)
                    .bg(fill)
                    .text_color(text)
                    .font_family(tokens::FONT_SANS)
                    .text_size(size - px(1.0))
                    .line_height(px(16.0))
                    .cursor_pointer()
                    .when(is_neutral, |block| {
                        block.hover(move |style| style.bg(hover))
                    })
                    .on_mouse_down(MouseButton::Left, move |event, window, cx| {
                        press(event, window, cx, false)
                    })
                    .on_click(move |_, window, cx| {
                        let suppressed =
                            state_click.update(cx, |state, _| std::mem::take(&mut state.dragged));

                        if let (false, Some(select)) = (suppressed, &select) {
                            select(&owned, window, cx);
                        }
                    })
                    .on_key_down(move |event, window, cx| {
                        let modifiers = event.keystroke.modifiers;

                        if modifiers.alt && !modifiers.control && !modifiers.platform {
                            if let Some(arrow) = Arrow::parse(event.keystroke.key.as_str()) {
                                if can_edit {
                                    nudge(arrow, modifiers.shift, window, cx);
                                }

                                cx.stop_propagation();
                            }

                            return;
                        }

                        walk(event, &key_for_nav, &nav_keys, &nav_handles, window, cx);
                    })
                    .child(content);

                if can_edit && !seg.clipped {
                    block = block.child(
                        div()
                            .id((id.clone(), format!("resize-{key}")))
                            .absolute()
                            .left_0()
                            .right_0()
                            .bottom_0()
                            .h(px(6.0))
                            .cursor(CursorStyle::ResizeUpDown)
                            .on_mouse_down(MouseButton::Left, move |event, window, cx| {
                                press_resize(event, window, cx, true)
                            }),
                    );
                }

                if is_dragging {
                    block = block
                        .shadow(tokens::shadow_pop(cx.theme().appearance))
                        .child(
                            div()
                                .absolute()
                                .inset_0()
                                .border_2()
                                .border_color(colors.ink),
                        );
                } else if shows_focus {
                    block = block.child(
                        div()
                            .absolute()
                            .inset_0()
                            .border_2()
                            .border_color(colors.focus),
                    );
                }

                layers.push(block.into_any_element());
            }

            if let Some((_, range)) = create_ghost
                .as_ref()
                .filter(|(ghost, _)| *ghost == column_index)
            {
                let (start, end) = (
                    format_time(time_of(range.start), language),
                    format_time(time_of(range.end), language),
                );

                layers.push(
                    div()
                        .absolute()
                        .left_0()
                        .right_0()
                        .top(top_of(range.start))
                        .h(per_minute * (range.end - range.start) as f32)
                        .overflow_hidden()
                        .px(tokens::SPACE_2)
                        .py(px(2.0))
                        .border_1()
                        .border_dashed()
                        .border_color(colors.ink)
                        .bg(colors.surface_pressed)
                        .font_family(tokens::FONT_MONO)
                        .text_size(px(11.0))
                        .line_height(px(16.0))
                        .child(format!("{start} - {end}"))
                        .into_any_element(),
                );
            }

            let now_minute = (now.date == col.date).then(|| now.minute_of(col.date));

            if let Some(minute) = now_minute
                .filter(|minute| hours.range.contains(minute) || *minute == hours.range.end)
            {
                layers.push(
                    div()
                        .absolute()
                        .left_0()
                        .right_0()
                        .top(top_of(minute))
                        .h(px(1.0))
                        .bg(colors.ink)
                        .child(
                            div()
                                .absolute()
                                .top(px(-3.0))
                                .left(px(-1.0))
                                .size(px(7.0))
                                .bg(colors.ink),
                        )
                        .into_any_element(),
                );
            }

            let (press_state, root, hours_for_press, measured_for_press) = (
                start_drag.clone(),
                root_focus.clone(),
                hours.clone(),
                measured.clone(),
            );

            body_columns.push(
                div()
                    .id((id.clone(), format!("column-{}", col.key)))
                    .role(Role::GridCell)
                    .aria_label(col.aria.clone())
                    .relative()
                    .flex_1()
                    .min_w_0()
                    .h(column_height)
                    .border_l_1()
                    .border_color(colors.line)
                    .when(can_edit, |column| {
                        column.on_mouse_down(MouseButton::Left, move |event, window, cx| {
                            let Some(bounds) =
                                measured_for_press.borrow().get(column_index).copied()
                            else {
                                return;
                            };
                            let raw = hours_for_press.minute_at(f32::from(
                                (event.position.y - bounds.top()) / bounds.size.height,
                            ));
                            let anchor = hours_for_press.floor(raw);

                            root.focus(window, cx);
                            press_state(
                                Gesture::Create {
                                    column: column_index,
                                    anchor,
                                },
                                event.position,
                                window,
                                cx,
                            );
                        })
                    })
                    .children(layers),
            );
        }

        if let Some(event_id) = focus_event {
            let target = handles
                .borrow()
                .values()
                .find(|(owner, _)| *owner == event_id)
                .map(|(_, handle)| handle.clone());

            if let Some(handle) = target {
                window.defer(cx, move |window, cx| handle.focus(window, cx));
            }
        }

        if let Some(focused) = handles
            .borrow()
            .iter()
            .find(|(_, (_, handle))| handle.is_focused(window))
            .map(|(key, _)| key.clone())
        {
            state.update(cx, |state, _| state.active = Some(focused));
        }

        let gutter_hours = {
            let first = (hours.range.start + 59) / 60;
            let last = (hours.range.end - 1) / 60;

            (first..=last).map(move |hour| (hour, hour * 60))
        };
        let gutter = div()
            .relative()
            .flex_none()
            .w(GUTTER)
            .h(column_height)
            .children(gutter_hours.map(|(hour, minute)| {
                let label = format_time(
                    Time {
                        hour: hour as u8,
                        minute: 0,
                    },
                    language,
                );

                div()
                    .absolute()
                    .left_0()
                    .right_0()
                    .top(top_of(minute))
                    .h(px(1.0))
                    .bg(colors.line)
                    .child(
                        div()
                            .absolute()
                            .right(tokens::SPACE_2)
                            .top(px(2.0))
                            .text_color(colors.ink_muted)
                            .font_family(tokens::FONT_MONO)
                            .font_features(tabular())
                            .text_size(px(11.0))
                            .line_height(px(16.0))
                            .whitespace_nowrap()
                            .child(label),
                    )
            }));

        let (vertical, horizontal) = {
            let state = state.read(cx);

            (state.vertical.clone(), state.horizontal.clone())
        };
        let min_width = GUTTER + COLUMN_MIN * cols.len() as f32;
        let all_day_row_element = has_all_day.then(|| {
            div()
                .id((id.clone(), "all-day"))
                .role(Role::Row)
                .flex()
                .border_b_1()
                .border_color(colors.line)
                .child(
                    div()
                        .id((id.clone(), "all-day-label"))
                        .role(Role::RowHeader)
                        .flex_none()
                        .w(GUTTER)
                        .p(tokens::SPACE_2)
                        .text_color(colors.ink_muted)
                        .text_size(px(12.0))
                        .line_height(px(16.0))
                        .text_right()
                        .child(cx.text(Text::ScheduleAllDay)),
                )
                .children(all_day_cells)
        });
        let body = div()
            .id((id.clone(), "body"))
            .flex()
            .flex_col()
            .when(height.is_some(), |body| {
                body.flex_shrink(1.0)
                    .min_h_0()
                    .overflow_y_scroll()
                    .track_scroll(&vertical)
            })
            .children(all_day_row_element)
            .child(
                div()
                    .id((id.clone(), "hours"))
                    .role(Role::Row)
                    .flex()
                    .child(gutter)
                    .children(body_columns),
            );
        let help = cx.text(Text::ScheduleHelp);
        let on_up = finish.clone();
        let cancel = state.clone();
        let scrolls = height.is_some();

        div()
            .id(id.clone())
            .role(Role::Grid)
            .aria_label(label)
            .aria_description(help)
            .track_focus(&root_focus)
            .relative()
            .flex()
            .flex_col()
            .when_some(height, |root, height| root.max_h(height))
            .border_1()
            .border_color(colors.line)
            .bg(colors.bg)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(size)
            .line_height(px(20.0))
            .on_key_down(move |event, _, cx| {
                if event.keystroke.key == "escape" && cancel.read(cx).drag.is_some() {
                    cancel.update(cx, |state, cx| {
                        state.drag = None;
                        cx.notify();
                    });
                    cx.stop_propagation();
                }
            })
            .on_mouse_up(MouseButton::Left, move |_, window, cx| on_up(window, cx))
            .child(
                div()
                    .id((id.clone(), "scroll"))
                    .flex()
                    .flex_col()
                    .flex_shrink(1.0)
                    .min_h_0()
                    .overflow_x_scroll()
                    .track_scroll(&horizontal)
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .flex_shrink(1.0)
                            .min_h_0()
                            .w_full()
                            .min_w(min_width)
                            .child(
                                div()
                                    .id((id.clone(), "head"))
                                    .role(Role::Row)
                                    .flex()
                                    .flex_none()
                                    .border_b_1()
                                    .border_color(colors.line)
                                    .bg(colors.surface)
                                    .child(div().flex_none().w(GUTTER))
                                    .children(head_cells),
                            )
                            .child(body),
                    ),
            )
            .when(scrolls, |root| {
                root.child(scrollbar(&vertical, ScrollbarAxis::Vertical, cx))
            })
            .child(scrollbar(&horizontal, ScrollbarAxis::Horizontal, cx))
            .child(tracker)
    }
}

fn time_of(minutes: i32) -> Time {
    DateTime::on_day(
        Date {
            year: 2000,
            month: 1,
            day: 1,
        },
        minutes,
    )
    .time
}

/// Moves focus with the arrow keys from the event `key` to its neighbour in time or in the next
/// column.
fn walk(
    event: &KeyDownEvent,
    key: &SharedString,
    nav: &Rc<Nav>,
    handles: &Rc<RefCell<HashMap<SharedString, (SharedString, FocusHandle)>>>,
    window: &mut Window,
    cx: &mut App,
) {
    let Some(arrow) = Arrow::parse(event.keystroke.key.as_str()) else {
        return;
    };
    let position = nav.keys.iter().enumerate().find_map(|(column, keys)| {
        keys.iter()
            .position(|known| known == key)
            .map(|index| (column, index))
    });
    let Some((column, index)) = position else {
        return;
    };
    let Some((target_column, target)) = arrow_target(&nav.starts, column, index, arrow) else {
        return;
    };

    if let Some((_, handle)) = handles.borrow().get(&nav.keys[target_column][target]) {
        handle.focus(window, cx);
        cx.stop_propagation();
    }
}
