//! The math behind the schedule views: events in side-by-side lanes, clipping to the visible hours,
//! events over several days, snapping to slots and keyboard moves. Ported from `schedule` in
//! `packages/web/src/dates.ts`. Times are wall-clock minutes, so a day always has 1440 of them.

use super::dates::{
    Date, Time, Weekday, format_full, format_title, month_name, month_short, weekday_name,
    weekday_short,
};
use crate::strings::Language;
use std::cmp::Ordering;
use std::fmt;
use std::ops::Range;
use std::time::{SystemTime, UNIX_EPOCH};

const MINUTES_PER_DAY: i64 = 1_440;

/// The shortest an event is drawn, so that one with no end can still be seen and grabbed.
pub const MIN_SPAN: i32 = 15;

/// A day and a time on it, with no time zone.
#[derive(Clone, Copy, Debug, Eq, Hash, Ord, PartialEq, PartialOrd)]
pub struct DateTime {
    pub date: Date,
    pub time: Time,
}

impl DateTime {
    pub fn new(date: Date, time: Time) -> Self {
        Self { date, time }
    }

    pub fn midnight(date: Date) -> Self {
        Self {
            date,
            time: Time { hour: 0, minute: 0 },
        }
    }

    /// Reads `YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` with a space instead of the `T` as well.
    pub fn parse(text: &str) -> Option<Self> {
        let date = Date::parse(text.get(..10)?)?;
        let rest = text.get(10..)?;

        if rest.is_empty() {
            return Some(Self::midnight(date));
        }

        let time = rest.strip_prefix('T').or_else(|| rest.strip_prefix(' '))?;

        Some(Self {
            date,
            time: Time::parse(time)?,
        })
    }

    /// Returns the UTC time by the system clock. The standard library has no local time: an app
    /// that needs the local one gives it to the view with `.now(...)`.
    pub fn now_utc() -> Self {
        let seconds = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_or(0, |elapsed| elapsed.as_secs());

        Self::from_minutes(i64::try_from(seconds / 60).unwrap_or(0))
    }

    /// Minutes since 1970-01-01T00:00.
    pub fn minutes(self) -> i64 {
        self.date.to_days() * MINUTES_PER_DAY + i64::from(self.time.minutes())
    }

    pub fn from_minutes(minutes: i64) -> Self {
        let rest = minutes.rem_euclid(MINUTES_PER_DAY);

        Self {
            date: Date::from_days(minutes.div_euclid(MINUTES_PER_DAY)),
            time: Time {
                hour: (rest / 60) as u8,
                minute: (rest % 60) as u8,
            },
        }
    }

    /// `minutes` after the start of `day`, which may be more than a day or negative.
    pub fn on_day(day: Date, minutes: i32) -> Self {
        Self::from_minutes(day.to_days() * MINUTES_PER_DAY + i64::from(minutes))
    }

    pub fn add_minutes(self, minutes: i64) -> Self {
        Self::from_minutes(self.minutes() + minutes)
    }

    /// Minutes from the start of `day` to this time: negative before it, past 1440 after it.
    pub fn minute_of(self, day: Date) -> i32 {
        (self.minutes() - day.to_days() * MINUTES_PER_DAY) as i32
    }
}

impl fmt::Display for DateTime {
    /// `YYYY-MM-DDTHH:mm`.
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "{}T{}", self.date, self.time)
    }
}

/// When an event happens. For an all-day one, `end` is the last day it covers.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Span {
    pub start: DateTime,
    pub end: DateTime,
    pub all_day: bool,
}

impl Span {
    /// Without an end the event is as long as its start. An end before the start counts as the
    /// start.
    pub fn new(start: DateTime, end: Option<DateTime>, all_day: bool) -> Self {
        Self {
            start,
            end: end.unwrap_or(start).max(start),
            all_day,
        }
    }

    pub fn minutes(&self) -> i32 {
        (self.end.minutes() - self.start.minutes()) as i32
    }

    /// The last day it touches: a timed event that ends at midnight sharp does not reach the next
    /// day.
    pub fn last_day(&self) -> Date {
        let ends_at_midnight = self.end.time == Time { hour: 0, minute: 0 };

        if !self.all_day && self.end > self.start && ends_at_midnight {
            self.end.date.add_days(-1)
        } else {
            self.end.date
        }
    }

    pub fn on(&self, day: Date) -> bool {
        self.start.date <= day && day <= self.last_day()
    }

    /// All-day events first, then by start, then by end.
    pub fn order(&self, other: &Self) -> Ordering {
        other
            .all_day
            .cmp(&self.all_day)
            .then(self.start.cmp(&other.start))
            .then(self.end.cmp(&other.end))
    }
}

