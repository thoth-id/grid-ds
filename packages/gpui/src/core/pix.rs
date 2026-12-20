//! The Pix static BR Code ("copia e cola"): BCB EMV payload with its CRC16.

use std::fmt;

#[derive(Clone, Debug, Eq, PartialEq)]
pub enum PixError {
    /// A required field is empty, or has no printable ASCII once its accents are removed.
    Missing(&'static str),
    KeyNotAscii,
    /// A text field longer than the Pix spec allows.
    TooLong {
        field: &'static str,
        length: usize,
        max: usize,
    },
    /// The key and the description do not fit in the 99 characters of the merchant account field.
    AccountTooLong,
    InvalidAmount,
    AmountTooLarge,
    InvalidTxid,
}

impl fmt::Display for PixError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "pixPayload: ")?;

        match self {
            Self::Missing(field) => write!(f, "\"{field}\" is required"),
            Self::KeyNotAscii => write!(f, "\"key\" must be plain ASCII without spaces"),
            Self::TooLong { field, length, max } => write!(
                f,
                "\"{field}\" has {length} characters, the maximum is {max}"
            ),
            Self::AccountTooLong => write!(
                f,
                "\"key\" and \"description\" are too long together (the merchant account field holds 99 characters)"
            ),
            Self::InvalidAmount => write!(f, "\"amount\" must be a number greater than zero"),
            Self::AmountTooLarge => write!(f, "\"amount\" is too large"),
            Self::InvalidTxid => write!(f, "\"txid\" must be 1 to 25 letters or digits"),
        }
    }
}

impl std::error::Error for PixError {}

/// The fields of a Pix code.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct PixPayload {
    /// Leave it out for a code where the payer types the amount.
    pub amount: Option<f64>,
    /// Receiver city, up to 15 characters after removing accents.
    pub city: String,
    pub description: Option<String>,
    /// The Pix key: CPF, CNPJ, phone (+55...), email or random key.
    pub key: String,
    /// Receiver name, up to 25 characters after removing accents.
    pub name: String,
    /// 1 to 25 letters or digits. Defaults to `***`.
    pub txid: Option<String>,
}

impl PixPayload {
    pub fn new(key: impl Into<String>, name: impl Into<String>, city: impl Into<String>) -> Self {
        Self {
            key: key.into(),
            name: name.into(),
            city: city.into(),
            ..Self::default()
        }
    }

    pub fn amount(mut self, amount: f64) -> Self {
        self.amount = Some(amount);
        self
    }

