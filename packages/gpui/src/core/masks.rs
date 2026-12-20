use super::brazil::{self, Mask, Tokens};
use crate::text::Text;
use gpui::SharedString;
use std::rc::Rc;

/// The message of a mask that rejects a value.
#[derive(Clone, Debug, PartialEq)]
pub enum MaskMessage {
    /// One of the built-in texts, in the language of the app.
    Text(Text),
    Custom(SharedString),
}

type Sanitize = Rc<dyn Fn(&str, bool) -> String>;
type Validate = Rc<dyn Fn(&str) -> Result<(), MaskMessage>>;

/// A mask with its placeholder, extra slot characters and validation.
/// Build one from a pattern (`"AAA-0A00"`) or with [`MaskDefinition::cpf`] and its siblings.
#[derive(Clone)]
pub struct MaskDefinition {
    pub(crate) mask: Mask,
    pub(crate) placeholder: Option<SharedString>,
    pub(crate) sanitize: Option<Sanitize>,
    pub(crate) tokens: Tokens,
    pub(crate) uppercase: bool,
    pub(crate) validate: Option<Validate>,
}

impl MaskDefinition {
    pub fn new(mask: impl Into<Mask>) -> Self {
        Self {
            mask: mask.into(),
            placeholder: None,
            sanitize: None,
            tokens: Tokens::new(),
            uppercase: false,
            validate: None,
        }
    }

    pub fn placeholder(mut self, placeholder: impl Into<SharedString>) -> Self {
        self.placeholder = Some(placeholder.into());
        self
    }

    /// Rewrites the typed or pasted text before it is masked. The flag says it was pasted.
    pub fn sanitize(mut self, sanitize: impl Fn(&str, bool) -> String + 'static) -> Self {
        self.sanitize = Some(Rc::new(sanitize));
        self
    }

    /// Extra slot characters, such as a hex digit for `H`.
    pub fn tokens(mut self, tokens: Tokens) -> Self {
        self.tokens = tokens;
        self
    }

    /// Upper-cases every letter typed.
    pub fn uppercase(mut self, uppercase: bool) -> Self {
        self.uppercase = uppercase;
        self
    }

    /// Checks the raw value. It runs on blur and when the field is full.
    pub fn validate(
        mut self,
        validate: impl Fn(&str) -> Result<(), MaskMessage> + 'static,
    ) -> Self {
        self.validate = Some(Rc::new(validate));
        self
    }

    /// Eleven digits with both check digits.
    pub fn cpf() -> Self {
        Self::new("000.000.000-00")
            .placeholder("000.000.000-00")
            .validate(|raw| {
                brazil::is_cpf(raw)
                    .then_some(())
                    .ok_or(MaskMessage::Text(Text::BrCpfInvalid))
            })
    }

    /// Fourteen characters, numeric or alphanumeric, with both check digits.
    pub fn cnpj() -> Self {
        Self::new("**.***.***/****-00")
            .placeholder("00.000.000/0000-00")
            .uppercase(true)
            .validate(|raw| {
                brazil::is_cnpj(raw)
                    .then_some(())
                    .ok_or(MaskMessage::Text(Text::BrCnpjInvalid))
            })
    }

    pub fn cep() -> Self {
        Self::new("00000-000")
            .placeholder("00000-000")
            .validate(|raw| {
                (raw.chars().count() == 8)
                    .then_some(())
                    .ok_or(MaskMessage::Text(Text::BrCepInvalid))
            })
    }

    /// Ten or eleven digits. The country code is dropped when typed or pasted.
    pub fn phone() -> Self {
        Self::new(Mask::dynamic(brazil::phone_mask))
            .placeholder("(00) 00000-0000")
            .sanitize(brazil::phone_strip)
            .validate(|raw| {
                matches!(brazil::digits(raw).len(), 10 | 11)
                    .then_some(())
                    .ok_or(MaskMessage::Text(Text::BrPhoneInvalid))
            })
    }
}

impl From<&str> for MaskDefinition {
    fn from(pattern: &str) -> Self {
        Self::new(pattern)
    }
}

impl From<Mask> for MaskDefinition {
    fn from(mask: Mask) -> Self {
        Self::new(mask)
    }
}

/// Caret index right after the n-th filled slot.
pub fn caret(mask: &Mask, raw: &str, count: usize, tokens: &Tokens) -> usize {
    if count == 0 {
        return 0;
    }

    let resolved = brazil::resolve(mask, raw);
    let mut filled = 0;

    for (index, symbol) in resolved.chars().enumerate() {
        if brazil::is_slot(symbol, tokens) {
            filled += 1;

            if filled == count {
                return index + 1;
            }
        }
    }

    brazil::format(mask, raw, false, tokens).chars().count()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn caret_follows_the_filled_slots() {
        let cpf: Mask = "000.000.000-00".into();
        let tokens = Tokens::new();

        assert_eq!(caret(&cpf, "123456", 0, &tokens), 0);
        assert_eq!(caret(&cpf, "123456", 3, &tokens), 3);
        assert_eq!(caret(&cpf, "123456", 4, &tokens), 5);
        assert_eq!(caret(&cpf, "123456", 6, &tokens), 7);
    }

    #[test]
    fn caret_past_the_last_slot_goes_to_the_end() {
        let cep: Mask = "00000-000".into();

        assert_eq!(caret(&cep, "0131", 9, &Tokens::new()), 4);
    }

    #[test]
    fn caret_uses_the_mask_picked_for_the_raw_value() {
        let phone = Mask::dynamic(brazil::phone_mask);

        assert_eq!(caret(&phone, "11912345678", 7, &Tokens::new()), 10);
    }

    #[test]
    fn presets_validate_their_documents() {
        let valid = |definition: &MaskDefinition, raw: &str| {
            definition
                .validate
                .as_ref()
                .is_some_and(|validate| validate(raw).is_ok())
        };

        assert!(valid(&MaskDefinition::cpf(), "52998224725"));
        assert!(!valid(&MaskDefinition::cpf(), "12345678900"));
        assert!(valid(&MaskDefinition::cnpj(), "12ABC34501DE35"));
        assert!(!valid(&MaskDefinition::cnpj(), "12ABC34501DE30"));
        assert!(valid(&MaskDefinition::cep(), "01310100"));
        assert!(!valid(&MaskDefinition::cep(), "0131010"));
        assert!(valid(&MaskDefinition::phone(), "1134567890"));
        assert!(valid(&MaskDefinition::phone(), "11912345678"));
        assert!(!valid(&MaskDefinition::phone(), "119123456"));
    }

    #[test]
    fn invalid_presets_name_their_message() {
        let cpf = MaskDefinition::cpf();
        let validate = cpf.validate.as_ref().expect("a validator");

        assert_eq!(validate("1"), Err(MaskMessage::Text(Text::BrCpfInvalid)));
    }
}