/// A timed event inside one column, in minutes of the day, cut to the visible hours.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Segment {
    /// Where the event is in the list the segments were made from.
    pub index: usize,
    pub start: i32,
    pub end: i32,
    /// The event goes on past the last visible hour, so it cannot be resized here.
    pub clipped: bool,
    /// The lane it sits in, and how many lanes share its time. Set by [`layout`].
    pub lane: usize,
    pub lanes: usize,
}

/// Returns the timed events of the day `day` that show between `hours`. `keep` leaves an event out,
/// such as one of another resource.
pub fn segments(
    spans: &[Span],
    keep: impl Fn(usize) -> bool,
    day: Date,
    hours: &Range<i32>,
) -> Vec<Segment> {
    spans
        .iter()
        .enumerate()
        .filter(|&(index, span)| !span.all_day && keep(index))
        .filter_map(|(index, span)| {
            let start = span.start.minute_of(day);
            let end = span.end.minute_of(day).max(start + MIN_SPAN);

            (end > hours.start && start < hours.end).then_some(Segment {
                index,
                start: start.max(hours.start),
                end: end.min(hours.end),
                clipped: end > hours.end,
                lane: 0,
                lanes: 1,
            })
        })
        .collect()
}

/// Puts events that overlap in time side by side: each takes the first lane that is free, and all
/// the events of a group of overlapping ones share the same number of lanes.
pub fn layout(segments: &mut [Segment]) {
    let mut order: Vec<usize> = (0..segments.len()).collect();

    order.sort_by(|&first, &second| {
        segments[first]
            .start
            .cmp(&segments[second].start)
            .then(segments[second].end.cmp(&segments[first].end))
    });

    let mut group: Vec<usize> = Vec::new();
    let mut ends: Vec<i32> = Vec::new();
    let mut group_end = 0;

    for index in order {
        let (start, end) = (segments[index].start, segments[index].end);

        if !group.is_empty() && start >= group_end {
            share(segments, &mut group, &mut ends);
        }

        let lane = ends
            .iter()
            .position(|&lane_end| lane_end <= start)
            .unwrap_or(ends.len());

        if lane == ends.len() {
            ends.push(end);
        } else {
            ends[lane] = end;
        }

        segments[index].lane = lane;
        group_end = if group.is_empty() {
            end
        } else {
            group_end.max(end)
        };
        group.push(index);
    }

    share(segments, &mut group, &mut ends);
}

fn share(segments: &mut [Segment], group: &mut Vec<usize>, ends: &mut Vec<i32>) {
    for &index in group.iter() {
        segments[index].lanes = ends.len();
    }

    group.clear();
    ends.clear();
}

/// What is not a working day or hour, shaded on the grid.
#[derive(Clone, Debug, Default)]
pub struct WorkHours {
    pub days: Option<Vec<Weekday>>,
    /// First working hour.
    pub start: Option<u32>,
    /// Hour the work ends.
    pub end: Option<u32>,
}

/// Returns the shaded bands of a column as `(from, to)` percentages of its height.
pub fn off_ranges(day: Date, work: &WorkHours, hours: &Range<i32>) -> Vec<(f32, f32)> {
    let percent = |minutes: i32| {
        ((minutes - hours.start) as f32 / (hours.end - hours.start) as f32 * 100.0)
            .clamp(0.0, 100.0)
    };
    let mut bands = Vec::new();

    if work
        .days
        .as_ref()
        .is_some_and(|days| !days.contains(&day.weekday()))
    {
        return vec![(0.0, 100.0)];
    }

    if let Some(start) = work
        .start
        .map(|hour| hour as i32 * 60)
        .filter(|&minutes| minutes > hours.start)
    {
        bands.push((0.0, percent(start)));
    }

    if let Some(end) = work
        .end
        .map(|hour| hour as i32 * 60)
        .filter(|&minutes| minutes < hours.end)
    {
        bands.push((percent(end), 100.0));
    }

    bands
}

/// The visible hours of a grid and the size of its slots, in minutes of the day.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Hours {
    pub range: Range<i32>,
    pub slot: i32,
}

impl Hours {
    pub fn span(&self) -> i32 {
        self.range.end - self.range.start
    }

    /// Returns the minute at `fraction` (0 to 1) of the way down the grid.
    pub fn minute_at(&self, fraction: f32) -> f32 {
        self.range.start as f32 + fraction.clamp(0.0, 1.0) * self.span() as f32
    }

    /// Returns the nearest slot line, rounding halves up.
    pub fn snap(&self, minute: f32) -> i32 {
        (minute / self.slot as f32 + 0.5).floor() as i32 * self.slot
    }

    /// The slot that holds `minute`, as the start of a new event.
    pub fn floor(&self, minute: f32) -> i32 {
        ((minute / self.slot as f32).floor() as i32 * self.slot).min(self.range.end - self.slot)
    }