    pub fn description(mut self, description: impl Into<String>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn txid(mut self, txid: impl Into<String>) -> Self {
        self.txid = Some(txid.into());
        self
    }

    /// Returns the code, with its CRC.
    pub fn build(&self) -> Result<String, PixError> {
        let key = self.key.trim();

        if key.is_empty() {
            return Err(PixError::Missing("key"));
        }

        if !key.chars().all(|c| ('\u{21}'..='\u{7e}').contains(&c)) {
            return Err(PixError::KeyNotAscii);
        }

        let description = match self.description.as_deref() {
            Some(text) if !text.is_empty() => Some(ascii(text, "description", 72, false)?),
            _ => None,
        };
        let mut account = tlv("00", "br.gov.bcb.pix") + &tlv("01", key);

        if let Some(description) = &description {
            account += &tlv("02", description);
        }

        if account.len() > 99 {
            return Err(PixError::AccountTooLong);
        }

        let amount = match self.amount {
            Some(amount) => {
                let value = round(amount);

                if !value.is_finite() || value <= 0.0 {
                    return Err(PixError::InvalidAmount);
                }

                let text = format!("{value:.2}");

                if text.len() > 13 {
                    return Err(PixError::AmountTooLarge);
                }

                Some(text)
            }
            None => None,
        };
        let txid = self
            .txid
            .as_deref()
            .filter(|txid| !txid.is_empty())
            .unwrap_or("***");
        let is_valid_txid =
            (1..=25).contains(&txid.len()) && txid.chars().all(|c| c.is_ascii_alphanumeric());

        if txid != "***" && !is_valid_txid {
            return Err(PixError::InvalidTxid);
        }

        let name = ascii(&self.name, "name", 25, true)?;
        let city = ascii(&self.city, "city", 15, true)?;
        let body = [
            tlv("00", "01"),
            tlv("26", &account),
            tlv("52", "0000"),
            tlv("53", "986"),
            amount.map_or_else(String::new, |amount| tlv("54", &amount)),
            tlv("58", "BR"),
            tlv("59", &name),
            tlv("60", &city),
            tlv("62", &tlv("05", txid)),
            "6304".to_owned(),
        ]
        .concat();
        let crc = crc16(&body);

        Ok(body + &crc)
    }
}

fn tlv(id: &str, value: &str) -> String {
    format!("{id}{:02}{value}", value.len())
}

/// Returns the CRC16-CCITT-FALSE of `text` as four upper case hex digits.
pub fn crc16(text: &str) -> String {
    let mut crc: u16 = 0xFFFF;

    for unit in text.bytes() {
        crc ^= u16::from(unit) << 8;

        for _ in 0..8 {
            crc = if crc & 0x8000 != 0 {
                (crc << 1) ^ 0x1021
            } else {
                crc << 1
            };
        }
    }

    format!("{crc:04X}")
}

/// Rounds to cents, with halves going up as `Math.round` does.
pub fn round(value: f64) -> f64 {
    (value * 100.0 + 0.5).floor() / 100.0
}

/// `R$ 1.280,00`, with a no-break space.
pub fn format_brl(value: f64) -> String {
    let rounded = round(value);
    let sign = if rounded < 0.0 || (rounded == 0.0 && value.is_sign_negative()) {
        "-"
    } else {
        ""
    };
    let text = format!("{:.2}", rounded.abs());
    let (whole, cents) = text.split_once('.').unwrap_or((&text, "00"));
    let mut grouped = String::new();

    for (index, digit) in whole.chars().enumerate() {
        if index > 0 && (whole.len() - index) % 3 == 0 {
            grouped.push('.');
        }

        grouped.push(digit);
    }

    format!("{sign}R$\u{a0}{grouped},{cents}")
}

/// `mm:ss`.
pub fn clock(seconds: u64) -> String {
    format!("{:02}:{:02}", seconds / 60, seconds % 60)
}

/// Returns the printable ASCII of `value`: accents dropped, other characters removed, spaces
/// collapsed. Upper case fields are cut at `max`; the others fail when longer.
fn ascii(value: &str, field: &'static str, max: usize, is_upper: bool) -> Result<String, PixError> {
    let mut text = String::new();

    for c in value.chars() {
        match fold(c) {
            Some(folded) => text.push_str(folded),
            None if (' '..='~').contains(&c) => text.push(c),
            None => {}
        }
    }

    let words: Vec<&str> = text.split(' ').filter(|word| !word.is_empty()).collect();
    let mut text = words.join(" ");

    if is_upper {
        text = text.to_ascii_uppercase();
    }

    if text.is_empty() {
        return Err(PixError::Missing(field));
    }

    if is_upper {
        text.truncate(max);

        return Ok(text.trim_end().to_owned());
    }

    if text.len() > max {
        return Err(PixError::TooLong {
            field,
            length: text.len(),
            max,
        });
    }

    Ok(text)
}

/// The ASCII letters of the characters that decompose into a letter and accents (NFD), grouped
/// by letter.
const FOLDED: &[(&str, &str)] = &[
    ("A", "ÀÁÂÃÄÅĀĂĄǍǞǠǺȀȂȦḀẠẢẤẦẨẪẬẮẰẲẴẶ\u{212B}"),
    ("C", "ÇĆĈĊČḈ"),
    ("E", "ÈÉÊËĒĔĖĘĚȄȆȨḔḖḘḚḜẸẺẼẾỀỂỄỆ"),
    ("I", "ÌÍÎÏĨĪĬĮİǏȈȊḬḮỈỊ"),
    ("N", "ÑŃŅŇǸṄṆṈṊ"),
    ("O", "ÒÓÔÕÖŌŎŐƠǑǪǬȌȎȪȬȮȰṌṎṐṒỌỎỐỒỔỖỘỚỜỞỠỢ"),
    ("U", "ÙÚÛÜŨŪŬŮŰŲƯǓǕǗǙǛȔȖṲṴṶṸṺỤỦỨỪỬỮỰ"),
    ("Y", "ÝŶŸȲẎỲỴỶỸ"),
    ("a", "àáâãäåāăąǎǟǡǻȁȃȧḁạảấầẩẫậắằẳẵặ"),
    ("c", "çćĉċčḉ"),
    ("e", "èéêëēĕėęěȅȇȩḕḗḙḛḝẹẻẽếềểễệ"),
    ("i", "ìíîïĩīĭįǐȉȋḭḯỉị"),
    ("n", "ñńņňǹṅṇṉṋ"),
    ("o", "òóôõöōŏőơǒǫǭȍȏȫȭȯȱṍṏṑṓọỏốồổỗộớờởỡợ"),
    ("u", "ùúûüũūŭůűųưǔǖǘǚǜȕȗṳṵṷṹṻụủứừửữự"),
    ("y", "ýÿŷȳẏẙỳỵỷỹ"),
    ("D", "ĎḊḌḎḐḒ"),
    ("d", "ďḋḍḏḑḓ"),
    ("G", "ĜĞĠĢǦǴḠ"),
    ("g", "ĝğġģǧǵḡ"),
    ("H", "ĤȞḢḤḦḨḪ"),
    ("h", "ĥȟḣḥḧḩḫẖ"),
    ("J", "Ĵ"),
    ("j", "ĵǰ"),
    ("K", "ĶǨḰḲḴ\u{212A}"),
    ("k", "ķǩḱḳḵ"),
    ("L", "ĹĻĽḶḸḺḼ"),
    ("l", "ĺļľḷḹḻḽ"),
    ("R", "ŔŖŘȐȒṘṚṜṞ"),
    ("r", "ŕŗřȑȓṙṛṝṟ"),
    ("S", "ŚŜŞŠȘṠṢṤṦṨ"),
    ("s", "śŝşšșṡṣṥṧṩ"),
    ("T", "ŢŤȚṪṬṮṰ"),
    ("t", "ţťțṫṭṯṱẗ"),
    ("W", "ŴẀẂẄẆẈ"),
    ("w", "ŵẁẃẅẇẉẘ"),
    ("Z", "ŹŻŽẐẒẔ"),
    ("z", "źżžẑẓẕ"),
    (";", "\u{37E}"),
    ("B", "ḂḄḆ"),
    ("b", "ḃḅḇ"),
    ("F", "Ḟ"),
    ("f", "ḟ"),
    ("M", "ḾṀṂ"),
    ("m", "ḿṁṃ"),
    ("P", "ṔṖ"),
    ("p", "ṕṗ"),
    ("V", "ṼṾ"),
    ("v", "ṽṿ"),
    ("X", "ẊẌ"),
    ("x", "ẋẍ"),
    ("`", "\u{1FEF}"),
    ("=", "≠"),
    ("<", "≮"),
    (">", "≯"),
];

fn fold(c: char) -> Option<&'static str> {
    if c.is_ascii() {
        return None;
    }

