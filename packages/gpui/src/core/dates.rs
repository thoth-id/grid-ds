use crate::strings::Language;
use crate::text::Text;
use std::fmt;
use std::time::{SystemTime, UNIX_EPOCH};

const MONTHS_EN: [&str; 12] = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];
const MONTHS_PT: [&str; 12] = [
    "janeiro",
    "fevereiro",
    "março",
    "abril",
    "maio",
    "junho",
    "julho",
    "agosto",
    "setembro",
    "outubro",
    "novembro",
    "dezembro",
];
const MONTHS_SHORT_EN: [&str; 12] = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const MONTHS_SHORT_PT: [&str; 12] = [
    "jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez.",
];
const WEEKDAYS_EN: [&str; 7] = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
];
const WEEKDAYS_PT: [&str; 7] = [
    "domingo",
    "segunda-feira",
    "terça-feira",
    "quarta-feira",
    "quinta-feira",
    "sexta-feira",
    "sábado",
];
const WEEKDAYS_SHORT_EN: [&str; 7] = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_SHORT_PT: [&str; 7] = ["dom.", "seg.", "ter.", "qua.", "qui.", "sex.", "sáb."];

/// A day of the week. `Sunday` is 0, as in `Date.getDay()`.
#[derive(Clone, Copy, Debug, Default, Eq, Hash, PartialEq)]
pub enum Weekday {
    #[default]
    Sunday,
    Monday,
    Tuesday,
    Wednesday,
    Thursday,
    Friday,
    Saturday,
}

impl Weekday {
    /// 0 for Sunday to 6 for Saturday.
    pub fn index(self) -> usize {
        self as usize
    }

    pub fn from_index(index: usize) -> Self {
        match index % 7 {
            0 => Self::Sunday,
            1 => Self::Monday,
            2 => Self::Tuesday,
            3 => Self::Wednesday,
            4 => Self::Thursday,
            5 => Self::Friday,
            _ => Self::Saturday,
        }
    }
}

/// A day of the calendar, with no time zone and no time. The fields are always a real day:
/// build one with [`Date::new`] or [`Date::parse`].
#[derive(Clone, Copy, Debug, Eq, Hash, Ord, PartialEq, PartialOrd)]
pub struct Date {
    pub year: i32,
    pub month: u8,
    pub day: u8,
}

pub fn is_leap_year(year: i32) -> bool {
    (year % 4 == 0 && year % 100 != 0) || year % 400 == 0
}

pub fn days_in_month(year: i32, month: u8) -> u8 {
    match month {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        _ if is_leap_year(year) => 29,
        _ => 28,
    }
}

impl Date {
    /// `None` when the month or the day does not exist, such as 2023-02-29.
    pub fn new(year: i32, month: u8, day: u8) -> Option<Self> {
        let valid = (1..=12).contains(&month) && day >= 1 && day <= days_in_month(year, month);

        valid.then_some(Self { year, month, day })
    }

    /// Reads `YYYY-MM-DD` and nothing else.
    pub fn parse(text: &str) -> Option<Self> {
        let mut parts = text.split('-');
        let (year, month, day) = (parts.next()?, parts.next()?, parts.next()?);

        if parts.next().is_some() || year.len() != 4 || month.len() != 2 || day.len() != 2 {
            return None;
        }

        let digits = |part: &str| part.bytes().all(|byte| byte.is_ascii_digit());

        if !(digits(year) && digits(month) && digits(day)) {
            return None;
        }

        Self::new(year.parse().ok()?, month.parse().ok()?, day.parse().ok()?)
    }

    /// Returns the UTC date by the system clock. The standard library has no local date: an app
    /// that needs the local one gives it to the component with `.today(...)`.
    pub fn today_utc() -> Self {
        let seconds = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_or(0, |elapsed| elapsed.as_secs());

        Self::from_days(i64::try_from(seconds / 86_400).unwrap_or(0))
    }

    /// Days since 1970-01-01, negative before it.
    pub fn to_days(self) -> i64 {
        let year = i64::from(self.year) - i64::from(self.month <= 2);
        let era = year.div_euclid(400);
        let year_of_era = year.rem_euclid(400);
        let shifted_month = (i64::from(self.month) + 9) % 12;
        let day_of_year = (153 * shifted_month + 2) / 5 + i64::from(self.day) - 1;
        let day_of_era = year_of_era * 365 + year_of_era / 4 - year_of_era / 100 + day_of_year;

        era * 146_097 + day_of_era - 719_468
    }

