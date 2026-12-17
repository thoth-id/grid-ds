use super::button::{Button, ButtonVariant};
use super::{ActionTone, Size};
use crate::icon_name::IconName;
use gpui::{
    App, ClickEvent, ElementId, FocusHandle, IntoElement, RenderOnce, SharedString, Window,
};

/// A button with only an icon, for toolbars and groups. Wrap it in a tooltip when the icon is not obvious.
#[derive(IntoElement)]
pub struct IconButton {
    button: Button,
}

impl IconButton {
    /// `label` is the accessible name, such as "Add".
    pub fn new(
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        icon: IconName,
    ) -> Self {
        Self {
            button: Button::new(id, label).icon(icon).icon_only(true),
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.button = self.button.disabled(disabled);
        self
    }

    /// Uses this focus handle, for an app that moves focus to the button itself.
    pub fn focus_handle(mut self, focus: &FocusHandle) -> Self {
        self.button = self.button.focus_handle(focus);
        self
    }

    /// Runs on click, and on Enter or Space when the button has focus.
    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.button = self.button.on_click(handler);
        self
    }

    /// `Md` follows the density. Set another size only to match a neighbour.
    pub fn size(mut self, size: Size) -> Self {
        self.button = self.button.size(size);
        self
    }

    pub fn tone(mut self, tone: ActionTone) -> Self {
        self.button = self.button.tone(tone);
        self
    }

    pub fn variant(mut self, variant: ButtonVariant) -> Self {
        self.button = self.button.variant(variant);
        self
    }
}

impl RenderOnce for IconButton {
    fn render(self, _window: &mut Window, _cx: &mut App) -> impl IntoElement {
        self.button
    }
}