    FOLDED
        .iter()
        .find(|(_, group)| group.contains(c))
        .map(|(letter, _)| *letter)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn matches_the_typescript_payloads() {
        let simple = PixPayload::new("pagamentos@acme.com.br", "Acme Comércio Ltda", "São Paulo")
            .amount(349.9)
            .txid("PED20481");
        let long = PixPayload::new(
            "3f0c1e52-7a4b-4d1e-9c1a-5b7e2a9d8c11",
            "Acme Comércio Ltda",
            "São Paulo",
        )
        .amount(1280.0)
        .txid("PED20481")
        .description("Pedido 20481, 3 itens");
        let accents = PixPayload::new(
            "12345678909",
            "ÁÉÍÓÚ àèìòù çÇ ãõ ñ  extra long name that goes past",
            "Belo Horizonte do Norte",
        );
        let tiny =
            PixPayload::new("+5511999998888", "José da Conceição", "Florianópolis").amount(0.005);

        assert_eq!(
            simple.build().unwrap(),
            "00020126440014br.gov.bcb.pix0122pagamentos@acme.com.br5204000053039865406349.905802BR5918ACME COMERCIO LTDA6009SAO PAULO62120508PED2048163045B39"
        );
        assert_eq!(
            long.build().unwrap(),
            "00020126830014br.gov.bcb.pix01363f0c1e52-7a4b-4d1e-9c1a-5b7e2a9d8c110221Pedido 20481, 3 itens52040000530398654071280.005802BR5918ACME COMERCIO LTDA6009SAO PAULO62120508PED204816304799C"
        );
        assert_eq!(
            accents.build().unwrap(),
            "00020126330014br.gov.bcb.pix0111123456789095204000053039865802BR5925AEIOU AEIOU CC AO N EXTRA6014BELO HORIZONTE62070503***6304CB91"
        );
        assert_eq!(
            tiny.build().unwrap(),
            "00020126360014br.gov.bcb.pix0114+551199999888852040000530398654040.015802BR5917JOSE DA CONCEICAO6013FLORIANOPOLIS62070503***63046A02"
        );
    }

