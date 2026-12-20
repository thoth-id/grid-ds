//! Seconds since the Unix epoch as clock times and relative dates, for chats and notifications. The
//! app passes the offset of its time zone in minutes, so nothing here reads the system clock or
//! zone.

use super::dates::{Date, month_name};
use crate::strings::Language;

const SECONDS_PER_DAY: i64 = 86_400;

/// Returns the day, counted from 1970-01-01, that `seconds` falls on in a zone `offset_minutes`
/// ahead of UTC.
pub fn day_number(seconds: i64, offset_minutes: i32) -> i64 {
    (seconds + i64::from(offset_minutes) * 60).div_euclid(SECONDS_PER_DAY)
}

/// `9:12 AM` in English, `09:12` in Portuguese.
pub fn clock(seconds: i64, offset_minutes: i32, language: Language) -> String {
    let minutes = (seconds + i64::from(offset_minutes) * 60).rem_euclid(SECONDS_PER_DAY) / 60;
    let (hour, minute) = (minutes / 60, minutes % 60);

    match language {
        Language::PtBr => format!("{hour:02}:{minute:02}"),
        Language::En => {
            let twelve = if hour % 12 == 0 { 12 } else { hour % 12 };
            let suffix = if hour < 12 { "AM" } else { "PM" };

            format!("{twelve}:{minute:02} {suffix}")
        }
    }
}

/// `November 14`, or `November 14, 2025` when the year is not the year of `today`.
pub fn long_date(day: i64, today: i64, language: Language) -> String {
    let date = Date::from_days(day);
    let same_year = date.year == Date::from_days(today).year;
    let month = month_name(language, date.month);

    match (language, same_year) {
        (Language::En, true) => format!("{month} {}", date.day),
        (Language::En, false) => format!("{month} {}, {}", date.day, date.year),
        (Language::PtBr, true) => format!("{} de {}", date.day, month),
        (Language::PtBr, false) => format!("{} de {} de {}", date.day, month, date.year),
    }
}

/// How long ago something happened, from the gap in seconds, as the web package words it.
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum Ago {
    Now,
    Minutes(i64),
    Hours(i64),
    Yesterday,
    Days(i64),
    On(String),
}

pub fn ago(seconds: i64, now: i64, offset_minutes: i32, language: Language) -> Ago {
    let gap = (now - seconds).max(0);

    match gap {
        0..45 => Ago::Now,
        45..3_600 => Ago::Minutes((gap / 60).max(1)),
        3_600..SECONDS_PER_DAY => Ago::Hours(gap / 3_600),
        SECONDS_PER_DAY..172_800 => Ago::Yesterday,
        172_800..604_800 => Ago::Days(gap / SECONDS_PER_DAY),
        _ => Ago::On(long_date(
            day_number(seconds, offset_minutes),
            day_number(now, offset_minutes),
            language,
        )),
    }
}

pub fn ago_text(ago: &Ago, language: Language) -> String {
    let plural = |n: &i64, one: &'static str, many: &'static str| if *n == 1 { one } else { many };

    match (language, ago) {
        (Language::En, Ago::Now) => "just now".into(),
        (Language::PtBr, Ago::Now) => "agora".into(),
        (Language::En, Ago::Minutes(n)) => format!("{n} {} ago", plural(n, "minute", "minutes")),
        (Language::PtBr, Ago::Minutes(n)) => format!("há {n} {}", plural(n, "minuto", "minutos")),
        (Language::En, Ago::Hours(n)) => format!("{n} {} ago", plural(n, "hour", "hours")),
        (Language::PtBr, Ago::Hours(n)) => format!("há {n} {}", plural(n, "hora", "horas")),
        (Language::En, Ago::Yesterday) => "yesterday".into(),
        (Language::PtBr, Ago::Yesterday) => "ontem".into(),
        (Language::En, Ago::Days(n)) => format!("{n} days ago"),
        (Language::PtBr, Ago::Days(n)) => format!("há {n} dias"),
        (_, Ago::On(date)) => date.clone(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const NOON: i64 = 1_700_049_600;

    #[test]
    fn the_offset_moves_the_day_and_the_clock() {
        assert_eq!(day_number(NOON + 13 * 3_600, 0), day_number(NOON, 0) + 1);
        assert_eq!(day_number(NOON + 13 * 3_600, -180), day_number(NOON, 0));
        assert_eq!(clock(NOON, -180, Language::PtBr), "09:00");
        assert_eq!(clock(NOON, -180, Language::En), "9:00 AM");
    }

    #[test]
    fn twelve_hour_clock_handles_midnight_and_noon() {
        assert_eq!(clock(0, 0, Language::En), "12:00 AM");
        assert_eq!(clock(12 * 3_600 + 5 * 60, 0, Language::En), "12:05 PM");
        assert_eq!(clock(23 * 3_600 + 59 * 60, 0, Language::PtBr), "23:59");
    }

    #[test]
    fn long_dates_name_the_year_only_when_it_differs() {
        let today = day_number(NOON, 0);

        assert_eq!(long_date(today - 1, today, Language::En), "November 14");
        assert_eq!(
            long_date(today - 1, today, Language::PtBr),
            "14 de novembro"
        );
        assert_eq!(
            long_date(today - 400, today, Language::En),
            "October 11, 2022"
        );
        assert_eq!(
            long_date(today - 400, today, Language::PtBr),
            "11 de outubro de 2022"
        );
    }

    #[test]
    fn relative_times_step_from_minutes_to_dates() {
        let at = |gap: i64| ago(NOON - gap, NOON, 0, Language::En);

        assert_eq!(at(30), Ago::Now);
        assert_eq!(at(5 * 60), Ago::Minutes(5));
        assert_eq!(at(2 * 3_600), Ago::Hours(2));
        assert_eq!(at(14 * 3_600), Ago::Hours(14));
        assert_eq!(at(30 * 3_600), Ago::Yesterday);
        assert_eq!(at(3 * 86_400), Ago::Days(3));
        assert_eq!(at(20 * 86_400), Ago::On("October 26".into()));
        assert_eq!(ago_text(&Ago::Minutes(1), Language::PtBr), "há 1 minuto");
        assert_eq!(ago_text(&Ago::Hours(2), Language::En), "2 hours ago");
    }
}
