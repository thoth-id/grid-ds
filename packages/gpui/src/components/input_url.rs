use super::input::{InputState, Options, Variation, input_affixes, input_options, text_field};
use crate::strings::ActiveStrings;
use crate::text::Text;
use gpui::{App, ElementId, Entity, IntoElement, RenderOnce, Window};

/// A field for web addresses. After it loses focus, it says when the address has no scheme.
#[derive(IntoElement)]
pub struct InputUrl {
    id: ElementId,
    state: Entity<InputState>,
    options: Options,
}

impl InputUrl {
    pub fn new(id: impl Into<ElementId>, state: &Entity<InputState>) -> Self {
        Self {
            id: id.into(),
            state: state.clone(),
            options: Options::default(),
        }
    }

    input_options!();
    input_affixes!();
}

/// A scheme, `://`, and a host that does not start with `/`, `?` or `#`, without spaces.
fn is_url(value: &str) -> bool {
    let value = value.trim();
    let Some((scheme, rest)) = value.split_once("://") else {
        return false;
    };
    let mut scheme_chars = scheme.chars();
    let scheme_ok = scheme_chars
        .next()
        .is_some_and(|char| char.is_ascii_alphabetic())
        && scheme_chars.all(|char| char.is_ascii_alphanumeric() || "+.-".contains(char));
    let host_ok = rest
        .chars()
        .next()
        .is_some_and(|char| !char.is_whitespace() && !"/?#".contains(char));

    scheme_ok && host_ok && !value.chars().any(char::is_whitespace)
}

impl RenderOnce for InputUrl {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let state = self.state.read(cx);
        let invalid = state.is_touched()
            && !state.value().is_empty()
            && !self.options.locked
            && !is_url(&state.value());
        let variation = Variation {
            error: invalid.then(|| cx.text(Text::InputInvalidUrl)),
            ..Variation::default()
        };

        text_field(self.id, &self.state, self.options, variation, window, cx)
    }
}

#[cfg(test)]
mod tests {
    use super::is_url;

    #[test]
    fn a_url_needs_a_scheme_and_a_host() {
        assert!(is_url("https://example.com"));
        assert!(is_url("HTTP://example.com/a?b#c"));
        assert!(is_url("git+ssh://host"));
        assert!(is_url("  https://example.com  "));
        assert!(!is_url("acme.com.br"));
        assert!(!is_url("https://"));
        assert!(!is_url("https:///path"));
        assert!(!is_url("https://?q=1"));
        assert!(!is_url("1http://example.com"));
        assert!(!is_url("https://exa mple.com"));
        assert!(!is_url(""));
    }
}
