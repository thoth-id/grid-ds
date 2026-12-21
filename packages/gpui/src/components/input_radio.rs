use super::check::{GROUP, animated_radio_dot, ring_room, row_height};
use crate::roving::{Arrows, Roving};
use crate::shared::focus_ring;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, Axis, CursorStyle, ElementId, IntoElement, RenderOnce, Role, SharedString, Window,
    accesskit, div, prelude::*, px,
};
use gpui_base::Radio;
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;

#[derive(Clone, Debug)]
pub struct InputRadioOption {
    value: SharedString,
    label: SharedString,
    disabled: bool,
}

impl InputRadioOption {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            value: value.into(),
            label: label.into(),
            disabled: false,
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// One choice from two to five visible options. Round, because that is what tells it from a
/// checkbox. The arrow keys move between the options and choose, Home and End jump, and Tab leaves
/// the group.
#[derive(IntoElement)]
pub struct InputRadio {
    id: ElementId,
    disabled: bool,
    label: Option<SharedString>,
    locked: bool,
    on_value_change: Option<ChangeHandler>,
    options: Vec<InputRadioOption>,
    orientation: Axis,
    value: Option<SharedString>,
}

impl InputRadio {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            disabled: false,
            label: None,
            locked: false,
            on_value_change: None,
            options: Vec::new(),
            orientation: Axis::Vertical,
            value: None,
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Names the group for screen readers. The visible label is the one of the field around it.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// The value is fixed: the options can be focused and are announced, but a click or a key does
    /// not change the choice.
    pub fn locked(mut self, locked: bool) -> Self {
        self.locked = locked;
        self
    }

    pub fn on_value_change(
        mut self,
        handler: impl Fn(&SharedString, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    pub fn options(mut self, options: impl IntoIterator<Item = InputRadioOption>) -> Self {
        self.options.extend(options);
        self
    }

    /// `Vertical` by default.
    pub fn orientation(mut self, orientation: Axis) -> Self {
        self.orientation = orientation;
        self
    }

    /// Sets the chosen option. Leave it out when none is chosen.
    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = Some(value.into());
        self
    }
}

impl RenderOnce for InputRadio {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let enabled: Vec<bool> = self
            .options
            .iter()
            .map(|option| !option.disabled && !self.disabled)
            .collect();
        let selected = self
            .options
            .iter()
            .position(|option| Some(&option.value) == self.value.as_ref());
        let roving = Roving::new((self.id.clone(), "focus"), enabled, selected, window, cx);
        let values: Vec<SharedString> = self.options.iter().map(|o| o.value.clone()).collect();
        let on_arrow = self.on_value_change.clone().filter(|_| !self.locked);
        let chosen = self.value.clone();
        let theme = cx.theme().clone();
        let density = theme.density;
        let is_horizontal = self.orientation == Axis::Horizontal;

        let options: Vec<_> = self
            .options
            .into_iter()
            .enumerate()
            .map(|(index, option)| {
                let focus = roving.handle(index);
                let is_disabled = option.disabled || self.disabled;
                let is_checked = Some(&option.value) == self.value.as_ref();
                let shows_focus = !is_disabled
                    && focus.is_focused(window)
                    && crate::shared::keyboard_focus(window, cx);
                let on_change = self.on_value_change.clone().filter(|_| !self.locked);
                let value = option.value.clone();

                Radio::new((self.id.clone(), index.to_string()))
                    .checked(is_checked)
                    .disabled(is_disabled)
                    .track_focus(&focus)
                    .tab_stop(focus.tab_stop)
                    .accessibility_label(option.label.clone())
                    .set_position(index + 1, values.len())
                    .on_change(move |_, _, window, cx| {
                        if let Some(handler) = &on_change {
                            handler(&value, window, cx);
                        }
                    })
                    .group(GROUP)
                    .flex()
                    .items_center()
                    .gap(tokens::SPACE_2)
                    .map(|radio| ring_room(radio, row_height(density)))
                    .text_color(theme.colors.ink)
                    .font_family(tokens::FONT_SANS)
                    .text_size(density.text_size())
                    .line_height(density.line_height())
                    .when(!is_disabled && !self.locked, |radio| radio.cursor_pointer())
                    .when(self.locked, |radio| radio.cursor_default())
                    .when(is_disabled, |radio| {
                        radio.opacity(0.45).cursor(CursorStyle::OperationNotAllowed)
                    })
                    .child(animated_radio_dot(
                        (self.id.clone(), index.to_string()).into(),
                        is_checked,
                        self.locked.then_some(theme.colors.line),
                        window,
                        cx,
                    ))
                    .child(option.label)
                    .when(shows_focus, |radio| radio.child(focus_ring(px(0.0), cx)))
            })
            .collect();

        div()
            .id(self.id)
            .role(Role::RadioGroup)
            .aria_orientation(if is_horizontal {
                accesskit::Orientation::Horizontal
            } else {
                accesskit::Orientation::Vertical
            })
            .when_some(self.label, |group, label| group.aria_label(label))
            .flex()
            .gap(if is_horizontal {
                tokens::SPACE_4
            } else {
                tokens::SPACE_2
            })
            .when(is_horizontal, |group| group.flex_wrap())
            .when(!is_horizontal, |group| group.flex_col())
            .on_key_down(roving.on_key_down(Arrows::All, move |index, window, cx| {
                let is_new = chosen.as_ref() != Some(&values[index]);

                if let (Some(handler), true) = (&on_arrow, is_new) {
                    handler(&values[index], window, cx);
                }
            }))
            .children(options)
    }
}