    /// What dragging over empty slots from `anchor` to `current` creates: both slots are included.
    pub fn created(&self, anchor: i32, current: i32) -> Range<i32> {
        anchor.min(current)..(anchor.max(current) + self.slot).min(self.range.end)
    }

    /// The start of an event that is carried by a point `grab` minutes below its top, now at
    /// `minute`.
    pub fn moved_start(&self, minute: f32, grab: f32) -> i32 {
        self.snap(minute - grab)
            .min(self.range.end - self.slot)
            .max(self.range.start)
    }

    /// The end of an event whose bottom edge is dragged to `minute`.
    pub fn resized_end(&self, start: i32, minute: f32) -> i32 {
        self.snap(minute).min(self.range.end).max(start + self.slot)
    }

    /// Returns the start after Alt+Up or Alt+Down: one slot line up or down.
    pub fn nudged_start(&self, start: i32, down: bool) -> i32 {
        let slot = self.slot;
        let line = if down {
            start.div_euclid(slot) + 1
        } else {
            (start + slot - 1).div_euclid(slot) - 1
        };

        (line * slot)
            .min(self.range.end - slot)
            .max(self.range.start)
    }

    /// Returns the end after Shift+Alt+Up or Shift+Alt+Down.
    pub fn nudged_end(&self, start: i32, end: i32, down: bool) -> i32 {
        let slot = self.slot;
        let line = if down {
            end.div_euclid(slot) + 1
        } else {
            (end + slot - 1).div_euclid(slot) - 1
        };

        (line * slot).min(self.range.end).max(start + slot)
    }
}

/// An arrow key between the events of a grid.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Arrow {
    Up,
    Down,
    Left,
    Right,
}

impl Arrow {
    pub fn parse(key: &str) -> Option<Self> {
        match key {
            "up" => Some(Self::Up),
            "down" => Some(Self::Down),
            "left" => Some(Self::Left),
            "right" => Some(Self::Right),
            _ => None,
        }
    }
}

/// Where an arrow key goes from an event, as `(column, index in the column)`. `columns` holds the
/// start minute of each event of each column, in order (all-day events count as -1). Up and Down
/// move in the column; Left and Right go to the nearest event in time of the next column that has
/// one.
pub fn arrow_target(
    columns: &[Vec<i32>],
    column: usize,
    index: usize,
    arrow: Arrow,
) -> Option<(usize, usize)> {
    let step: isize = match arrow {
        Arrow::Up | Arrow::Left => -1,
        Arrow::Down | Arrow::Right => 1,
    };

    if matches!(arrow, Arrow::Up | Arrow::Down) {
        let target = index.checked_add_signed(step)?;

        return (target < columns[column].len()).then_some((column, target));
    }

    let from = columns[column][index];
    let mut next = column.checked_add_signed(step)?;

    while columns.get(next)?.is_empty() {
        next = next.checked_add_signed(step)?;
    }

    let nearest = columns[next].iter().enumerate().fold(
        None,
        |best: Option<(usize, i32)>, (position, start)| {
            let gap = (start - from).abs();

            match best {
                Some((_, best_gap)) if gap >= best_gap => best,
                _ => Some((position, gap)),
            }
        },
    )?;

    Some((next, nearest.0))
}

/// Returns the first day of the week of `day`.
pub fn week_of(day: Date, week_start: Weekday) -> Date {
    day.add_days(-(day.weekday_offset(week_start) as i64))
}

/// Returns the weeks of a month view: from the week of the 1st to the week of the last day.
pub fn month_weeks(day: Date, week_start: Weekday) -> Vec<Vec<Date>> {
    let first = day.first_of_month();
    let last = first.add_months(1).add_days(-1);
    let start = week_of(first, week_start);
    let end = last.add_days(6 - last.weekday_offset(week_start) as i64);
    let count = end.to_days() - start.to_days() + 1;

    (0..count / 7)
        .map(|week| {
            (0..7)
                .map(|offset| start.add_days(week * 7 + offset))
                .collect()
        })
        .collect()
}

/// How many days an arrow key moves the focus in a month view.
pub fn month_step(arrow: Arrow) -> i64 {
    match arrow {
        Arrow::Up => -7,
        Arrow::Down => 7,
        Arrow::Left => -1,
        Arrow::Right => 1,
    }
}

