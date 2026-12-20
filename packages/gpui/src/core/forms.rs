//! The rules of a form field and the values they check, as in the forms store of the React package.

use super::masks::MaskMessage;
use gpui::SharedString;
use std::fmt;
use std::rc::Rc;

/// What a field holds. Text controls give [`Text`](Self::Text) or [`Number`](Self::Number); a
/// control the app owns, such as a checkbox or a select, gives the one that fits it.
#[derive(Clone, Debug, PartialEq)]
pub enum FieldValue {
    Text(SharedString),
    /// `None` while the field is empty.
    Number(Option<f64>),
    Bool(bool),
    /// A multiple choice or a list of files.
    Items(Vec<SharedString>),
}

impl FieldValue {
    /// Blank text, no number, `false` and an empty list are empty, so `required` fails on them.
    pub fn is_empty(&self) -> bool {
        match self {
            Self::Text(text) => text.trim().is_empty(),
            Self::Number(number) => number.is_none(),
            Self::Bool(checked) => !checked,
            Self::Items(items) => items.is_empty(),
        }
    }

    /// Returns the value as text, as a person would read it.
    pub fn to_text(&self) -> SharedString {
        match self {
            Self::Text(text) => text.clone(),
            Self::Number(Some(number)) => number.to_string().into(),
            Self::Number(None) => SharedString::default(),
            Self::Bool(checked) => checked.to_string().into(),
            Self::Items(items) => items
                .iter()
                .map(SharedString::as_ref)
                .collect::<Vec<_>>()
                .join(",")
                .into(),
        }
    }

    fn length(&self) -> usize {
        match self {
            Self::Items(items) => items.len(),
            other => other.to_text().chars().count(),
        }
    }
}

impl From<&str> for FieldValue {
    fn from(text: &str) -> Self {
        Self::Text(text.to_owned().into())
    }
}

impl From<String> for FieldValue {
    fn from(text: String) -> Self {
        Self::Text(text.into())
    }
}

impl From<SharedString> for FieldValue {
    fn from(text: SharedString) -> Self {
        Self::Text(text)
    }
}

impl From<f64> for FieldValue {
    fn from(number: f64) -> Self {
        Self::Number(Some(number))
    }
}

impl From<Option<f64>> for FieldValue {
    fn from(number: Option<f64>) -> Self {
        Self::Number(number)
    }
}

impl From<bool> for FieldValue {
    fn from(checked: bool) -> Self {
        Self::Bool(checked)
    }
}

impl From<Vec<SharedString>> for FieldValue {
    fn from(items: Vec<SharedString>) -> Self {
        Self::Items(items)
    }
}

/// The limit of a `min` or `max` rule. Numbers compare as numbers; text, such as an ISO date,
/// compares as text.
#[derive(Clone, Debug, PartialEq)]
pub enum Bound {
    Number(f64),
    Text(SharedString),
}

impl From<f64> for Bound {
    fn from(number: f64) -> Self {
        Self::Number(number)
    }
}

impl From<i32> for Bound {
    fn from(number: i32) -> Self {
        Self::Number(f64::from(number))
    }
}

impl From<&str> for Bound {
    fn from(text: &str) -> Self {
        Self::Text(text.to_owned().into())
    }
}

impl fmt::Display for Bound {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Number(number) => write!(f, "{number}"),
            Self::Text(text) => write!(f, "{text}"),
        }
    }
}

impl Bound {
    /// Whether `value` is under (`-1`), at (`0`) or over (`1`) the limit. A value that is not a
    /// number never fails a numeric limit.
    fn compare(&self, value: &FieldValue) -> i8 {
        let order = match self {
            Self::Number(bound) => {
                let number = match value {
                    FieldValue::Number(number) => *number,
                    other => other.to_text().trim().parse().ok(),
                };

                match number.and_then(|number| number.partial_cmp(bound)) {
                    Some(order) => order,
                    None => return 0,
                }
            }
            Self::Text(bound) => value.to_text().as_ref().cmp(bound.as_ref()),
        };

        order as i8
    }
}

/// The rules a field can fail.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Rule {
    Required,
    MinLength,
    MaxLength,
    Min,
    Max,
    Pattern,
    Email,
    Mask,
}

