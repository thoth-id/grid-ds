use super::input::{InputState, Options, Variation, input_affixes, input_options, text_field};
use crate::strings::ActiveStrings;
use crate::text::Text;
use gpui::{App, ElementId, Entity, IntoElement, RenderOnce, SharedString, Window};

/// A field for email addresses. After it loses focus, it says when an address is not valid.
#[derive(IntoElement)]
pub struct InputEmail {
    id: ElementId,
    state: Entity<InputState>,
    multiple: bool,
    options: Options,
}

impl InputEmail {
    pub fn new(id: impl Into<ElementId>, state: &Entity<InputState>) -> Self {
        Self {
            id: id.into(),
            state: state.clone(),
            multiple: false,
            options: Options::default(),
        }
    }

    /// Accepts a list of addresses separated by commas.
    pub fn multiple(mut self, multiple: bool) -> Self {
        self.multiple = multiple;
        self
    }

    input_options!();
    input_affixes!();
}

/// A name, one `@`, and a domain with a dot that has a character on each side, without spaces.
fn is_email(address: &str) -> bool {
    let Some((name, domain)) = address.split_once('@') else {
        return false;
    };
    let has_inner_dot = domain
        .char_indices()
        .any(|(index, char)| char == '.' && index > 0 && index + 1 < domain.len());

    !name.is_empty()
        && !domain.contains('@')
        && !address.chars().any(char::is_whitespace)
        && has_inner_dot
}

fn is_valid(value: &str, multiple: bool) -> bool {
    if multiple {
        value.split(',').all(|address| is_email(address.trim()))
    } else {
        is_email(value.trim())
    }
}

/// The message of an address that is not valid, once the field has lost focus.
fn error(state: &InputState, multiple: bool, locked: bool, cx: &App) -> Option<SharedString> {
    let invalid = state.is_touched()
        && !state.value().is_empty()
        && !locked
        && !is_valid(&state.value(), multiple);

    invalid.then(|| cx.text(Text::InputInvalidEmail))
}

impl RenderOnce for InputEmail {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let variation = Variation {
            error: error(self.state.read(cx), self.multiple, self.options.locked, cx),
            ..Variation::default()
        };

        text_field(self.id, &self.state, self.options, variation, window, cx)
    }
}

#[cfg(test)]
mod tests {
    use super::{error, is_email, is_valid};
    use crate::components::input::blurred;
    use gpui::TestAppContext;

    #[gpui::test]
    fn the_message_shows_after_blur_and_only_for_a_bad_address(cx: &mut TestAppContext) {
        let (state, cx) = blurred("ana@acme", true, cx);
        let message = |cx: &mut gpui::VisualTestContext, multiple, locked| {
            cx.update(|_, cx| error(state.read(cx), multiple, locked, cx))
        };

        assert_eq!(
            message(cx, false, false).as_deref(),
            Some("Enter a valid email address.")
        );
        assert_eq!(message(cx, false, true), None);

        cx.update(|window, cx| state.update(cx, |s, cx| s.set_value("ana@acme.com", window, cx)));

        assert_eq!(message(cx, false, false), None);
    }

    #[gpui::test]
    fn no_message_before_the_field_loses_focus(cx: &mut TestAppContext) {
        let (state, cx) = blurred("ana@acme", false, cx);

        assert_eq!(
            cx.update(|_, cx| error(state.read(cx), false, false, cx)),
            None
        );
    }

    #[test]
    fn an_address_needs_a_name_an_at_and_a_dotted_domain() {
        assert!(is_email("ana@acme.com.br"));
        assert!(is_email("a@b.c"));
        assert!(!is_email("ana@acme"));
        assert!(!is_email("ana@.com"));
        assert!(!is_email("ana@acme."));
        assert!(!is_email("@acme.com"));
        assert!(!is_email("ana@@acme.com"));
        assert!(!is_email("ana@acme@x.com"));
        assert!(!is_email("ana silva@acme.com"));
        assert!(!is_email(""));
    }

    #[test]
    fn multiple_checks_every_address_of_the_list() {
        assert!(is_valid("a@b.co, c@d.co", true));
        assert!(!is_valid("a@b.co, c@d", true));
        assert!(!is_valid("a@b.co,", true));
        assert!(!is_valid("a@b.co, c@d.co", false));
    }
}
