use std::rc::Rc;

/// Tells whether a typed character fits a slot of a mask.
pub type MaskToken = fn(char) -> bool;

/// A fixed pattern or a function that picks the pattern from the raw value.
/// In a pattern, `0` is a digit, `A` a letter, `*` a letter or digit, and any other
/// character is a fixed separator.
#[derive(Clone)]
pub enum Mask {
    Pattern(String),
    Dynamic(Rc<dyn Fn(&str) -> String>),
}

impl Mask {
    /// Picks the pattern from the raw value, such as a phone that gains a digit after ten.
    pub fn dynamic(pick: impl Fn(&str) -> String + 'static) -> Self {
        Self::Dynamic(Rc::new(pick))
    }
}

impl From<&str> for Mask {
    fn from(pattern: &str) -> Self {
        Self::Pattern(pattern.to_string())
    }
}

impl From<String> for Mask {
    fn from(pattern: String) -> Self {
        Self::Pattern(pattern)
    }
}

/// Extra slot characters, on top of `0`, `A` and `*`.
#[derive(Clone, Default)]
pub struct Tokens(Vec<(char, MaskToken)>);

impl Tokens {
    pub fn new() -> Self {
        Self::default()
    }

    /// Adds a slot character, such as `'H'` for a hex digit.
    pub fn with(mut self, symbol: char, accepts: MaskToken) -> Self {
        self.0.push((symbol, accepts));
        self
    }

    fn find(&self, symbol: char) -> Option<MaskToken> {
        let own = self.0.iter().find(|(key, _)| *key == symbol);

        own.map(|(_, accepts)| *accepts).or_else(|| match symbol {
            '*' => Some(|char: char| char.is_ascii_alphanumeric()),
            '0' => Some(|char: char| char.is_ascii_digit()),
            'A' => Some(|char: char| char.is_ascii_alphabetic()),
            _ => None,
        })
    }
}

const CPF_MASK: &str = "000.000.000-00";
const CNPJ_MASK: &str = "**.***.***/****-00";
const CEP_MASK: &str = "00000-000";
const CNPJ_WEIGHTS_1: [u32; 12] = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const CNPJ_WEIGHTS_2: [u32; 13] = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

pub(crate) fn is_slot(symbol: char, tokens: &Tokens) -> bool {
    tokens.find(symbol).is_some()
}

pub(crate) fn resolve(mask: &Mask, text: &str) -> String {
    match mask {
        Mask::Pattern(pattern) => pattern.clone(),
        Mask::Dynamic(pick) => pick(text),
    }
}

/// Returns the slot characters of a pattern, in order.
pub(crate) fn slots(pattern: &str, tokens: &Tokens) -> Vec<char> {
    pattern
        .chars()
        .filter(|symbol| is_slot(*symbol, tokens))
        .collect()
}

/// Greedy: each typed character fills the next slot if it fits, otherwise it is dropped
/// (separators, typos).
fn clean_with(pattern: &str, text: &str, upper: bool, tokens: &Tokens) -> String {
    let slots = slots(pattern, tokens);
    let mut raw = String::new();
    let mut count = 0;

    for char in text.chars() {
        let accepted = count < slots.len()
            && tokens
                .find(slots[count])
                .is_some_and(|accepts| accepts(char));

        if accepted {
            count += 1;

            if upper {
                raw.extend(char.to_uppercase());
            } else {
                raw.push(char);
            }
        }
    }

    raw
}

/// Returns the characters of `text` that fit the mask, without separators.
pub fn clean(mask: &Mask, text: &str, upper: bool, tokens: &Tokens) -> String {
    let letters: String = text.chars().filter(char::is_ascii_alphanumeric).collect();
    let resolved = resolve(mask, &letters);
    let raw = clean_with(&resolved, text, upper, tokens);
    let next = resolve(mask, &raw);

    if next == resolved {
        return raw;
    }

    clean_with(&next, text, upper, tokens)
}

/// Writes a separator only when a character follows it, so "123" stays "123" and not "123.".
pub fn format(mask: &Mask, text: &str, upper: bool, tokens: &Tokens) -> String {
    let raw: Vec<char> = clean(mask, text, upper, tokens).chars().collect();
    let resolved = resolve(mask, &raw.iter().collect::<String>());
    let mut formatted = String::new();
    let mut used = 0;

    for symbol in resolved.chars() {
        if used >= raw.len() {
            break;
        }

        if is_slot(symbol, tokens) {
            formatted.push(raw[used]);
            used += 1;
        } else {
            formatted.push(symbol);
        }
    }

    formatted
}

