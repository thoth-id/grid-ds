/// The characters a locale uses inside a number.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Separators {
    pub decimal: char,
    pub group: char,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Parsed {
    Empty,
    /// Text that is not a number, such as "-" or "1.2.3".
    Invalid,
    Value(f64),
}

/// How many decimal places the shortest text of `value` has: 0.25 has 2.
pub fn decimals(value: f64) -> usize {
    let text = value.to_string();

    text.split_once('.').map_or(0, |(_, fraction)| fraction.len())
}

fn is_grouped_integer(text: &str) -> bool {
    let digits = text.strip_prefix(['+', '-']).unwrap_or(text);
    let mut groups = digits.split('.');
    let head_ok = groups
        .next()
        .is_some_and(|head| {
            (1..=3).contains(&head.len()) && head.chars().all(|c| c.is_ascii_digit())
        });
    let rest: Vec<&str> = groups.collect();

    head_ok
        && !rest.is_empty()
        && rest
            .iter()
            .all(|group| group.len() == 3 && group.chars().all(|c| c.is_ascii_digit()))
}

fn is_plain_number(text: &str) -> bool {
    let body = text.strip_prefix(['+', '-']).unwrap_or(text);
    let dots = body.matches('.').count();

    dots <= 1
        && body.chars().any(|c| c.is_ascii_digit())
        && body.chars().all(|c| c.is_ascii_digit() || c == '.')
}

/// Reads text typed by a person in the number format of a locale.
pub fn parse(text: &str, separators: Separators) -> Parsed {
    let mut normalized: String = text
        .chars()
        .filter(|c| !c.is_whitespace() && *c != '\u{a0}' && *c != '\u{202f}')
        .collect();

    if normalized.is_empty() {
        return Parsed::Empty;
    }

    if normalized.contains(separators.decimal) {
        normalized = normalized
            .replace(separators.group, "")
            .replacen(separators.decimal, ".", 1);
    } else if separators.group == '.' {
        if is_grouped_integer(&normalized) {
            normalized = normalized.replace('.', "");
        }
    } else {
        normalized = normalized.replace(separators.group, "");
    }

    if !is_plain_number(&normalized) {
        return Parsed::Invalid;
    }

    normalized.parse().map_or(Parsed::Invalid, Parsed::Value)
}

/// Writes `value` with grouped thousands and between `min_fraction` and `max_fraction` decimals.
pub fn format(
    value: f64,
    separators: Separators,
    min_fraction: usize,
    max_fraction: usize,
) -> String {
    let fixed = format!("{:.*}", max_fraction, value.abs());
    let (integer, fraction) = fixed.split_once('.').unwrap_or((&fixed, ""));
    let fraction = fraction.trim_end_matches('0');
    let fraction = format!("{fraction:0<min_fraction$}");
    let mut text = String::new();

    if value < 0.0 && fixed.chars().any(|c| c.is_ascii_digit() && c != '0') {
        text.push('-');
    }

    for (index, digit) in integer.chars().enumerate() {
        if index > 0 && (integer.len() - index) % 3 == 0 {
            text.push(separators.group);
        }

        text.push(digit);
    }

    if !fraction.is_empty() {
        text.push(separators.decimal);
        text.push_str(&fraction);
    }

    text
}

#[cfg(test)]
mod tests {
    use super::*;

    const EN: Separators = Separators {
        decimal: '.',
        group: ',',
    };
    const PT: Separators = Separators {
        decimal: ',',
        group: '.',
    };

    #[test]
    fn decimals_count_the_fraction_digits() {
        assert_eq!(decimals(1.0), 0);
        assert_eq!(decimals(0.5), 1);
        assert_eq!(decimals(0.25), 2);
        assert_eq!(decimals(0.000001), 6);
    }

    #[test]
    fn parse_reads_both_locales() {
        assert_eq!(parse("1,234.5", EN), Parsed::Value(1234.5));
        assert_eq!(parse("1.234,5", PT), Parsed::Value(1234.5));
        assert_eq!(parse("1.234", PT), Parsed::Value(1234.0));
        assert_eq!(parse("1,5", PT), Parsed::Value(1.5));
        assert_eq!(parse("-12", EN), Parsed::Value(-12.0));
        assert_eq!(parse(" 1 000 ", EN), Parsed::Value(1000.0));
        assert_eq!(parse(".5", EN), Parsed::Value(0.5));
        assert_eq!(parse("5.", EN), Parsed::Value(5.0));
    }

    #[test]
    fn parse_tells_empty_from_invalid() {
        assert_eq!(parse("", EN), Parsed::Empty);
        assert_eq!(parse("  ", EN), Parsed::Empty);
        assert_eq!(parse("-", EN), Parsed::Invalid);
        assert_eq!(parse(".", EN), Parsed::Invalid);
        assert_eq!(parse("abc", EN), Parsed::Invalid);
        assert_eq!(parse("1.2.3", EN), Parsed::Invalid);
        assert_eq!(parse("1.2.3", PT), Parsed::Invalid);
    }

    #[test]
    fn format_groups_and_trims_decimals() {
        assert_eq!(format(1234.5, EN, 0, 10), "1,234.5");
        assert_eq!(format(1234.5, PT, 2, 2), "1.234,50");
        assert_eq!(format(3.0, EN, 0, 10), "3");
        assert_eq!(format(0.1 + 0.2, EN, 0, 10), "0.3");
        assert_eq!(format(-1234567.0, EN, 0, 10), "-1,234,567");
        assert_eq!(format(999.0, EN, 0, 10), "999");
        assert_eq!(format(1000.0, EN, 0, 10), "1,000");
    }

    #[test]
    fn format_round_trips_through_parse() {
        for value in [0.0, 1.5, -42.25, 1234567.891] {
            let text = format(value, PT, 0, 10);

            assert_eq!(parse(&text, PT), Parsed::Value(value));
        }
    }
}
