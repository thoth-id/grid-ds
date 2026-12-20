use crate::strings::Language;

const DAY_MS: f64 = 86_400_000.0;

/// How far apart date ticks can be, from the finest to the coarsest: days or months.
const PLANS: [(Unit, i64); 11] = [
    (Unit::Days, 1),
    (Unit::Days, 2),
    (Unit::Days, 7),
    (Unit::Days, 14),
    (Unit::Months, 1),
    (Unit::Months, 2),
    (Unit::Months, 3),
    (Unit::Months, 6),
    (Unit::Months, 12),
    (Unit::Months, 24),
    (Unit::Months, 60),
];

const STEPS: [f64; 5] = [1.0, 2.0, 2.5, 5.0, 10.0];

const MONTHS_EN: [&str; 12] = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MONTHS_PT_BR: [&str; 12] = [
    "jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez.",
];

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Unit {
    Days,
    Months,
}

/// How a series is drawn, so that series differ by more than colour.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct SeriesStyle {
    pub ink: SeriesInk,
    /// Dash and gap lengths of a line, `None` for a solid one.
    pub dash: Option<[f32; 2]>,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum SeriesInk {
    Ink,
    Muted,
    Subtle,
}

/// Returns the style of the series at `index`, repeating after the third.
pub fn series_style(index: usize) -> SeriesStyle {
    match index % 3 {
        0 => SeriesStyle {
            ink: SeriesInk::Ink,
            dash: None,
        },
        1 => SeriesStyle {
            ink: SeriesInk::Muted,
            dash: Some([5.0, 3.0]),
        },
        _ => SeriesStyle {
            ink: SeriesInk::Subtle,
            dash: Some([1.5, 3.0]),
        },
    }
}

#[derive(Clone, Debug, PartialEq)]
pub struct TickRange {
    pub lo: f64,
    pub hi: f64,
    pub ticks: Vec<f64>,
}

/// Round tick values that cover `low` to `high` with about `count` ticks.
pub fn ticks(low: f64, high: f64, count: usize) -> TickRange {
    if !low.is_finite() || !high.is_finite() {
        return ticks(0.0, 1.0, count);
    }

    let (low, high) = (low.min(high), low.max(high));
    let top = if high == low { low + 1.0 } else { high };
    let raw = (top - low) / (count.max(2) - 1) as f64;
    let magnitude = 10f64.powf(raw.log10().floor());
    let mut step = magnitude;

    for factor in STEPS {
        step = factor * magnitude;

        if step >= raw {
            break;
        }
    }

    if !(step.is_finite() && step > 0.0) {
        return ticks(0.0, 1.0, count);
    }

    let decimals = (-step.log10().floor() + 1.0).max(0.0) as i32;
    let rounding = 10f64.powi(decimals);
    let first = (low / step + 1e-9).floor() * step;
    let last = (top / step - 1e-9).ceil() * step;
    let mut ticks = Vec::new();
    let mut value = first;

    while value <= last + step / 2.0 && value + step != value {
        ticks.push((value * rounding).round() / rounding);
        value += step;
    }

    if ticks.is_empty() {
        return TickRange {
            lo: low,
            hi: high,
            ticks: vec![low, high],
        };
    }

    TickRange {
        lo: ticks[0],
        hi: ticks[ticks.len() - 1],
        ticks,
    }
}

/// The index that a key moves to inside `count` points, or `None` for other keys.
pub fn next_index(key: &str, index: usize, count: usize) -> Option<usize> {
    let last = count.saturating_sub(1);

    match key {
        "right" | "down" => Some((index + 1).min(last)),
        "left" | "up" => Some(index.saturating_sub(1)),
        "home" => Some(0),
        "end" => Some(last),
        _ => None,
    }
}