/// Which rule a value failed, with what the message needs.
#[derive(Clone, Debug, PartialEq)]
pub enum Failure {
    Required,
    MinLength(usize),
    MaxLength(usize),
    Min(Bound),
    Max(Bound),
    Pattern,
    Email,
    Mask(MaskMessage),
}

impl Failure {
    pub fn rule(&self) -> Rule {
        match self {
            Self::Required => Rule::Required,
            Self::MinLength(_) => Rule::MinLength,
            Self::MaxLength(_) => Rule::MaxLength,
            Self::Min(_) => Rule::Min,
            Self::Max(_) => Rule::Max,
            Self::Pattern => Rule::Pattern,
            Self::Email => Rule::Email,
            Self::Mask(_) => Rule::Mask,
        }
    }
}

type Pattern = Rc<dyn Fn(&str) -> bool>;
type MaskCheck = Rc<dyn Fn(&str) -> Result<(), MaskMessage>>;

/// The rules of one field.
#[derive(Clone, Default)]
pub struct Rules {
    pub required: bool,
    pub min_length: Option<usize>,
    pub max_length: Option<usize>,
    pub min: Option<Bound>,
    pub max: Option<Bound>,
    pub pattern: Option<Pattern>,
    pub email: bool,
    pub mask: Option<MaskCheck>,
    /// Texts that replace the built-in message of a rule.
    pub messages: Vec<(Rule, SharedString)>,
}

impl Rules {
    pub fn message(&self, rule: Rule) -> Option<&SharedString> {
        self.messages
            .iter()
            .find(|(candidate, _)| *candidate == rule)
            .map(|(_, message)| message)
    }

    /// The first rule `value` fails, in the order of the React forms store: an empty value fails
    /// only `required`, and passes the others.
    pub fn check(&self, value: &FieldValue) -> Option<Failure> {
        if value.is_empty() {
            return self.required.then_some(Failure::Required);
        }

        let length = value.length();

        if let Some(min) = self.min_length.filter(|min| length < *min) {
            return Some(Failure::MinLength(min));
        }

        if let Some(max) = self.max_length.filter(|max| length > *max) {
            return Some(Failure::MaxLength(max));
        }

        if let Some(min) = self.min.as_ref().filter(|min| min.compare(value) < 0) {
            return Some(Failure::Min(min.clone()));
        }

        if let Some(max) = self.max.as_ref().filter(|max| max.compare(value) > 0) {
            return Some(Failure::Max(max.clone()));
        }

        let text = value.to_text();

        if self.pattern.as_ref().is_some_and(|pattern| !pattern(&text)) {
            return Some(Failure::Pattern);
        }

        if self.email && !is_email(text.trim()) {
            return Some(Failure::Email);
        }

        let mask = self.mask.as_ref()?;

        mask(&text).err().map(Failure::Mask)
    }
}

/// `name@domain.tld`: no spaces, one `@`, and a dot with a character on each side in the domain.
pub fn is_email(address: &str) -> bool {
    let Some((name, domain)) = address.split_once('@') else {
        return false;
    };
    let is_plain = |part: &str| {
        !part.is_empty() && !part.contains(['@']) && !part.chars().any(char::is_whitespace)
    };
    let has_inner_dot = domain
        .char_indices()
        .any(|(index, char)| char == '.' && index > 0 && index + 1 < domain.len());

    is_plain(name) && is_plain(domain) && has_inner_dot
}

#[cfg(test)]
mod tests {
    use super::*;

    fn text(value: &str) -> FieldValue {
        value.into()
    }

    #[test]
    fn an_empty_value_fails_only_required() {
        let rules = Rules {
            required: true,
            min_length: Some(3),
            email: true,
            ..Rules::default()
        };

        assert_eq!(rules.check(&text("  ")), Some(Failure::Required));
        assert_eq!(
            rules.check(&FieldValue::Bool(false)),
            Some(Failure::Required)
        );
        assert_eq!(
            rules.check(&FieldValue::Items(Vec::new())),
            Some(Failure::Required)
        );
        assert_eq!(
            rules.check(&FieldValue::Number(None)),
            Some(Failure::Required)
        );
        assert_eq!(
            Rules {
                min_length: Some(3),
                ..Rules::default()
            }
            .check(&text("")),
            None
        );
    }

