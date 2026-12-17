use super::icon::Icon;
use super::input::{
    AffixButton, InputState, Metrics, Options, Variation, addon, input_affixes, input_options,
    text_field,
};
use crate::icon_name::IconName;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use gpui::{App, ElementId, Entity, IntoElement, RenderOnce, Window, prelude::*};
use gpui_base::input::Escape;

/// A field for searching, with a magnifier, a button that clears it and Escape to clear it too.
#[derive(IntoElement)]
pub struct InputSearch {
    id: ElementId,
    state: Entity<InputState>,
    options: Options,
}

impl InputSearch {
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

impl RenderOnce for InputSearch {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let metrics = Metrics::new(self.options.size, cx);
        let colors = cx.theme().colors.clone();
        let editable = !self.options.locked && !self.options.disabled;
        let filled = !self.state.read(cx).text().is_empty();
        let mut variation = Variation::default();

        if self.options.prefix.is_none() {
            variation.leading.push(addon(
                Icon::new(IconName::Search),
                false,
                metrics,
                &colors,
            ));
        }

        if filled && editable {
            let state = self.state.clone();
            let clear = AffixButton {
                focusable: true,
                icon: IconName::Close,
                id: (self.id.clone(), "clear").into(),
                label: cx.text(Text::InputClearSearch),
                on_press: None,
                on_release: None,
                on_click: Some(Box::new(move |window, cx| {
                    state.update(cx, |state, cx| state.clear(window, cx));
                })),
                pressed: None,
            };

            variation
                .trailing
                .push(clear.render(true, false, metrics, window, cx));
        }

        if filled && editable {
            let state = self.state.clone();

            variation.wrap = Some(Box::new(move |wrapper| {
                wrapper.capture_action(move |_: &Escape, window, cx| {
                    state.update(cx, |state, cx| state.clear(window, cx));
                    cx.stop_propagation();
                })
            }));
        }

        text_field(self.id, &self.state, self.options, variation, window, cx)
    }
}