/// Numbers as `toLocaleString` writes them: up to three decimals and a grouping mark.
pub fn format_number(value: f64, language: Language) -> String {
    if !value.is_finite() {
        return value.to_string();
    }

    let (decimal, group) = match language {
        Language::En => ('.', ','),
        Language::PtBr => (',', '.'),
    };
    let text = format!("{:.3}", value.abs());
    let (whole, fraction) = text.split_once('.').unwrap_or((&text, ""));
    let fraction = fraction.trim_end_matches('0');
    let mut grouped = String::new();

    for (index, digit) in whole.chars().enumerate() {
        if index > 0 && (whole.len() - index) % 3 == 0 {
            grouped.push(group);
        }

        grouped.push(digit);
    }

    if !fraction.is_empty() {
        grouped.push(decimal);
        grouped.push_str(fraction);
    }

    let is_zero = grouped.chars().all(|char| matches!(char, '0' | '.' | ','));
    let sign = if value < 0.0 && !is_zero { "-" } else { "" };

    format!("{sign}{grouped}")
}

/// Days since 1970-01-01 of a civil date.
pub fn days_from_civil(year: i64, month: i64, day: i64) -> i64 {
    let year = if month <= 2 { year - 1 } else { year };
    let era = year.div_euclid(400);
    let year_of_era = year - era * 400;
    let day_of_year = (153 * (month + if month > 2 { -3 } else { 9 }) + 2) / 5 + day - 1;
    let day_of_era = year_of_era * 365 + year_of_era / 4 - year_of_era / 100 + day_of_year;

    era * 146_097 + day_of_era - 719_468
}

/// Returns the year, month (1 to 12) and day of a count of days since 1970-01-01.
pub fn civil_from_days(days: i64) -> (i64, i64, i64) {
    let shifted = days + 719_468;
    let era = shifted.div_euclid(146_097);
    let day_of_era = shifted - era * 146_097;
    let year_of_era =
        (day_of_era - day_of_era / 1460 + day_of_era / 36_524 - day_of_era / 146_096) / 365;
    let day_of_year = day_of_era - (365 * year_of_era + year_of_era / 4 - year_of_era / 100);
    let month_index = (5 * day_of_year + 2) / 153;
    let day = day_of_year - (153 * month_index + 2) / 5 + 1;
    let month = if month_index < 10 {
        month_index + 3
    } else {
        month_index - 9
    };
    let year = year_of_era + era * 400 + i64::from(month <= 2);

    (year, month, day)
}

fn days_in_month(year: i64, month: i64) -> i64 {
    days_from_civil(year + month / 12, month % 12 + 1, 1) - days_from_civil(year, month, 1)
}

