//! The language of the built-in texts, and the texts an app replaces one by one.

use crate::text::Text;
use gpui::{App, Global, SharedString};
use std::collections::HashMap;

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Language {
    #[default]
    En,
    PtBr,
}

/// The language of the built-in texts. Texts passed to a component always win over these.
#[derive(Clone, Debug, Default)]
pub struct Strings {
    language: Language,
    overrides: HashMap<Text, SharedString>,
}

impl Global for Strings {}

impl Strings {
    pub fn new(language: Language) -> Self {
        Self {
            language,
            overrides: HashMap::new(),
        }
    }

    /// Replaces one text. Keep its `{name}` placeholders.
    pub fn with(mut self, text: Text, value: impl Into<SharedString>) -> Self {
        self.overrides.insert(text, value.into());
        self
    }

    pub fn apply(self, cx: &mut App) {
        cx.set_global(self);
        cx.refresh_windows();
    }

    pub fn language(&self) -> Language {
        self.language
    }

    fn get(&self, text: Text) -> SharedString {
        if let Some(value) = self.overrides.get(&text) {
            return value.clone();
        }

        match self.language {
            Language::En => text.en().into(),
            Language::PtBr => text.pt_br().into(),
        }
    }
}

pub trait ActiveStrings {
    fn text(&self, text: Text) -> SharedString;

    /// Fills the `{name}` placeholders of a text.
    fn text_with(&self, text: Text, values: &[(&str, &dyn ToString)]) -> SharedString;

    /// Fills `{n}`, with the singular form when `n` is 1.
    fn text_count(&self, text: Text, n: usize) -> SharedString;
}

impl ActiveStrings for App {
    fn text(&self, text: Text) -> SharedString {
        self.global::<Strings>().get(text)
    }

    fn text_with(&self, text: Text, values: &[(&str, &dyn ToString)]) -> SharedString {
        let template = self.text(text).to_string();

        values
            .iter()
            .fold(template, |filled, (name, value)| {
                filled.replace(&format!("{{{name}}}"), &value.to_string())
            })
            .into()
    }

    fn text_count(&self, text: Text, n: usize) -> SharedString {
        let form = if n == 1 { text.singular() } else { text };

        self.text_with(form, &[("n", &n)])
    }
}

#[cfg(test)]
mod tests {
    use super::{ActiveStrings, Language, Strings};
    use crate::text::Text;
    use gpui::TestAppContext;

    #[gpui::test]
    fn texts_follow_language_count_and_overrides(cx: &mut TestAppContext) {
        cx.update(|cx| {
            Strings::new(Language::PtBr)
                .with(Text::DialogClose, "Sair")
                .apply(cx);

            assert_eq!(cx.text(Text::SpinnerLoading), "Carregando");
            assert_eq!(cx.text(Text::DialogClose), "Sair");
            assert_eq!(cx.text_count(Text::TableSelected, 1), "1 selecionado");
            assert_eq!(cx.text_count(Text::TableSelected, 3), "3 selecionados");
        });
    }
}
