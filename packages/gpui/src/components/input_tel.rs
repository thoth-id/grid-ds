use super::input::{InputState, Options, input_options};
use super::input_mask::InputMask;
use crate::core::masks::MaskDefinition;
use gpui::{App, ElementId, Entity, IntoElement, RenderOnce, Window};

/// A field for Brazilian phone numbers. [`InputState::value`] gives the digits, without the
/// country code.
#[derive(IntoElement)]
pub struct InputTel {
    id: ElementId,
    state: Entity<InputState>,
    definition: MaskDefinition,
    country_code: bool,
    options: Options,
}

impl InputTel {
    pub fn new(id: impl Into<ElementId>, state: &Entity<InputState>) -> Self {
        Self {
            id: id.into(),
            state: state.clone(),
            definition: MaskDefinition::phone(),
            country_code: false,
            options: Options::default(),
        }
    }

    /// Replaces the phone mask.
    pub fn mask(mut self, mask: impl Into<MaskDefinition>) -> Self {
        self.definition = mask.into();
        self
    }

    /// Shows +55 as a fixed prefix.
    pub fn show_country_code(mut self, show: bool) -> Self {
        self.country_code = show;
        self
    }

    input_options!();
}

impl RenderOnce for InputTel {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let mut mask = InputMask::new(self.id, &self.state, self.definition);

        mask.options = self.options;

        if self.country_code {
            mask = mask.prefix("+55");
        }

        mask.render(window, cx)
    }
}
