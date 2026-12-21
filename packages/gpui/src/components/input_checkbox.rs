use super::check::{GROUP, animated_check_box, disabled_check_box, ring_room, row_height};
use crate::shared::focus_ring;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, CursorStyle, ElementId, IntoElement, RenderOnce, SharedString, Window, div, prelude::*, px,
};
use gpui_base::{Checkbox, CheckboxState};

type ChangeHandler = Box<dyn Fn(bool, &mut Window, &mut App)>;

/// A box for an independent on or off choice, or for a "select all" parent that is only partly on.
/// Use [`InputSwitch`](super::input_switch::InputSwitch) for a setting that applies at once.
#[derive(IntoElement)]
pub struct InputCheckbox {
    id: ElementId,
    checked: bool,
    disabled: bool,
    indeterminate: bool,
    label: Option<SharedString>,
    locked: bool,
    on_checked_change: Option<ChangeHandler>,
}

impl InputCheckbox {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            checked: false,
            disabled: false,
            indeterminate: false,
            label: None,
            locked: false,
            on_checked_change: None,
        }
    }

    pub fn checked(mut self, checked: bool) -> Self {
        self.checked = checked;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Sets the dash of a "select all" parent. It wins over `checked`, and a click on it reports
    /// `true`.
    pub fn indeterminate(mut self, indeterminate: bool) -> Self {
        self.indeterminate = indeterminate;
        self
    }

    /// Text next to the box. Unlike other fields it is not drawn above.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// The value is fixed: the box can be focused and is announced, but a click or a key does not
    /// change it.
    pub fn locked(mut self, locked: bool) -> Self {
        self.locked = locked;
        self
    }

    pub fn on_checked_change(
        mut self,
        handler: impl Fn(bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_checked_change = Some(Box::new(handler));
        self
    }
}

impl RenderOnce for InputCheckbox {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let focus = window
            .use_keyed_state(self.id.clone(), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let theme = cx.theme().clone();
        let density = theme.density;
        let state = if self.indeterminate {
            CheckboxState::Indeterminate
        } else if self.checked {
            CheckboxState::Checked
        } else {
            CheckboxState::Unchecked
        };
        let shows_focus =
            !self.disabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);

        let locked = self.locked.then_some(theme.colors.line);
        let mark = if self.disabled {
            disabled_check_box(state, locked, cx)
        } else {
            animated_check_box(self.id.clone(), state, locked, window, cx)
        };

        Checkbox::new(self.id)
            .state(state)
            .disabled(self.disabled)
            .track_focus(&focus)
            .when_some(self.label.clone(), |checkbox, label| {
                checkbox.accessibility_label(label)
            })
            .when_some(
                self.on_checked_change.filter(|_| !self.locked),
                |checkbox, handler| {
                    checkbox.on_change(move |next, _, window, cx| {
                        handler(next == CheckboxState::Checked, window, cx)
                    })
                },
            )
            .group(GROUP)
            .flex()
            .flex_none()
            .items_center()
            .gap(tokens::SPACE_2)
            .map(|checkbox| ring_room(checkbox, row_height(density)))
            .text_color(theme.colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(density.text_size())
            .line_height(density.line_height())
            .when(!self.disabled && !self.locked, |checkbox| {
                checkbox.cursor_pointer()
            })
            .when(self.locked, |checkbox| checkbox.cursor_default())
            .when(self.disabled, |checkbox| {
                checkbox.cursor(CursorStyle::OperationNotAllowed)
            })
            .child(mark)
            .children(self.label.map(|label| {
                div()
                    .when(self.disabled, |text| text.opacity(0.45))
                    .child(label)
            }))
            .when(shows_focus, |checkbox| {
                checkbox.child(focus_ring(px(0.0), cx))
            })
    }
}