    #[test]
    fn rounds_the_amount_once_to_cents() {
        let code = PixPayload::new("12345678000195", "  Padaria  do  Zé ", "Ribeirão Preto")
            .amount(1.005)
            .description("Café & pão ✓ 日本")
            .build()
            .unwrap();

        assert_eq!(
            code,
            "00020126500014br.gov.bcb.pix0114123456780001950210Cafe & pao52040000530398654041.005802BR5913PADARIA DO ZE6014RIBEIRAO PRETO62070503***63047AE6"
        );
    }

    #[test]
    fn reports_each_bad_field() {
        let base = || PixPayload::new("k", "a", "b");
        let message = |payload: PixPayload| payload.build().unwrap_err().to_string();

        assert_eq!(
            message(PixPayload::new("", "a", "b")),
            "pixPayload: \"key\" is required"
        );
        assert_eq!(
            message(PixPayload::new("a b", "a", "b")),
            "pixPayload: \"key\" must be plain ASCII without spaces"
        );
        assert_eq!(
            message(PixPayload::new("k", "", "b")),
            "pixPayload: \"name\" is required"
        );
        assert_eq!(
            message(base().amount(0.0)),
            "pixPayload: \"amount\" must be a number greater than zero"
        );
        assert_eq!(
            message(base().amount(f64::NAN)),
            "pixPayload: \"amount\" must be a number greater than zero"
        );
        assert_eq!(
            message(base().amount(1e12)),
            "pixPayload: \"amount\" is too large"
        );
        assert_eq!(
            message(base().txid("a-b")),
            "pixPayload: \"txid\" must be 1 to 25 letters or digits"
        );
        assert_eq!(
            message(base().description("a".repeat(73))),
            "pixPayload: \"description\" has 73 characters, the maximum is 72"
        );
        assert_eq!(
            message(PixPayload::new("k".repeat(90), "a", "b").description("d".repeat(20))),
            "pixPayload: \"key\" and \"description\" are too long together (the merchant account field holds 99 characters)"
        );
    }

    #[test]
    fn checks_crc_clock_and_money() {
        assert_eq!(crc16("123456789"), "29B1");
        assert_eq!(crc16(""), "FFFF");
        assert_eq!(clock(872), "14:32");
        assert_eq!(clock(5), "00:05");
        assert_eq!(format_brl(349.9), "R$\u{a0}349,90");
        assert_eq!(format_brl(1280.0), "R$\u{a0}1.280,00");
        assert_eq!(format_brl(99999999.99), "R$\u{a0}99.999.999,99");
        assert_eq!(format_brl(-280.0), "-R$\u{a0}280,00");
        assert_eq!(format_brl(-1280.5), "-R$\u{a0}1.280,50");
        assert_eq!(format_brl(-1234567.891), "-R$\u{a0}1.234.567,89");
        assert_eq!(format_brl(-0.004), "-R$\u{a0}0,00");
        assert_eq!(format_brl(-0.006), "-R$\u{a0}0,01");
    }
}