pub fn digits(value: &str) -> String {
    value.chars().filter(char::is_ascii_digit).collect()
}

fn is_repeated(chars: &[char]) -> bool {
    chars.len() > 1 && chars.iter().all(|char| *char == chars[0])
}

/// Checks both verification digits. Separators are ignored.
pub fn is_cpf(value: &str) -> bool {
    let chars: Vec<char> = digits(value).chars().collect();

    if chars.len() != 11 || is_repeated(&chars) {
        return false;
    }

    let digit = |index: usize| chars[index].to_digit(10).unwrap_or(0);

    (9..11).all(|length| {
        let sum: u32 = (0..length)
            .map(|i| digit(i) * (length as u32 + 1 - i as u32))
            .sum();

        sum * 10 % 11 % 10 == digit(length)
    })
}

pub fn format_cpf(value: &str) -> String {
    format(&CPF_MASK.into(), value, false, &Tokens::new())
}

fn cnpj_check_digit(chars: &[char], weights: &[u32]) -> u32 {
    let sum: u32 = weights
        .iter()
        .enumerate()
        .map(|(i, weight)| (chars[i] as u32 - 48) * weight)
        .sum();
    let remainder = sum % 11;

    if remainder < 2 { 0 } else { 11 - remainder }
}

/// Checks both verification digits of the numeric CNPJ and of the alphanumeric one,
/// where a letter counts as its ASCII code minus 48. Separators are ignored.
pub fn is_cnpj(value: &str) -> bool {
    let chars: Vec<char> = value
        .to_uppercase()
        .chars()
        .filter(char::is_ascii_alphanumeric)
        .collect();
    let has_shape = chars.len() == 14 && chars[12..].iter().all(char::is_ascii_digit);

    if !has_shape || is_repeated(&chars) {
        return false;
    }

    let check = |index: usize, weights: &[u32]| {
        chars[index].to_digit(10) == Some(cnpj_check_digit(&chars, weights))
    };

    check(12, &CNPJ_WEIGHTS_1) && check(13, &CNPJ_WEIGHTS_2)
}

pub fn format_cnpj(value: &str) -> String {
    format(&CNPJ_MASK.into(), value, true, &Tokens::new())
}

pub fn format_cep(value: &str) -> String {
    format(&CEP_MASK.into(), value, false, &Tokens::new())
}

/// Ten digits for a landline, eleven for a mobile.
pub fn phone_mask(raw: &str) -> String {
    if raw.chars().count() > 10 {
        "(00) 00000-0000".to_string()
    } else {
        "(00) 0000-0000".to_string()
    }
}

/// Drops the country code from "+55 11 ..." and from pasted "5511..." numbers.
pub fn phone_strip(text: &str, pasted: bool) -> String {
    let digits = digits(text);
    let after_plus = text.trim_start().strip_prefix('+').map(str::trim_start);
    let has_plus = after_plus.is_some_and(|rest| rest.starts_with("55"));
    let is_pasted = pasted && digits.len() > 11 && digits.starts_with("55");

    if has_plus || is_pasted {
        digits[2..].to_string()
    } else {
        text.to_string()
    }
}

