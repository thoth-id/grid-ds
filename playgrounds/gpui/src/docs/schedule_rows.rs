//! The API rows the schedule pages share.

use super::{ApiRow, api};

/// What DayView and WeekView share.
pub const GRID_ROWS: &[ApiRow] = &[
    api("all_day_row", &["bool"], Some("false"), "Always shows the all-day row. It also shows when an event needs it."),
    api("date", &["Date"], Some("the day of now"), "Any day of the week or day shown."),
    api("end_hour", &["u32"], Some("18"), "Hour where the grid ends, up to 24."),
    api("events", &["impl IntoIterator<Item = ScheduleEvent>"], None, "What the grid shows."),
    api("height", &["Pixels"], None, "The most the grid is tall. It scrolls and keeps the header."),
    api("label", &["impl Into<SharedString>"], None, "Accessible name of the grid."),
    api("locale", &["Language"], Some("the app language"), "Language of weekday names and times."),
    api("now", &["DateTime"], Some("UTC time"), "The time of the now line and of today. Pass it again as time passes."),
    api("on_create", &["Fn(&ScheduleChange, &mut Window, &mut App)"], None, "A drag over empty slots ended."),
    api("on_event_change", &["Fn(&ScheduleEvent, &ScheduleChange, &mut Window, &mut App)"], None, "An event was moved or resized. Update events to keep it."),
    api("on_select", &["Fn(&ScheduleEvent, &mut Window, &mut App)"], None, "Click, Enter or Space on an event."),
    api("on_slot_click", &["Fn(&DateTime, Option<&SharedString>, &mut Window, &mut App)"], None, "Click on an empty slot, with the resource of its column."),
    api("read_only", &["bool"], Some("false"), "Turns dragging, resizing and slot clicks off."),
    api("render_event", &["Fn(&ScheduleEvent, &mut Window, &mut App) -> AnyElement"], None, "Replaces the content of an event block."),
    api("slot", &["ScheduleSlot"], Some("ScheduleSlot::Half"), "Minutes per slot. Events snap to it."),
    api("start_hour", &["u32"], Some("8"), "First visible hour."),
    api("work_days", &["impl IntoIterator<Item = Weekday>"], None, "Working weekdays. The others are shaded."),
    api("work_end", &["u32"], None, "Hours after it are shaded."),
    api("work_start", &["u32"], None, "Hours before it are shaded."),
];

/// The builder methods of an event.
pub const EVENT_ROWS: &[ApiRow] = &[
    api("all_day", &["bool"], Some("false"), "Takes the whole day. DayView and WeekView put it in the all-day row."),
    api("end", &["DateTime"], Some("start"), "Local end. For an all-day event, its last day."),
    api("location", &["impl Into<SharedString>"], None, "Shown under the title in tall events and in Agenda."),
    api("resource_id", &["impl Into<SharedString>"], None, "Column in DayView, detail of a row in Agenda."),
    api("status", &["impl Into<SharedString>"], None, "Word for the state, for screen readers and the Agenda badge."),
    api("tone", &["Tone"], Some("Tone::Neutral"), "Neutral is confirmed, warning is pending, danger is cancelled."),
];

/// The fields of a moved or created range.
pub const CHANGE_ROWS: &[ApiRow] = &[
    api("start", &["DateTime"], None, "The new start."),
    api("end", &["DateTime"], None, "The new end."),
    api("resource_id", &["Option<SharedString>"], None, "The column it was moved to, in DayView."),
];