    pub fn from_days(days: i64) -> Self {
        let shifted = days + 719_468;
        let era = shifted.div_euclid(146_097);
        let day_of_era = shifted.rem_euclid(146_097);
        let year_of_era =
            (day_of_era - day_of_era / 1460 + day_of_era / 36_524 - day_of_era / 146_096) / 365;
        let day_of_year = day_of_era - (365 * year_of_era + year_of_era / 4 - year_of_era / 100);
        let shifted_month = (5 * day_of_year + 2) / 153;
        let day = day_of_year - (153 * shifted_month + 2) / 5 + 1;
        let month = if shifted_month < 10 {
            shifted_month + 3
        } else {
            shifted_month - 9
        };
        let year = year_of_era + era * 400 + i64::from(month <= 2);

        Self {
            year: i32::try_from(year).unwrap_or(0),
            month: u8::try_from(month).unwrap_or(1),
            day: u8::try_from(day).unwrap_or(1),
        }
    }

    pub fn weekday(self) -> Weekday {
        Weekday::from_index((self.to_days() + 4).rem_euclid(7) as usize)
    }

    pub fn add_days(self, days: i64) -> Self {
        Self::from_days(self.to_days() + days)
    }

    /// Moves by whole months and keeps the day, or the last day of a shorter month.
    pub fn add_months(self, months: i32) -> Self {
        let index = self.month_index() + months;
        let (year, month) = (index.div_euclid(12), (index.rem_euclid(12) + 1) as u8);

        Self {
            year,
            month,
            day: self.day.min(days_in_month(year, month)),
        }
    }

    pub fn first_of_month(self) -> Self {
        Self { day: 1, ..self }
    }

    /// Months since year 0, to compare and count months.
    pub fn month_index(self) -> i32 {
        self.year * 12 + i32::from(self.month) - 1
    }

    /// How many days the weekday of `self` is after `start`.
    pub fn weekday_offset(self, start: Weekday) -> usize {
        (self.weekday().index() + 7 - start.index()) % 7
    }

    pub fn clamp(self, min: Option<Self>, max: Option<Self>) -> Self {
        let low = min.map_or(self, |min| self.max(min));

        max.map_or(low, |max| low.min(max))
    }
}

impl fmt::Display for Date {
    /// `YYYY-MM-DD`.
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(
            formatter,
            "{:04}-{:02}-{:02}",
            self.year, self.month, self.day
        )
    }
}

/// An hour and a minute on a 24-hour clock.
#[derive(Clone, Copy, Debug, Eq, Hash, Ord, PartialEq, PartialOrd)]
pub struct Time {
    pub hour: u8,
    pub minute: u8,
}

impl Time {
    pub fn new(hour: u8, minute: u8) -> Option<Self> {
        (hour < 24 && minute < 60).then_some(Self { hour, minute })
    }

    /// Reads `HH:mm` and nothing else.
    pub fn parse(text: &str) -> Option<Self> {
        let (hour, minute) = text.split_once(':')?;

        if hour.len() != 2 || minute.len() != 2 {
            return None;
        }

        if !(hour.bytes().all(|byte| byte.is_ascii_digit())
            && minute.bytes().all(|byte| byte.is_ascii_digit()))
        {
            return None;
        }

        Self::new(hour.parse().ok()?, minute.parse().ok()?)
    }

    pub fn minutes(self) -> u32 {
        u32::from(self.hour) * 60 + u32::from(self.minute)
    }
}

impl fmt::Display for Time {
    /// `HH:mm`.
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(formatter, "{:02}:{:02}", self.hour, self.minute)
    }
}

/// The days from `start` to `end`, both included.
#[derive(Clone, Copy, Debug, Eq, Hash, PartialEq)]
pub struct DateRange {
    pub start: Date,
    pub end: Date,
}

impl DateRange {
    /// Returns the range between two days picked in any order.
    pub fn between(first: Date, second: Date) -> Self {
        Self {
            start: first.min(second),
            end: first.max(second),
        }
    }

    pub fn contains(self, date: Date) -> bool {
        self.start <= date && date <= self.end
    }
}

/// Returns the quick ranges of a date range field, ending today.
pub fn range_presets(today: Date) -> Vec<(Text, DateRange)> {
    let month_start = today.first_of_month();
    let next_month = month_start.add_months(1);
    let previous_start = month_start.add_months(-1);

    vec![
        (
            Text::DateRangeToday,
            DateRange {
                start: today,
                end: today,
            },
        ),
        (
            Text::DateRangeLast7,
            DateRange {
                start: today.add_days(-6),
                end: today,
            },
        ),
        (
            Text::DateRangeLast30,
            DateRange {
                start: today.add_days(-29),
                end: today,
            },
        ),
        (
            Text::DateRangeThisMonth,
            DateRange {
                start: month_start,
                end: next_month.add_days(-1),
            },
        ),
        (
            Text::DateRangeLastMonth,
            DateRange {
                start: previous_start,
                end: month_start.add_days(-1),
            },
        ),
    ]
}