/// Returns the time in milliseconds of an ISO date (`2026-11-05`) or date and time
/// (`2026-11-05T10:30:00`, read as UTC). `None` when it is not a real date.
pub fn parse_date(text: &str) -> Option<f64> {
    let (date, time) = match text.split_once('T') {
        Some((date, time)) => (date, Some(time)),
        None => (text, None),
    };
    let mut parts = date.split('-').map(|part| part.parse::<i64>().ok());
    let (year, month, day) = (parts.next()??, parts.next()??, parts.next()??);

    if parts.next().is_some() || !(1..=12).contains(&month) {
        return None;
    }

    if day < 1 || day > days_in_month(year, month) {
        return None;
    }

    let mut millis = days_from_civil(year, month, day) as f64 * DAY_MS;

    if let Some(time) = time {
        let time = time.trim_end_matches('Z');
        let mut fields = time.split(':').map(|field| field.parse::<f64>().ok());
        let hours = fields.next()??;
        let minutes = fields.next().flatten().unwrap_or(0.0);
        let seconds = fields.next().flatten().unwrap_or(0.0);

        millis += ((hours * 60.0 + minutes) * 60.0 + seconds) * 1000.0;
    }

    Some(millis)
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum DateFormat {
    /// Day and month, such as "Nov 5".
    Day,
    /// Month and year, such as "Nov 26".
    Month,
    /// Day, month and year, such as "Nov 5, 2026".
    Full,
}

pub fn format_date(millis: f64, format: DateFormat, language: Language) -> String {
    let (year, month, day) = civil_from_days((millis / DAY_MS).floor() as i64);
    let index = (month - 1) as usize;

    match (language, format) {
        (Language::En, DateFormat::Day) => format!("{} {day}", MONTHS_EN[index]),
        (Language::En, DateFormat::Month) => {
            format!("{} {:02}", MONTHS_EN[index], year.rem_euclid(100))
        }
        (Language::En, DateFormat::Full) => format!("{} {day}, {year}", MONTHS_EN[index]),
        (Language::PtBr, DateFormat::Day) => format!("{day} de {}", MONTHS_PT_BR[index]),
        (Language::PtBr, DateFormat::Month) => {
            format!("{} de {:02}", MONTHS_PT_BR[index], year.rem_euclid(100))
        }
        (Language::PtBr, DateFormat::Full) => {
            format!("{day} de {} de {year}", MONTHS_PT_BR[index])
        }
    }
}

#[derive(Clone, Debug, PartialEq)]
pub struct DateTick {
    pub time: f64,
    pub label: String,
}

fn plan_time(start: f64, unit: Unit, amount: i64, index: i64) -> f64 {
    match unit {
        Unit::Days => start + (index * amount) as f64 * DAY_MS,
        Unit::Months => {
            let (year, month, day) = civil_from_days((start / DAY_MS).floor() as i64);
            let total = year * 12 + (month - 1) + index * amount;
            let (year, month) = (total.div_euclid(12), total.rem_euclid(12) + 1);
            let day = day.min(days_in_month(year, month));

            days_from_civil(year, month, day) as f64 * DAY_MS
        }
    }
}

/// Ticks on whole days or months from `low` to `high`, using the finest step that gives at most
/// `max` of them.
pub fn date_ticks(low: f64, high: f64, max: usize, language: Language) -> Vec<DateTick> {
    if !low.is_finite() || !high.is_finite() {
        return Vec::new();
    }

    let mut times = Vec::new();
    let mut plan = PLANS[0];

    for current in PLANS {
        plan = current;
        times.clear();

        for index in 0.. {
            let time = plan_time(low, plan.0, plan.1, index);

            if time > high || times.len() > max {
                break;
            }

            times.push(time);
        }

        if times.len() <= max {
            break;
        }
    }

    times.truncate(max);

    let format = match plan.0 {
        Unit::Days => DateFormat::Day,
        Unit::Months => DateFormat::Month,
    };

    times
        .into_iter()
        .map(|time| DateTick {
            time,
            label: format_date(time, format, language),
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ticks_round_to_nice_values_that_cover_the_range() {
        let range = ticks(0.0, 41_900.0, 5);

        assert_eq!(range.ticks, [0.0, 20_000.0, 40_000.0, 60_000.0]);
        assert_eq!((range.lo, range.hi), (0.0, 60_000.0));

        let range = ticks(0.0, 642.0, 5);

        assert_eq!(range.ticks, [0.0, 200.0, 400.0, 600.0, 800.0]);
    }

    #[test]
    fn ticks_of_an_empty_range_still_span_one_step() {
        let range = ticks(3.0, 3.0, 3);

        assert_eq!(range.lo, 3.0);
        assert!(range.hi > range.lo);
    }

    #[test]
    fn ticks_of_a_range_that_is_not_finite_fall_back_to_a_unit_range() {
        for (low, high) in [
            (f64::NAN, 1.0),
            (0.0, f64::NAN),
            (0.0, f64::INFINITY),
            (f64::NEG_INFINITY, f64::INFINITY),
        ] {
            let range = ticks(low, high, 5);

            assert_eq!((range.lo, range.hi), (0.0, 1.0), "{low} to {high}");
            assert!(range.ticks.len() >= 2);
        }
    }

    #[test]
    fn ticks_of_a_range_too_fine_for_the_floats_end() {
        let range = ticks(1e16, 1e16 + 2.0, 5);

        assert!(!range.ticks.is_empty());
        assert!(range.ticks.len() <= 10);
    }

    #[test]
    fn ticks_of_a_reversed_range_cover_it() {
        let range = ticks(10.0, 0.0, 3);

        assert_eq!((range.lo, range.hi), (0.0, 10.0));
    }

    #[test]
    fn date_ticks_stop_when_there_are_too_many() {
        let low = parse_date("1000-01-01").unwrap();
        let high = parse_date("9000-01-01").unwrap();
        let ticks = date_ticks(low, high, 6, Language::En);

        assert!(ticks.len() <= 6);
    }

    #[test]
    fn ticks_keep_decimals_without_float_noise() {
        let range = ticks(0.0, 1.0, 5);

        assert_eq!(range.ticks, [0.0, 0.25, 0.5, 0.75, 1.0]);
        assert_eq!(ticks(0.0, 0.3, 4).ticks, [0.0, 0.1, 0.2, 0.3]);
    }

    #[test]
    fn keys_move_the_index_and_stop_at_the_ends() {
        assert_eq!(next_index("right", 2, 5), Some(3));
        assert_eq!(next_index("down", 4, 5), Some(4));
        assert_eq!(next_index("left", 0, 5), Some(0));
        assert_eq!(next_index("up", 3, 5), Some(2));
        assert_eq!(next_index("home", 3, 5), Some(0));
        assert_eq!(next_index("end", 1, 5), Some(4));
        assert_eq!(next_index("a", 1, 5), None);
    }

    #[test]
    fn numbers_group_and_trim_like_the_locale() {
        assert_eq!(format_number(1234567.0, Language::En), "1,234,567");
        assert_eq!(format_number(1234567.891, Language::PtBr), "1.234.567,891");
        assert_eq!(format_number(0.5, Language::En), "0.5");
        assert_eq!(format_number(-1200.0, Language::PtBr), "-1.200");
        assert_eq!(format_number(41900.0, Language::PtBr), "41.900");
        assert_eq!(format_number(999.0, Language::En), "999");
        assert_eq!(format_number(1.00049, Language::En), "1");
        assert_eq!(format_number(-0.0001, Language::En), "0");
    }

    #[test]
    fn civil_dates_round_trip() {
        assert_eq!(days_from_civil(1970, 1, 1), 0);
        assert_eq!(civil_from_days(days_from_civil(2026, 11, 5)), (2026, 11, 5));
        assert_eq!(civil_from_days(days_from_civil(2024, 2, 29)), (2024, 2, 29));
        assert_eq!(civil_from_days(-1), (1969, 12, 31));
    }

    #[test]
    fn dates_parse_only_when_real() {
        assert_eq!(parse_date("1970-01-02"), Some(DAY_MS));
        assert_eq!(parse_date("1970-01-01T01:30:00Z"), Some(5_400_000.0));
        assert_eq!(parse_date("2026-02-30"), None);
        assert_eq!(parse_date("2026-13-01"), None);
        assert_eq!(parse_date("not a date"), None);
        assert!(parse_date("2024-02-29").is_some());
    }

    #[test]
    fn dates_are_written_in_the_language() {
        let time = parse_date("2026-11-05").unwrap();

        assert_eq!(format_date(time, DateFormat::Day, Language::En), "Nov 5");
        assert_eq!(format_date(time, DateFormat::Month, Language::En), "Nov 26");
        assert_eq!(
            format_date(time, DateFormat::Full, Language::En),
            "Nov 5, 2026"
        );
        assert_eq!(
            format_date(time, DateFormat::Day, Language::PtBr),
            "5 de nov."
        );
        assert_eq!(
            format_date(time, DateFormat::Full, Language::PtBr),
            "5 de nov. de 2026"
        );
    }

    #[test]
    fn date_ticks_use_the_finest_step_that_fits() {
        let low = parse_date("2026-11-01").unwrap();
        let high = parse_date("2026-11-30").unwrap();
        let weekly = date_ticks(low, high, 7, Language::En);

        assert_eq!(weekly.len(), 5);
        assert_eq!(weekly[1].label, "Nov 8");

        let monthly = date_ticks(low, parse_date("2027-03-01").unwrap(), 6, Language::En);

        assert_eq!(monthly[0].label, "Nov 26");
        assert_eq!(monthly.len(), 5);
        assert!(date_ticks(f64::NAN, high, 5, Language::En).is_empty());
    }

    #[test]
    fn month_ticks_clamp_the_day_to_the_month() {
        let start = parse_date("2026-01-31").unwrap();

        assert_eq!(
            plan_time(start, Unit::Months, 1, 1),
            parse_date("2026-02-28").unwrap()
        );
    }

    #[test]
    fn series_repeat_their_styles() {
        assert_eq!(series_style(0).dash, None);
        assert_eq!(series_style(1).dash, Some([5.0, 3.0]));
        assert_eq!(series_style(3), series_style(0));
    }
}
