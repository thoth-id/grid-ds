use super::input::{InputState, Options, Variation, input_options, text_field};
use gpui::{App, ElementId, Entity, IntoElement, RenderOnce, Window};

/// A field with several lines. Create its state with [`InputState::multi_line`].
#[derive(IntoElement)]
pub struct InputTextArea {
    id: ElementId,
    state: Entity<InputState>,
    options: Options,
}

impl InputTextArea {
    pub fn new(id: impl Into<ElementId>, state: &Entity<InputState>) -> Self {
        Self {
            id: id.into(),
            state: state.clone(),
            options: Options::default(),
        }
    }

    input_options!();
}

impl RenderOnce for InputTextArea {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        text_field(
            self.id,
            &self.state,
            self.options,
            Variation::default(),
            window,
            cx,
        )
    }
}