/// Returns the 42 days of a month view: six weeks starting at the `week_start` on or before the
/// 1st.
pub fn month_grid(month: Date, week_start: Weekday) -> Vec<Date> {
    let first = month.first_of_month();
    let start = first.add_days(-(first.weekday_offset(week_start) as i64));

    (0..42).map(|offset| start.add_days(offset)).collect()
}

/// Where the arrow, Page and Home and End keys of a month view take the focused day.
pub fn calendar_target(key: &str, focus: Date, week_start: Weekday) -> Option<Date> {
    let offset = focus.weekday_offset(week_start) as i64;

    match key {
        "left" => Some(focus.add_days(-1)),
        "right" => Some(focus.add_days(1)),
        "up" => Some(focus.add_days(-7)),
        "down" => Some(focus.add_days(7)),
        "pageup" => Some(focus.add_months(-1)),
        "pagedown" => Some(focus.add_months(1)),
        "home" => Some(focus.add_days(-offset)),
        "end" => Some(focus.add_days(6 - offset)),
        _ => None,
    }
}

fn pick<'a>(
    language: Language,
    english: &'a [&'a str],
    portuguese: &'a [&'a str],
    index: usize,
) -> &'a str {
    match language {
        Language::En => english[index],
        Language::PtBr => portuguese[index],
    }
}

pub fn month_name(language: Language, month: u8) -> &'static str {
    pick(language, &MONTHS_EN, &MONTHS_PT, usize::from(month - 1))
}

pub fn month_short(language: Language, month: u8) -> &'static str {
    pick(
        language,
        &MONTHS_SHORT_EN,
        &MONTHS_SHORT_PT,
        usize::from(month - 1),
    )
}

pub fn weekday_name(language: Language, weekday: Weekday) -> &'static str {
    pick(language, &WEEKDAYS_EN, &WEEKDAYS_PT, weekday.index())
}

pub fn weekday_short(language: Language, weekday: Weekday) -> &'static str {
    pick(
        language,
        &WEEKDAYS_SHORT_EN,
        &WEEKDAYS_SHORT_PT,
        weekday.index(),
    )
}

/// `Dec 18, 2026` or `18 de dez. de 2026`, as the field shows a date.
pub fn format_short(date: Date, language: Language) -> String {
    match language {
        Language::En => format!(
            "{} {:02}, {}",
            MONTHS_SHORT_EN[usize::from(date.month - 1)],
            date.day,
            date.year
        ),
        Language::PtBr => format!(
            "{:02} de {} de {}",
            date.day,
            MONTHS_SHORT_PT[usize::from(date.month - 1)],
            date.year
        ),
    }
}

/// `Friday, December 18, 2026` or `sexta-feira, 18 de dezembro de 2026`, for screen readers.
pub fn format_full(date: Date, language: Language) -> String {
    let weekday = weekday_name(language, date.weekday());
    let month = month_name(language, date.month);

    match language {
        Language::En => format!("{weekday}, {month} {}, {}", date.day, date.year),
        Language::PtBr => format!("{weekday}, {} de {month} de {}", date.day, date.year),
    }
}