    #[test]
    fn lengths_count_characters_and_list_items() {
        let rules = Rules {
            min_length: Some(3),
            max_length: Some(5),
            ..Rules::default()
        };

        assert_eq!(rules.check(&text("ab")), Some(Failure::MinLength(3)));
        assert_eq!(rules.check(&text("ação")), None);
        assert_eq!(rules.check(&text("abcdef")), Some(Failure::MaxLength(5)));
        assert_eq!(
            rules.check(&FieldValue::Items(vec!["a".into(), "b".into()])),
            Some(Failure::MinLength(3))
        );
    }

    #[test]
    fn numbers_compare_as_numbers_and_text_as_text() {
        let numeric = Rules {
            min: Some(1.0.into()),
            max: Some(99.into()),
            ..Rules::default()
        };

        assert_eq!(
            numeric.check(&FieldValue::Number(Some(0.0))),
            Some(Failure::Min(Bound::Number(1.0)))
        );
        assert_eq!(
            numeric.check(&FieldValue::Number(Some(100.0))),
            Some(Failure::Max(Bound::Number(99.0)))
        );
        assert_eq!(numeric.check(&FieldValue::Number(Some(10.0))), None);
        assert_eq!(numeric.check(&text("abc")), None);
        assert_eq!(
            numeric.check(&text("150")),
            Some(Failure::Max(Bound::Number(99.0)))
        );

        let dates = Rules {
            min: Some("2024-01-01".into()),
            max: Some("2024-12-31".into()),
            ..Rules::default()
        };

        assert_eq!(
            dates.check(&text("2023-12-31")),
            Some(Failure::Min(Bound::Text("2024-01-01".into())))
        );
        assert_eq!(
            dates.check(&text("2025-01-01")),
            Some(Failure::Max(Bound::Text("2024-12-31".into())))
        );
        assert_eq!(dates.check(&text("2024-06-15")), None);
        assert_eq!(Bound::from(2.5).to_string(), "2.5");
        assert_eq!(Bound::from(3).to_string(), "3");
    }

    #[test]
    fn pattern_email_and_mask_run_last() {
        let rules = Rules {
            pattern: Some(Rc::new(|value| value.starts_with('a'))),
            email: true,
            ..Rules::default()
        };

        assert_eq!(rules.check(&text("b@acme.com")), Some(Failure::Pattern));
        assert_eq!(rules.check(&text("a@acme")), Some(Failure::Email));
        assert_eq!(rules.check(&text("a@acme.com ")), None);

        let mask = Rules {
            mask: Some(Rc::new(|raw| {
                if raw.len() == 3 {
                    Ok(())
                } else {
                    Err(MaskMessage::Custom("Three".into()))
                }
            })),
            ..Rules::default()
        };

        assert_eq!(
            mask.check(&text("12")),
            Some(Failure::Mask(MaskMessage::Custom("Three".into())))
        );
        assert_eq!(mask.check(&text("123")), None);
        assert_eq!(mask.check(&text("")), None);
    }

    #[test]
    fn a_message_replaces_the_built_in_one() {
        let rules = Rules {
            messages: vec![(Rule::Required, "Accept the terms".into())],
            ..Rules::default()
        };

        assert_eq!(
            rules.message(Rule::Required).map(|m| m.as_ref()),
            Some("Accept the terms")
        );
        assert_eq!(rules.message(Rule::Email), None);
        assert_eq!(Failure::Pattern.rule(), Rule::Pattern);
    }

    #[test]
    fn emails_need_a_name_an_at_and_a_dotted_domain() {
        assert!(is_email("ana@acme.com.br"));
        assert!(is_email("a@b.c"));
        assert!(!is_email("ana@acme"));
        assert!(!is_email("ana@.com"));
        assert!(!is_email("ana@acme."));
        assert!(!is_email("@acme.com"));
        assert!(!is_email("ana@@acme.com"));
        assert!(!is_email("ana silva@acme.com"));
        assert!(!is_email(""));
    }

    #[test]
    fn values_read_as_text() {
        assert_eq!(FieldValue::Number(Some(3.0)).to_text(), "3");
        assert_eq!(FieldValue::Number(Some(1.5)).to_text(), "1.5");
        assert_eq!(FieldValue::Number(None).to_text(), "");
        assert_eq!(
            FieldValue::Items(vec!["a".into(), "b".into()]).to_text(),
            "a,b"
        );
    }
}