pub fn format_phone(value: &str) -> String {
    let stripped = phone_strip(value, true);

    format(&Mask::dynamic(phone_mask), &stripped, false, &Tokens::new())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn pattern(text: &str) -> Mask {
        text.into()
    }

    #[test]
    fn cpf_checks_both_digits() {
        assert!(is_cpf("529.982.247-25"));
        assert!(is_cpf("12345678909"));
        assert!(!is_cpf("12345678900"));
        assert!(!is_cpf("52998224724"));
        assert!(!is_cpf("52998224715"));
    }

    #[test]
    fn cpf_rejects_wrong_lengths_and_repeated_digits() {
        assert!(!is_cpf(""));
        assert!(!is_cpf("1234567890"));
        assert!(!is_cpf("123456789090"));
        assert!(!is_cpf("111.111.111-11"));
        assert!(!is_cpf("00000000000"));
    }

    #[test]
    fn cpf_takes_zero_when_the_remainder_is_ten() {
        assert!(is_cpf("11144477735"));
        assert!(is_cpf("10000000108"));
        assert!(!is_cpf("10000000118"));
    }

    #[test]
    fn cnpj_checks_the_numeric_form() {
        assert!(is_cnpj("11.222.333/0001-81"));
        assert!(is_cnpj("11222333000181"));
        assert!(is_cnpj("00000000000191"));
        assert!(!is_cnpj("11222333000182"));
        assert!(!is_cnpj("11222333000191"));
    }

    #[test]
    fn cnpj_checks_the_alphanumeric_form() {
        assert!(is_cnpj("12.ABC.345/01DE-35"));
        assert!(is_cnpj("12abc34501de35"));
        assert!(!is_cnpj("12.ABC.345/01DE-34"));
        assert!(!is_cnpj("12.ABC.345/01DE-3A"));
    }

    #[test]
    fn cnpj_rejects_wrong_shape_and_repeated_characters() {
        assert!(!is_cnpj(""));
        assert!(!is_cnpj("1122233300018"));
        assert!(!is_cnpj("112223330001811"));
        assert!(!is_cnpj("11111111111111"));
        assert!(!is_cnpj("AAAAAAAAAAAAAA"));
    }

    #[test]
    fn clean_drops_what_does_not_fit_a_slot() {
        let cpf = pattern(CPF_MASK);
        let tokens = Tokens::new();

        assert_eq!(clean(&cpf, "123.456.789-00", false, &tokens), "12345678900");
        assert_eq!(clean(&cpf, "ab12c3", false, &tokens), "123");
        assert_eq!(
            clean(&cpf, "123456789001234", false, &tokens),
            "12345678900"
        );
        assert_eq!(clean(&cpf, "", false, &tokens), "");
    }

    #[test]
    fn clean_follows_the_slot_kind_of_each_position() {
        let plate = pattern("AAA-0A00");
        let tokens = Tokens::new();

        assert_eq!(clean(&plate, "bra2e19", true, &tokens), "BRA2E19");
        assert_eq!(clean(&plate, "br2a", false, &tokens), "bra");
    }

    #[test]
    fn format_writes_a_separator_only_before_the_next_character() {
        let cpf = pattern(CPF_MASK);
        let tokens = Tokens::new();

        assert_eq!(format(&cpf, "123", false, &tokens), "123");
        assert_eq!(format(&cpf, "1234", false, &tokens), "123.4");
        assert_eq!(
            format(&cpf, "12345678900", false, &tokens),
            "123.456.789-00"
        );
        assert_eq!(format(&cpf, "", false, &tokens), "");
    }

    #[test]
    fn custom_tokens_define_new_slots() {
        let mac = pattern("HH:HH:HH");
        let tokens = Tokens::new().with('H', |char| char.is_ascii_hexdigit());

        assert_eq!(format(&mac, "a1b2zz", true, &tokens), "A1:B2");
        assert_eq!(clean(&mac, "a1b2c3d4", false, &tokens), "a1b2c3");
    }

    #[test]
    fn cpf_cnpj_and_cep_formatters() {
        assert_eq!(format_cpf("52998224725"), "529.982.247-25");
        assert_eq!(format_cnpj("11222333000181"), "11.222.333/0001-81");
        assert_eq!(format_cnpj("12abc34501de35"), "12.ABC.345/01DE-35");
        assert_eq!(format_cep("01310100"), "01310-100");
        assert_eq!(format_cep("0131"), "0131");
    }

    #[test]
    fn phone_mask_grows_after_ten_digits() {
        assert_eq!(format_phone("1134567890"), "(11) 3456-7890");
        assert_eq!(format_phone("11912345678"), "(11) 91234-5678");
        assert_eq!(format_phone("119"), "(11) 9");
    }

    #[test]
    fn phone_strip_drops_the_country_code() {
        assert_eq!(phone_strip("+55 11 91234-5678", false), "11912345678");
        assert_eq!(phone_strip("+ 55 (11) 1234-5678", false), "1112345678");
        assert_eq!(phone_strip("5511912345678", true), "11912345678");
        assert_eq!(phone_strip("5511912345678", false), "5511912345678");
        assert_eq!(phone_strip("5511999", true), "5511999");
        assert_eq!(format_phone("+5511912345678"), "(11) 91234-5678");
    }
}