/// `December 2026` or `dezembro de 2026`, the title of a month view.
pub fn format_title(date: Date, language: Language) -> String {
    let month = month_name(language, date.month);

    match language {
        Language::En => format!("{month} {}", date.year),
        Language::PtBr => format!("{month} de {}", date.year),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn date(year: i32, month: u8, day: u8) -> Date {
        Date::new(year, month, day).expect("a real day")
    }

    #[test]
    fn leap_years_follow_the_century_rule() {
        assert!(is_leap_year(2024));
        assert!(is_leap_year(2000));
        assert!(!is_leap_year(1900));
        assert!(!is_leap_year(2023));
        assert_eq!(days_in_month(2024, 2), 29);
        assert_eq!(days_in_month(2100, 2), 28);
        assert_eq!(days_in_month(2026, 4), 30);
        assert_eq!(days_in_month(2026, 12), 31);
    }

    #[test]
    fn new_rejects_days_that_do_not_exist() {
        assert_eq!(Date::new(2023, 2, 29), None);
        assert_eq!(
            Date::new(2024, 2, 29),
            Some(Date {
                year: 2024,
                month: 2,
                day: 29
            })
        );
        assert_eq!(Date::new(2026, 13, 1), None);
        assert_eq!(Date::new(2026, 0, 1), None);
        assert_eq!(Date::new(2026, 4, 31), None);
        assert_eq!(Date::new(2026, 4, 0), None);
    }

    #[test]
    fn iso_text_is_read_strictly_and_written_with_padding() {
        assert_eq!(Date::parse("2026-12-18"), Some(date(2026, 12, 18)));
        assert_eq!(Date::parse("2026-2-8"), None);
        assert_eq!(Date::parse("2026-02-30"), None);
        assert_eq!(Date::parse("18/12/2026"), None);
        assert_eq!(Date::parse("2026-12-18-01"), None);
        assert_eq!(Date::parse("+026-12-18"), None);
        assert_eq!(Date::parse(""), None);
        assert_eq!(date(2026, 3, 4).to_string(), "2026-03-04");
        assert_eq!(date(987, 3, 4).to_string(), "0987-03-04");
    }

    #[test]
    fn weekdays_and_day_counts_match_known_dates() {
        assert_eq!(date(1970, 1, 1).to_days(), 0);
        assert_eq!(date(1970, 1, 1).weekday(), Weekday::Thursday);
        assert_eq!(date(2026, 12, 18).weekday(), Weekday::Friday);
        assert_eq!(date(2000, 2, 29).weekday(), Weekday::Tuesday);
        assert_eq!(date(1969, 12, 31).weekday(), Weekday::Wednesday);
        assert_eq!(
            Date::from_days(date(2026, 12, 18).to_days()),
            date(2026, 12, 18)
        );
        assert_eq!(Date::from_days(-1), date(1969, 12, 31));
    }

    #[test]
    fn adding_days_crosses_months_years_and_leap_days() {
        assert_eq!(date(2026, 12, 31).add_days(1), date(2027, 1, 1));
        assert_eq!(date(2024, 2, 28).add_days(1), date(2024, 2, 29));
        assert_eq!(date(2023, 2, 28).add_days(1), date(2023, 3, 1));
        assert_eq!(date(2026, 1, 1).add_days(-1), date(2025, 12, 31));
    }

    #[test]
    fn adding_months_keeps_the_day_or_the_last_one_of_the_month() {
        assert_eq!(date(2026, 1, 31).add_months(1), date(2026, 2, 28));
        assert_eq!(date(2024, 1, 31).add_months(1), date(2024, 2, 29));
        assert_eq!(date(2026, 12, 15).add_months(1), date(2027, 1, 15));
        assert_eq!(date(2026, 1, 15).add_months(-1), date(2025, 12, 15));
        assert_eq!(date(2026, 3, 31).add_months(-13), date(2025, 2, 28));
    }

    #[test]
    fn the_month_grid_has_six_weeks_that_start_on_the_chosen_weekday() {
        let sunday = month_grid(date(2026, 12, 18), Weekday::Sunday);

        assert_eq!(sunday.len(), 42);
        assert_eq!(sunday[0], date(2026, 11, 29));
        assert_eq!(sunday[2], date(2026, 12, 1));
        assert_eq!(sunday[41], date(2027, 1, 9));

        let monday = month_grid(date(2026, 12, 18), Weekday::Monday);

        assert_eq!(monday[0], date(2026, 11, 30));
        assert_eq!(monday[0].weekday(), Weekday::Monday);

        let starts_on_week_start = month_grid(date(2026, 2, 10), Weekday::Sunday);

        assert_eq!(starts_on_week_start[0], date(2026, 2, 1));
    }

    #[test]
    fn calendar_keys_move_by_day_week_month_and_to_the_edges_of_the_week() {
        let focus = date(2026, 12, 18);

        assert_eq!(
            calendar_target("left", focus, Weekday::Sunday),
            Some(date(2026, 12, 17))
        );
        assert_eq!(
            calendar_target("down", focus, Weekday::Sunday),
            Some(date(2026, 12, 25))
        );
        assert_eq!(
            calendar_target("up", focus, Weekday::Sunday),
            Some(date(2026, 12, 11))
        );
        assert_eq!(
            calendar_target("pagedown", focus, Weekday::Sunday),
            Some(date(2027, 1, 18))
        );
        assert_eq!(
            calendar_target("pageup", focus, Weekday::Sunday),
            Some(date(2026, 11, 18))
        );
        assert_eq!(
            calendar_target("home", focus, Weekday::Sunday),
            Some(date(2026, 12, 13))
        );
        assert_eq!(
            calendar_target("end", focus, Weekday::Sunday),
            Some(date(2026, 12, 19))
        );
        assert_eq!(
            calendar_target("home", focus, Weekday::Monday),
            Some(date(2026, 12, 14))
        );
        assert_eq!(
            calendar_target("end", focus, Weekday::Monday),
            Some(date(2026, 12, 20))
        );
        assert_eq!(calendar_target("a", focus, Weekday::Sunday), None);
    }

    #[test]
    fn ranges_order_their_ends_and_contain_both() {
        let range = DateRange::between(date(2026, 12, 9), date(2026, 12, 2));

        assert_eq!(range.start, date(2026, 12, 2));
        assert_eq!(range.end, date(2026, 12, 9));
        assert!(range.contains(date(2026, 12, 2)));
        assert!(range.contains(date(2026, 12, 9)));
        assert!(!range.contains(date(2026, 12, 10)));
    }

    #[test]
    fn presets_end_today_and_the_months_follow_the_calendar() {
        let presets = range_presets(date(2024, 3, 15));
        let range = |text| {
            presets
                .iter()
                .find(|(label, _)| *label == text)
                .map(|(_, range)| *range)
        };

        assert_eq!(
            range(Text::DateRangeLast7).map(|range| range.start),
            Some(date(2024, 3, 9))
        );
        assert_eq!(
            range(Text::DateRangeLast30).map(|range| range.start),
            Some(date(2024, 2, 15))
        );
        assert_eq!(
            range(Text::DateRangeThisMonth).map(|range| range.end),
            Some(date(2024, 3, 31))
        );
        assert_eq!(
            range(Text::DateRangeLastMonth),
            Some(DateRange {
                start: date(2024, 2, 1),
                end: date(2024, 2, 29)
            })
        );
        assert!(presets.iter().all(|(label, range)| {
            *label == Text::DateRangeThisMonth
                || *label == Text::DateRangeLastMonth
                || range.end == date(2024, 3, 15)
        }));
    }

    #[test]
    fn clamp_keeps_a_day_between_the_limits() {
        let (min, max) = (Some(date(2026, 12, 10)), Some(date(2026, 12, 20)));

        assert_eq!(date(2026, 12, 1).clamp(min, max), date(2026, 12, 10));
        assert_eq!(date(2026, 12, 25).clamp(min, max), date(2026, 12, 20));
        assert_eq!(date(2026, 12, 15).clamp(min, max), date(2026, 12, 15));
        assert_eq!(date(2026, 12, 25).clamp(None, None), date(2026, 12, 25));
    }

    #[test]
    fn dates_are_written_in_english_and_portuguese() {
        let day = date(2026, 12, 18);
        let early = date(2026, 11, 3);

        assert_eq!(format_short(day, Language::En), "Dec 18, 2026");
        assert_eq!(format_short(early, Language::En), "Nov 03, 2026");
        assert_eq!(format_short(day, Language::PtBr), "18 de dez. de 2026");
        assert_eq!(format_full(day, Language::En), "Friday, December 18, 2026");
        assert_eq!(
            format_full(day, Language::PtBr),
            "sexta-feira, 18 de dezembro de 2026"
        );
        assert_eq!(format_title(day, Language::En), "December 2026");
        assert_eq!(
            format_title(date(2027, 3, 1), Language::PtBr),
            "março de 2027"
        );
        assert_eq!(weekday_short(Language::PtBr, Weekday::Saturday), "sáb.");
        assert_eq!(weekday_short(Language::En, Weekday::Monday), "Mon");
    }

    #[test]
    fn times_are_read_and_written_as_hh_mm() {
        assert_eq!(Time::parse("14:30"), Time::new(14, 30));
        assert_eq!(Time::parse("24:00"), None);
        assert_eq!(Time::parse("9:05"), None);
        assert_eq!(Time::parse("09:60"), None);
        assert_eq!(Time::parse("0930"), None);
        assert_eq!(
            Time::new(9, 5).map(|time| time.to_string()),
            Some("09:05".to_string())
        );
        assert_eq!(Time::new(14, 30).map(Time::minutes), Some(870));
    }

    #[test]
    fn today_is_a_real_day() {
        let today = Date::today_utc();

        assert!(today.year >= 2024);
        assert_eq!(Date::new(today.year, today.month, today.day), Some(today));
    }
}