/// Returns the events of an agenda that start on or after `from`, within `days` days when given, by
/// day and then as [`Span::order`] says. Returns positions in `spans`.
pub fn agenda_order(spans: &[Span], from: Option<Date>, days: Option<u32>) -> Vec<usize> {
    let until = from
        .zip(days)
        .map(|(from, days)| from.add_days(i64::from(days)));
    let mut shown: Vec<usize> = (0..spans.len())
        .filter(|&index| {
            let day = spans[index].start.date;

            from.is_none_or(|from| day >= from) && until.is_none_or(|until| day < until)
        })
        .collect();

    shown.sort_by(|&first, &second| {
        spans[first]
            .start
            .date
            .cmp(&spans[second].start.date)
            .then_with(|| spans[first].order(&spans[second]))
    });

    shown
}

/// Splits events already in agenda order into one list per day.
pub fn agenda_days(spans: &[Span], order: &[usize]) -> Vec<(Date, Vec<usize>)> {
    let mut days: Vec<(Date, Vec<usize>)> = Vec::new();

    for &index in order {
        let day = spans[index].start.date;

        match days.last_mut() {
            Some((last, indexes)) if *last == day => indexes.push(index),
            _ => days.push((day, vec![index])),
        }
    }

    days
}

/// What a schedule shows at a time.
#[derive(Clone, Copy, Debug, Default, Eq, Hash, PartialEq)]
pub enum ScheduleView {
    Day,
    #[default]
    Week,
    Month,
    Agenda,
}

impl ScheduleView {
    pub const ALL: [Self; 4] = [Self::Day, Self::Week, Self::Month, Self::Agenda];

    /// Returns the date `steps` pages away: a day, a week, a month or `agenda_days` days.
    pub fn moved(self, day: Date, steps: i32, agenda_days: u32) -> Date {
        let steps_i64 = i64::from(steps);

        match self {
            Self::Day => day.add_days(steps_i64),
            Self::Week => day.add_days(7 * steps_i64),
            Self::Month => day.add_months(steps),
            Self::Agenda => day.add_days(i64::from(agenda_days) * steps_i64),
        }
    }

    /// Returns the title of the range shown, such as `December 2026` or `Dec 14 – 20, 2026`.
    pub fn title(
        self,
        day: Date,
        week_start: Weekday,
        agenda_days: u32,
        language: Language,
    ) -> String {
        match self {
            Self::Day => format_full(day, language),
            Self::Month => format_title(day, language),
            Self::Week => {
                let first = week_of(day, week_start);

                format_range(first, first.add_days(6), language)
            }
            Self::Agenda => format_range(day, day.add_days(i64::from(agenda_days) - 1), language),
        }
    }
}

/// `09:30 AM` in English, `09:30` in Portuguese.
pub fn format_time(time: Time, language: Language) -> String {
    match language {
        Language::PtBr => time.to_string(),
        Language::En => {
            let hour = if time.hour % 12 == 0 {
                12
            } else {
                time.hour % 12
            };
            let suffix = if time.hour < 12 { "AM" } else { "PM" };

            format!("{hour:02}:{:02} {suffix}", time.minute)
        }
    }
}

/// `09:30 - 10:30`, or just the start when the event has no length, or nothing for an all-day one.
pub fn format_span(span: &Span, language: Language) -> String {
    if span.all_day {
        return String::new();
    }

    let start = format_time(span.start.time, language);

    if span.end > span.start {
        format!("{start} - {}", format_time(span.end.time, language))
    } else {
        start
    }
}

/// `Wednesday, December 16` or `quarta-feira, 16 de dezembro`.
pub fn format_day_long(date: Date, language: Language) -> String {
    let weekday = weekday_name(language, date.weekday());
    let month = month_name(language, date.month);

    match language {
        Language::En => format!("{weekday}, {month} {}", date.day),
        Language::PtBr => format!("{weekday}, {} de {month}", date.day),
    }
}

/// `Wed, Dec 16` or `qua., 16 de dez.`.
pub fn format_day_short(date: Date, language: Language) -> String {
    let weekday = weekday_short(language, date.weekday());
    let month = month_short(language, date.month);

    match language {
        Language::En => format!("{weekday}, {month} {}", date.day),
        Language::PtBr => format!("{weekday}, {} de {month}", date.day),
    }
}

fn format_day(date: Date, with_year: bool, language: Language) -> String {
    let month = month_short(language, date.month);

    match (language, with_year) {
        (Language::En, true) => format!("{month} {}, {}", date.day, date.year),
        (Language::En, false) => format!("{month} {}", date.day),
        (Language::PtBr, true) => format!("{} de {month} de {}", date.day, date.year),
        (Language::PtBr, false) => format!("{} de {month}", date.day),
    }
}

