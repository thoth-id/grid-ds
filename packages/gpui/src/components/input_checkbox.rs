use super::check::{
    CELL_MIN_WIDTH, Cell, CheckLayout, GROUP, ListRow, animated_check_box, cell, cell_group,
    disabled_check_box, list_row, ring_room, row_height,
};
use crate::shared::{Fade, cell_ring, focus_ring};
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, CursorStyle, Edges, ElementId, IntoElement, Pixels, RenderOnce, Role, SharedString,
    Window, div, prelude::*, px,
};
use gpui_base::{Checkbox, CheckboxState};
use std::rc::Rc;

type ChangeHandler = Box<dyn Fn(bool, &mut Window, &mut App)>;
type ValueHandler = Rc<dyn Fn(&[SharedString], &mut Window, &mut App)>;

/// One option of an `InputCheckbox` group.
#[derive(Clone, Debug)]
pub struct InputCheckboxOption {
    value: SharedString,
    label: SharedString,
    description: Option<SharedString>,
    disabled: bool,
}

impl InputCheckboxOption {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            value: value.into(),
            label: label.into(),
            description: None,
            disabled: false,
        }
    }

    /// Sets a short line under the label, or under the title of a cell.
    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// A box for an independent on or off choice, or for a "select all" parent that is only partly on.
/// Use [`InputSwitch`](super::input_switch::InputSwitch) for a setting that applies at once.
///
/// With `options` it is a group of boxes for several choices: `value` and `on_value_change` carry
/// the chosen values, `layout` picks a list or joined cells, and `checked`, `indeterminate` and
/// `on_checked_change` do not apply. `label` then names the group for screen readers.
#[derive(IntoElement)]
pub struct InputCheckbox {
    id: ElementId,
    checked: bool,
    disabled: bool,
    indeterminate: bool,
    label: Option<SharedString>,
    layout: CheckLayout,
    locked: bool,
    min_width: Pixels,
    on_checked_change: Option<ChangeHandler>,
    on_value_change: Option<ValueHandler>,
    options: Vec<InputCheckboxOption>,
    value: Vec<SharedString>,
}

impl InputCheckbox {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            checked: false,
            disabled: false,
            indeterminate: false,
            label: None,
            layout: CheckLayout::List,
            locked: false,
            min_width: px(CELL_MIN_WIDTH),
            on_checked_change: None,
            on_value_change: None,
            options: Vec::new(),
            value: Vec::new(),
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

    /// Text next to the box. Unlike other fields it is not drawn above. With `options` it only
    /// names the group.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// `List` by default. Applies to a group with `options`.
    pub fn layout(mut self, layout: CheckLayout) -> Self {
        self.layout = layout;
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

    /// Width a cell can shrink to before the cells wrap to a new row, with `CheckLayout::Cells`.
    /// Default 180px.
    pub fn min_width(mut self, min_width: Pixels) -> Self {
        self.min_width = min_width;
        self
    }

    /// Gets every chosen value of a group, in the order they were chosen.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&[SharedString], &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// Makes it a group of boxes, one per option.
    pub fn options(mut self, options: impl IntoIterator<Item = InputCheckboxOption>) -> Self {
        self.options.extend(options);
        self
    }

    /// Sets the chosen values of a group. Leave it out when none is chosen.
    pub fn value(mut self, value: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.value = value.into_iter().map(Into::into).collect();
        self
    }
}

impl RenderOnce for InputCheckbox {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        if !self.options.is_empty() {
            return self.render_group(window, cx).into_any_element();
        }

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
            }).into_any_element()
    }
}

impl InputCheckbox {
    fn render_group(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);
        let is_cells = self.layout == CheckLayout::Cells;
        let handler = self.on_value_change.clone().filter(|_| !self.locked);

        let boxes: Vec<_> = self
            .options
            .iter()
            .enumerate()
            .map(|(index, option)| {
                let id = (self.id.clone(), index.to_string());
                let is_disabled = option.disabled || self.disabled;
                let is_checked = self.value.contains(&option.value);
                let focus = window
                    .use_keyed_state(id.clone(), cx, |_, cx| cx.focus_handle())
                    .read(cx)
                    .clone();
                let shows_focus = !is_disabled
                    && focus.is_focused(window)
                    && crate::shared::keyboard_focus(window, cx);
                let state = if is_checked {
                    CheckboxState::Checked
                } else {
                    CheckboxState::Unchecked
                };
                let (handler, value, current) =
                    (handler.clone(), option.value.clone(), self.value.clone());
                let checkbox = Checkbox::new(id.clone())
                    .state(state)
                    .disabled(is_disabled)
                    .track_focus(&focus)
                    .accessibility_label(option.label.clone())
                    .on_change(move |next, _, window, cx| {
                        let mut values = current.clone();

                        if next == CheckboxState::Checked {
                            values.push(value.clone());
                        } else {
                            values.retain(|item| item != &value);
                        }

                        if let Some(handler) = &handler {
                            handler(&values, window, cx);
                        }
                    });

                if is_cells {
                    let fade = Fade::new(
                        (self.id.clone(), format!("fade-{}", option.value)),
                        window,
                        cx,
                    );
                    let locked = self.locked.then_some(colors.line_strong);

                    cell(
                        checkbox,
                        Cell {
                            colors,
                            density,
                            description: option.description.clone(),
                            fade: &fade,
                            is_checked,
                            is_disabled,
                            is_locked: self.locked,
                            label: option.label.clone(),
                            min_width: self.min_width,
                        },
                        animated_check_box(id.into(), state, locked, window, cx),
                        shows_focus.then(|| cell_ring(Edges::all(true), cx)),
                    )
                    .into_any_element()
                } else {
                    let locked = self.locked.then_some(colors.line);
                    let mark = if is_disabled {
                        disabled_check_box(state, locked, cx)
                    } else {
                        animated_check_box(id.into(), state, locked, window, cx)
                    };

                    list_row(
                        checkbox,
                        ListRow {
                            description: option.description.clone(),
                            is_disabled,
                            is_locked: self.locked,
                            label: option.label.clone(),
                        },
                        mark,
                        colors,
                        density,
                    )
                    .when(shows_focus, |checkbox| {
                        checkbox.child(focus_ring(px(0.0), cx))
                    })
                    .into_any_element()
                }
            })
            .collect();

        if is_cells {
            cell_group(self.id, Role::Group, self.label, colors).children(boxes)
        } else {
            div()
                .id(self.id)
                .role(Role::Group)
                .when_some(self.label, |group, label| group.aria_label(label))
                .flex()
                .flex_col()
                .gap(tokens::SPACE_2)
                .children(boxes)
        }
    }
}
