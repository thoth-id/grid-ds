use super::input::{InputState, Options, Variation, input_affixes, input_options, text_field};
use crate::core::brazil;
use crate::core::masks::{MaskDefinition, MaskMessage};
use crate::strings::ActiveStrings;
use gpui::{App, ElementId, Entity, IntoElement, RenderOnce, SharedString, Window, prelude::*};
use gpui_base::input::{Backspace, Delete};

/// A field that formats what is typed with a mask, such as a CPF, a CEP or a licence plate.
/// The app reads the characters without separators from [`InputState::value`].
#[derive(IntoElement)]
pub struct InputMask {
    id: ElementId,
    state: Entity<InputState>,
    definition: MaskDefinition,
    pub(crate) options: Options,
}

impl InputMask {
    /// `mask` is a pattern such as `"AAA-0A00"` or a [`MaskDefinition`], such as
    /// [`MaskDefinition::cpf`].
    pub fn new(
        id: impl Into<ElementId>,
        state: &Entity<InputState>,
        mask: impl Into<MaskDefinition>,
    ) -> Self {
        Self {
            id: id.into(),
            state: state.clone(),
            definition: mask.into(),
            options: Options::default(),
        }
    }

    input_options!();
    input_affixes!();
}

impl RenderOnce for InputMask {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let definition = self.definition;
        let mut options = self.options;

        if options.placeholder.is_none() {
            options.placeholder = definition.placeholder.clone();
        }

        self.state
            .update(cx, |state, cx| state.sync_mask(&definition, window, cx));

        let error = mask_error(&definition, &self.state.read(cx), options.locked, cx);
        let editable = !options.locked && !options.disabled;
        let state = self.state.clone();
        let mut variation = Variation {
            error,
            ..Variation::default()
        };

        if editable {
            variation.wrap = Some(Box::new(move |wrapper| {
                let forward = state.clone();

                wrapper
                    .capture_action(move |_: &Backspace, _, cx| {
                        state.update(cx, |state, _| state.mark_delete(true));
                    })
                    .capture_action(move |_: &Delete, _, cx| {
                        forward.update(cx, |state, _| state.mark_delete(false));
                    })
            }));
        }

        text_field(self.id, &self.state, options, variation, window, cx)
    }
}

/// Returns the message of a mask for the current value. It shows after blur, or once the field is
/// full.
fn mask_error(
    definition: &MaskDefinition,
    state: &InputState,
    locked: bool,
    cx: &App,
) -> Option<SharedString> {
    let raw = state.value();
    let validate = definition.validate.as_ref()?;

    if raw.is_empty() || locked {
        return None;
    }

    let pattern = brazil::resolve(&definition.mask, &raw);
    let full = raw.chars().count() >= brazil::slots(&pattern, &definition.tokens).len();

    if !state.is_touched() && !full {
        return None;
    }

    validate(&raw).err().map(|message| match message {
        MaskMessage::Text(text) => cx.text(text),
        MaskMessage::Custom(message) => message,
    })
}

#[cfg(test)]
mod tests {
    use super::mask_error;
    use crate::components::input::blurred;
    use crate::core::masks::MaskDefinition;
    use gpui::TestAppContext;

    #[gpui::test]
    fn an_invalid_cpf_shows_its_message_once_the_field_is_full(cx: &mut TestAppContext) {
        let (state, cx) = blurred("", false, cx);
        let cpf = MaskDefinition::cpf();
        let message = |cx: &mut gpui::VisualTestContext, locked| {
            cx.update(|_, cx| mask_error(&cpf, state.read(cx), locked, cx))
        };

        cx.update(|window, cx| {
            state.update(cx, |s, cx| {
                s.sync_mask(&cpf, window, cx);
                s.set_value("1234", window, cx);
            })
        });

        assert_eq!(message(cx, false), None);

        cx.update(|window, cx| state.update(cx, |s, cx| s.set_value("12345678900", window, cx)));

        assert_eq!(message(cx, false).as_deref(), Some("Invalid CPF"));
        assert_eq!(message(cx, true), None);

        cx.update(|window, cx| state.update(cx, |s, cx| s.set_value("52998224725", window, cx)));

        assert_eq!(message(cx, false), None);
    }

    #[gpui::test]
    fn a_partial_value_shows_its_message_after_blur(cx: &mut TestAppContext) {
        let (state, cx) = blurred("", true, cx);
        let cep = MaskDefinition::cep();

        cx.update(|window, cx| {
            state.update(cx, |s, cx| {
                s.sync_mask(&cep, window, cx);
                s.set_value("0131", window, cx);
            })
        });

        let message = cx.update(|_, cx| mask_error(&cep, state.read(cx), false, cx));

        assert_eq!(message.as_deref(), Some("Invalid CEP"));
    }
}