/// Returns the days from `first` to `last` with what they share written once, as
/// `Dec 14 – 20, 2026`.
pub fn format_range(first: Date, last: Date, language: Language) -> String {
    let dash = '\u{2013}';

    if first == last {
        return format_day(first, true, language);
    }

    if first.year != last.year {
        return format!(
            "{} {dash} {}",
            format_day(first, true, language),
            format_day(last, true, language)
        );
    }

    if first.month != last.month {
        return format!(
            "{} {dash} {}",
            format_day(first, false, language),
            format_day(last, true, language)
        );
    }

    match language {
        Language::En => format!(
            "{} {} {dash} {}, {}",
            month_short(language, first.month),
            first.day,
            last.day,
            first.year
        ),
        Language::PtBr => format!(
            "{} {dash} {} de {} de {}",
            first.day,
            last.day,
            month_short(language, first.month),
            first.year
        ),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn date(year: i32, month: u8, day: u8) -> Date {
        Date::new(year, month, day).expect("a real day")
    }

    fn at(day: u8, hour: u8, minute: u8) -> DateTime {
        DateTime::new(
            date(2026, 12, day),
            Time::new(hour, minute).expect("a real time"),
        )
    }

    fn timed(start: DateTime, end: DateTime) -> Span {
        Span::new(start, Some(end), false)
    }

    const DAY: Range<i32> = 480..1080;

    fn lanes(segments: &[Segment]) -> Vec<(usize, usize)> {
        segments
            .iter()
            .map(|segment| (segment.lane, segment.lanes))
            .collect()
    }

    #[test]
    fn date_times_count_wall_clock_minutes_across_midnight() {
        let late = at(16, 23, 30);

        assert_eq!(late.add_minutes(45), at(17, 0, 15));
        assert_eq!(at(17, 0, 15).add_minutes(-45), late);
        assert_eq!(late.minute_of(date(2026, 12, 16)), 1_410);
        assert_eq!(late.minute_of(date(2026, 12, 17)), -30);
        assert_eq!(
            DateTime::on_day(date(2026, 12, 16), 1_440),
            DateTime::midnight(date(2026, 12, 17))
        );
        assert_eq!(DateTime::from_minutes(late.minutes()), late);
        assert_eq!(late.to_string(), "2026-12-16T23:30");
    }

    #[test]
    fn date_times_are_read_as_text_with_or_without_a_time() {
        assert_eq!(DateTime::parse("2026-12-16T09:30"), Some(at(16, 9, 30)));
        assert_eq!(DateTime::parse("2026-12-16 09:30"), Some(at(16, 9, 30)));
        assert_eq!(DateTime::parse("2026-12-16"), Some(at(16, 0, 0)));
        assert_eq!(DateTime::parse("2026-12-16T9:30"), None);
        assert_eq!(DateTime::parse("2026-12-16x09:30"), None);
        assert_eq!(DateTime::parse("2026-13-16"), None);
    }

    #[test]
    fn an_event_without_an_end_or_with_an_end_before_its_start_is_as_long_as_its_start() {
        assert_eq!(Span::new(at(16, 9, 0), None, false).end, at(16, 9, 0));
        assert_eq!(
            Span::new(at(16, 9, 0), Some(at(15, 9, 0)), false).end,
            at(16, 9, 0)
        );
        assert_eq!(timed(at(16, 9, 0), at(16, 10, 30)).minutes(), 90);
    }

    #[test]
    fn a_timed_event_that_ends_at_midnight_does_not_reach_the_next_day() {
        let night = timed(at(16, 22, 0), at(17, 0, 0));
        let over = timed(at(16, 22, 0), at(17, 2, 0));
        let all_day = Span::new(at(16, 0, 0), Some(at(17, 0, 0)), true);
        let empty = Span::new(at(17, 0, 0), None, false);

        assert!(night.on(date(2026, 12, 16)) && !night.on(date(2026, 12, 17)));
        assert!(over.on(date(2026, 12, 16)) && over.on(date(2026, 12, 17)));
        assert!(all_day.on(date(2026, 12, 17)) && !all_day.on(date(2026, 12, 18)));
        assert!(empty.on(date(2026, 12, 17)) && !empty.on(date(2026, 12, 16)));
    }

    #[test]
    fn events_sort_all_day_first_then_by_start_then_by_end() {
        let mut spans = vec![
            timed(at(16, 10, 0), at(16, 11, 0)),
            timed(at(16, 9, 0), at(16, 12, 0)),
            Span::new(at(16, 0, 0), None, true),
            timed(at(16, 9, 0), at(16, 10, 0)),
        ];

        spans.sort_by(Span::order);

        assert_eq!(
            spans
                .iter()
                .map(|span| (span.all_day, span.end.time.hour))
                .collect::<Vec<_>>(),
            [(true, 0), (false, 10), (false, 12), (false, 11),]
        );
    }

    #[test]
    fn segments_are_cut_to_the_visible_hours_and_skip_what_is_outside() {
        let day = date(2026, 12, 16);
        let spans = [
            timed(at(16, 7, 0), at(16, 8, 30)),
            timed(at(16, 17, 30), at(16, 19, 0)),
            timed(at(16, 6, 0), at(16, 7, 0)),
            timed(at(16, 18, 0), at(16, 19, 0)),
            Span::new(at(16, 0, 0), None, true),
            timed(at(16, 9, 0), at(16, 9, 0)),
        ];
        let found = segments(&spans, |_| true, day, &DAY);

        assert_eq!(
            found
                .iter()
                .map(|segment| (segment.index, segment.start, segment.end, segment.clipped))
                .collect::<Vec<_>>(),
            [
                (0, 480, 510, false),
                (1, 1050, 1080, true),
                (5, 540, 555, false)
            ]
        );
        assert_eq!(segments(&spans, |index| index != 5, day, &DAY).len(), 2);
    }

    #[test]
    fn an_event_over_several_days_fills_the_days_between() {
        let spans = [timed(at(15, 22, 0), at(17, 9, 0))];
        let found = |day: u8| segments(&spans, |_| true, date(2026, 12, day), &(0..1_440));

        assert!(found(14).is_empty());
        assert_eq!((found(15)[0].start, found(15)[0].end), (1_320, 1_440));
        assert_eq!((found(16)[0].start, found(16)[0].end), (0, 1_440));
        assert_eq!((found(17)[0].start, found(17)[0].end), (0, 540));
        assert!(found(18).is_empty());
    }

    #[test]
    fn overlapping_events_share_lanes_and_a_free_lane_is_reused() {
        let day = date(2026, 12, 15);
        let spans = [
            timed(at(15, 9, 0), at(15, 10, 0)),
            timed(at(15, 9, 30), at(15, 10, 30)),
            timed(at(15, 9, 45), at(15, 10, 15)),
            timed(at(15, 10, 0), at(15, 11, 0)),
            timed(at(15, 13, 0), at(15, 14, 0)),
        ];
        let mut found = segments(&spans, |_| true, day, &DAY);

        layout(&mut found);

        assert_eq!(lanes(&found), [(0, 3), (1, 3), (2, 3), (0, 3), (0, 1)]);
    }

    #[test]
    fn the_longer_event_takes_the_first_lane_when_two_start_together() {
        let spans = [
            timed(at(16, 11, 0), at(16, 11, 30)),
            timed(at(16, 11, 0), at(16, 12, 0)),
            timed(at(16, 11, 30), at(16, 12, 30)),
        ];
        let mut found = segments(&spans, |_| true, date(2026, 12, 16), &DAY);

        layout(&mut found);

        assert_eq!(lanes(&found), [(1, 2), (0, 2), (1, 2)]);
    }

    #[test]
    fn events_that_only_touch_do_not_share_lanes() {
        let spans = [
            timed(at(16, 9, 0), at(16, 10, 0)),
            timed(at(16, 10, 0), at(16, 11, 0)),
        ];
        let mut found = segments(&spans, |_| true, date(2026, 12, 16), &DAY);

        layout(&mut found);

        assert_eq!(lanes(&found), [(0, 1), (0, 1)]);
    }

    #[test]
    fn shading_covers_days_off_and_the_hours_outside_work() {
        let work = WorkHours {
            days: Some(vec![Weekday::Monday, Weekday::Wednesday]),
            start: Some(9),
            end: Some(17),
        };
        let all = |day: u8| off_ranges(date(2026, 12, day), &work, &DAY);

        assert_eq!(all(15), [(0.0, 100.0)]);
        assert_eq!(
            all(16),
            [(0.0, 60.0 / 600.0 * 100.0), (540.0 / 600.0 * 100.0, 100.0)]
        );
        assert!(off_ranges(date(2026, 12, 16), &WorkHours::default(), &DAY).is_empty());
        assert!(
            off_ranges(
                date(2026, 12, 16),
                &WorkHours {
                    start: Some(7),
                    end: Some(20),
                    ..WorkHours::default()
                },
                &DAY
            )
            .is_empty()
        );
    }

    fn hours(slot: i32) -> Hours {
        Hours { range: DAY, slot }
    }

    #[test]
    fn minutes_snap_to_the_nearest_slot_and_halves_go_up() {
        let half = hours(30);

        assert_eq!(half.snap(494.0), 480);
        assert_eq!(half.snap(495.0), 510);
        assert_eq!(half.snap(-15.0), 0);
        assert_eq!(half.snap(-45.0), -30);
        assert_eq!(half.floor(509.0), 480);
        assert_eq!(half.floor(5_000.0), 1_050);
        assert_eq!(hours(15).minute_at(0.5), 780.0);
        assert_eq!(hours(15).minute_at(2.0), 1_080.0);
    }

    #[test]
    fn dragging_over_slots_creates_from_the_first_to_the_last_slot_in_either_direction() {
        let half = hours(30);

        assert_eq!(half.created(540, 600), 540..630);
        assert_eq!(half.created(600, 540), 540..630);
        assert_eq!(half.created(540, 540), 540..570);
        assert_eq!(half.created(1_050, 1_050), 1_050..1_080);
    }

    #[test]
    fn moving_keeps_the_grab_point_and_stays_inside_the_hours() {
        let half = hours(30);

        assert_eq!(half.moved_start(615.0, 15.0), 600);
        assert_eq!(half.moved_start(620.0, 0.0), 630);
        assert_eq!(half.moved_start(100.0, 0.0), 480);
        assert_eq!(half.moved_start(2_000.0, 0.0), 1_050);
    }

    #[test]
    fn resizing_keeps_at_least_one_slot_and_stops_at_the_last_hour() {
        let half = hours(30);

        assert_eq!(half.resized_end(540, 640.0), 630);
        assert_eq!(half.resized_end(540, 500.0), 570);
        assert_eq!(half.resized_end(540, 5_000.0), 1_080);
    }

    #[test]
    fn nudging_steps_to_the_next_slot_line_even_from_between_lines() {
        let half = hours(30);

        assert_eq!(half.nudged_start(540, true), 570);
        assert_eq!(half.nudged_start(540, false), 510);
        assert_eq!(half.nudged_start(545, true), 570);
        assert_eq!(half.nudged_start(545, false), 540);
        assert_eq!(half.nudged_start(480, false), 480);
        assert_eq!(half.nudged_start(1_050, true), 1_050);
        assert_eq!(half.nudged_end(540, 600, true), 630);
        assert_eq!(half.nudged_end(540, 600, false), 570);
        assert_eq!(half.nudged_end(540, 570, false), 570);
        assert_eq!(half.nudged_end(540, 1_080, true), 1_080);
    }

    #[test]
    fn arrows_walk_a_column_and_jump_to_the_nearest_event_of_the_next_column_with_events() {
        let columns = vec![vec![-1, 540, 600], vec![], vec![570, 660], vec![]];

        assert_eq!(arrow_target(&columns, 0, 0, Arrow::Down), Some((0, 1)));
        assert_eq!(arrow_target(&columns, 0, 2, Arrow::Down), None);
        assert_eq!(arrow_target(&columns, 0, 0, Arrow::Up), None);
        assert_eq!(arrow_target(&columns, 0, 1, Arrow::Right), Some((2, 0)));
        assert_eq!(arrow_target(&columns, 0, 2, Arrow::Right), Some((2, 0)));
        assert_eq!(arrow_target(&columns, 0, 2, Arrow::Left), None);
        assert_eq!(arrow_target(&columns, 2, 1, Arrow::Left), Some((0, 2)));
        assert_eq!(arrow_target(&columns, 2, 1, Arrow::Right), None);
        assert_eq!(
            arrow_target(&[vec![600], vec![570, 630]], 0, 0, Arrow::Right),
            Some((1, 0))
        );
    }

    #[test]
    fn a_month_view_has_the_weeks_from_the_first_to_the_last_day() {
        let sunday = month_weeks(date(2026, 12, 16), Weekday::Sunday);

        assert_eq!(sunday.len(), 5);
        assert_eq!(sunday[0][0], date(2026, 11, 29));
        assert_eq!(sunday[4][6], date(2027, 1, 2));
        assert!(sunday.iter().all(|week| week.len() == 7));
        assert_eq!(month_weeks(date(2026, 2, 10), Weekday::Sunday).len(), 4);
        assert_eq!(month_weeks(date(2026, 2, 10), Weekday::Monday).len(), 5);
        assert_eq!(month_weeks(date(2026, 8, 10), Weekday::Sunday).len(), 6);
        assert_eq!(
            week_of(date(2026, 12, 16), Weekday::Monday),
            date(2026, 12, 14)
        );
        assert_eq!(
            week_of(date(2026, 12, 20), Weekday::Monday),
            date(2026, 12, 14)
        );
        assert_eq!(
            week_of(date(2026, 12, 20), Weekday::Sunday),
            date(2026, 12, 20)
        );
    }

    #[test]
    fn an_agenda_lists_events_by_day_from_a_date_for_some_days() {
        let spans = [
            timed(at(17, 9, 0), at(17, 10, 0)),
            timed(at(16, 14, 0), at(16, 15, 0)),
            Span::new(at(16, 0, 0), None, true),
            timed(at(15, 9, 0), at(15, 10, 0)),
            timed(at(30, 9, 0), at(30, 10, 0)),
            timed(at(16, 8, 0), at(16, 9, 0)),
        ];

        assert_eq!(agenda_order(&spans, None, None), [3, 2, 5, 1, 0, 4]);
        assert_eq!(
            agenda_order(&spans, Some(date(2026, 12, 16)), None),
            [2, 5, 1, 0, 4]
        );
        assert_eq!(
            agenda_order(&spans, Some(date(2026, 12, 16)), Some(2)),
            [2, 5, 1, 0]
        );

        let order = agenda_order(&spans, Some(date(2026, 12, 16)), Some(14));

        assert_eq!(
            agenda_days(&spans, &order),
            [
                (date(2026, 12, 16), vec![2, 5, 1]),
                (date(2026, 12, 17), vec![0]),
            ]
        );
    }

    #[test]
    fn views_page_by_their_own_unit_and_title_the_range() {
        let day = date(2026, 12, 16);

        assert_eq!(ScheduleView::Day.moved(day, 1, 14), date(2026, 12, 17));
        assert_eq!(ScheduleView::Week.moved(day, -1, 14), date(2026, 12, 9));
        assert_eq!(
            ScheduleView::Month.moved(date(2026, 1, 31), 1, 14),
            date(2026, 2, 28)
        );
        assert_eq!(ScheduleView::Agenda.moved(day, 1, 14), date(2026, 12, 30));
        assert_eq!(
            ScheduleView::Day.title(day, Weekday::Monday, 14, Language::En),
            "Wednesday, December 16, 2026"
        );
        assert_eq!(
            ScheduleView::Month.title(day, Weekday::Monday, 14, Language::PtBr),
            "dezembro de 2026"
        );
        assert_eq!(
            ScheduleView::Week.title(day, Weekday::Monday, 14, Language::PtBr),
            "14 \u{2013} 20 de dez. de 2026"
        );
        assert_eq!(
            ScheduleView::Agenda.title(day, Weekday::Monday, 14, Language::En),
            "Dec 16 \u{2013} 29, 2026"
        );
    }

    #[test]
    fn ranges_write_what_their_ends_share_once() {
        let range = |first, last, language| format_range(first, last, language);

        assert_eq!(
            range(date(2026, 12, 14), date(2026, 12, 20), Language::En),
            "Dec 14 \u{2013} 20, 2026"
        );
        assert_eq!(
            range(date(2026, 11, 30), date(2026, 12, 6), Language::En),
            "Nov 30 \u{2013} Dec 6, 2026"
        );
        assert_eq!(
            range(date(2026, 12, 28), date(2027, 1, 3), Language::En),
            "Dec 28, 2026 \u{2013} Jan 3, 2027"
        );
        assert_eq!(
            range(date(2026, 11, 30), date(2026, 12, 6), Language::PtBr),
            "30 de nov. \u{2013} 6 de dez. de 2026"
        );
        assert_eq!(
            range(date(2026, 12, 28), date(2027, 1, 3), Language::PtBr),
            "28 de dez. de 2026 \u{2013} 3 de jan. de 2027"
        );
        assert_eq!(
            range(date(2026, 12, 5), date(2026, 12, 5), Language::En),
            "Dec 5, 2026"
        );
    }

    #[test]
    fn times_and_days_are_written_in_english_and_portuguese() {
        let span = timed(at(16, 9, 30), at(16, 13, 0));
        let day = date(2026, 12, 16);

        assert_eq!(
            format_time(Time { hour: 0, minute: 5 }, Language::En),
            "12:05 AM"
        );
        assert_eq!(
            format_time(
                Time {
                    hour: 12,
                    minute: 0
                },
                Language::En
            ),
            "12:00 PM"
        );
        assert_eq!(
            format_time(
                Time {
                    hour: 13,
                    minute: 0
                },
                Language::PtBr
            ),
            "13:00"
        );
        assert_eq!(format_span(&span, Language::En), "09:30 AM - 01:00 PM");
        assert_eq!(format_span(&span, Language::PtBr), "09:30 - 13:00");
        assert_eq!(
            format_span(&Span::new(at(16, 9, 30), None, false), Language::PtBr),
            "09:30"
        );
        assert_eq!(
            format_span(&Span::new(at(16, 0, 0), None, true), Language::PtBr),
            ""
        );
        assert_eq!(format_day_long(day, Language::En), "Wednesday, December 16");
        assert_eq!(
            format_day_long(day, Language::PtBr),
            "quarta-feira, 16 de dezembro"
        );
        assert_eq!(format_day_short(day, Language::En), "Wed, Dec 16");
        assert_eq!(format_day_short(day, Language::PtBr), "qua., 16 de dez.");
    }

    #[test]
    fn now_is_a_real_time() {
        let now = DateTime::now_utc();

        assert!(now.date.year >= 2024);
        assert_eq!(DateTime::from_minutes(now.minutes()), now);
    }
}
