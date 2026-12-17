use super::input::{
    AffixButton, InputState, Metrics, Options, Variation, input_affixes, input_options, text_field,
};
use crate::icon_name::IconName;
use crate::strings::ActiveStrings;
use crate::text::Text;
use gpui::{App, ElementId, Entity, IntoElement, RenderOnce, Window};

/// A field that hides what is typed, with a button that shows it.
#[derive(IntoElement)]
pub struct InputPassword {
    id: ElementId,
    state: Entity<InputState>,
    options: Options,
}

impl InputPassword {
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

impl RenderOnce for InputPassword {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let metrics = Metrics::new(self.options.size, cx);
        let shown = window.use_keyed_state((self.id.clone(), "shown"), cx, |_, _| false);
        let is_shown = *shown.read(cx);
        let toggle = AffixButton {
            focusable: true,
            icon: if is_shown {
                IconName::VisibilityOff
            } else {
                IconName::Visibility
            },
            id: (self.id.clone(), "toggle").into(),
            label: cx.text(Text::InputShowPassword),
            on_press: None,
            on_release: None,
            on_click: Some(Box::new(move |_, cx| {
                shown.update(cx, |shown, cx| {
                    *shown = !*shown;
                    cx.notify();
                });
            })),
            pressed: Some(is_shown),
        };
        let mut variation = Variation {
            masked: !is_shown,
            ..Variation::default()
        };

        variation
            .trailing
            .push(toggle.render(true, self.options.disabled, metrics, window, cx));

        text_field(self.id, &self.state, self.options, variation, window, cx)
    }
}
