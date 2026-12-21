use super::check::{GROUP, animated_check_box, animated_radio_dot};
use crate::density::Density;
use crate::roving::{Arrows, Roving};
use crate::shared::{Fade, Raised, focus_frame, raised_ring};
use crate::theme::ActiveTheme;
use crate::tokens::{self, Colors};
use gpui::{
    App, CursorStyle, ElementId, FontWeight, IntoElement, Pixels, RenderOnce, Role, SharedString,
    Window, div, prelude::*, px,
};
use gpui_base::{Checkbox, CheckboxState, Radio};
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&[SharedString], &mut Window, &mut App)>;

#[derive(Clone, Debug)]
pub struct InputChoiceOption {
    value: SharedString,
    label: SharedString,
    description: Option<SharedString>,
    disabled: bool,
}

impl InputChoiceOption {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            value: value.into(),
            label: label.into(),
            description: None,
            disabled: false,
        }
    }

    /// Sets a short line under the title.
    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// Options laid out as joined cells, each with a title and a short description.
/// One cell is chosen by default; with `multiple` any number are.
#[derive(IntoElement)]
pub struct InputChoice {
    id: ElementId,
    disabled: bool,
    label: Option<SharedString>,
    locked: bool,
    min_width: Pixels,
    multiple: bool,
    on_value_change: Option<ChangeHandler>,
    options: Vec<InputChoiceOption>,
    value: Vec<SharedString>,
}

impl InputChoice {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            disabled: false,
            label: None,
            locked: false,
            min_width: px(180.0),
            multiple: false,
            on_value_change: None,
            options: Vec::new(),
            value: Vec::new(),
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

    /// The value is fixed: the cells can be focused and are announced, but a click or a key does
    /// not change the choice.
    pub fn locked(mut self, locked: bool) -> Self {
        self.locked = locked;
        self
    }

    /// Width a cell can shrink to before the cells wrap to a new row. Default 180px.
    pub fn min_width(mut self, min_width: Pixels) -> Self {
        self.min_width = min_width;
        self
    }

    pub fn multiple(mut self, multiple: bool) -> Self {
        self.multiple = multiple;
        self
    }

    /// Gets every chosen value, in the order they were chosen. A single choice has one.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&[SharedString], &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    pub fn options(mut self, options: impl IntoIterator<Item = InputChoiceOption>) -> Self {
        self.options.extend(options);
        self
    }

    /// Sets the chosen values. Leave it out when none is chosen.
    pub fn value(mut self, value: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.value = value.into_iter().map(Into::into).collect();
        self
    }
}

impl RenderOnce for InputChoice {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let enabled: Vec<bool> = self
            .options
            .iter()
            .map(|option| !option.disabled && !self.disabled)
            .collect();
        let selected = self
            .options
            .iter()
            .position(|option| self.value.contains(&option.value));
        let roving = Roving::new((self.id.clone(), "focus"), enabled, selected, window, cx);
        let values: Vec<SharedString> = self.options.iter().map(|o| o.value.clone()).collect();
        let on_arrow = self.on_value_change.clone().filter(|_| !self.locked);
        let chosen = self.value.clone();
        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);

        let cells: Vec<_> = self
            .options
            .iter()
            .enumerate()
            .map(|(index, option)| {
                let is_disabled = option.disabled || self.disabled;
                let is_checked = self.value.contains(&option.value);
                let id = (self.id.clone(), index.to_string());
                let fade = Fade::new(
                    (self.id.clone(), format!("fade-{}", option.value)),
                    window,
                    cx,
                );
                let on_change = self.on_value_change.clone().filter(|_| !self.locked);
                let locked = self.locked.then_some(colors.line_strong);
                let value = option.value.clone();
                let current = self.value.clone();

                if self.multiple {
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

                    cell(
                        Checkbox::new(id.clone())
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

                                if let Some(handler) = &on_change {
                                    handler(&values, window, cx);
                                }
                            }),
                        option,
                        &fade,
                        is_checked,
                        is_disabled,
                        animated_check_box(id.clone().into(), state, locked, window, cx),
                        shows_focus.then(|| cell_ring(cx)),
                        colors,
                        density,
                        self.min_width,
                        self.locked,
                    )
                    .into_any_element()
                } else {
                    let focus = roving.handle(index);
                    let shows_focus = !is_disabled
                        && focus.is_focused(window)
                        && crate::shared::keyboard_focus(window, cx);

                    cell(
                        Radio::new(id.clone())
                            .checked(is_checked)
                            .disabled(is_disabled)
                            .track_focus(&focus)
                            .tab_stop(focus.tab_stop)
                            .accessibility_label(option.label.clone())
                            .set_position(index + 1, values.len())
                            .on_change(move |_, _, window, cx| {
                                if let Some(handler) = &on_change {
                                    handler(std::slice::from_ref(&value), window, cx);
                                }
                            }),
                        option,
                        &fade,
                        is_checked,
                        is_disabled,
                        animated_radio_dot(id.clone().into(), is_checked, locked, window, cx),
                        shows_focus.then(|| cell_ring(cx)),
                        colors,
                        density,
                        self.min_width,
                        self.locked,
                    )
                    .into_any_element()
                }
            })
            .collect();

        div()
            .id(self.id)
            .role(if self.multiple {
                Role::Group
            } else {
                Role::RadioGroup
            })
            .when_some(self.label, |group, label| group.aria_label(label))
            .flex()
            .flex_wrap()
            .border_t_1()
            .border_l_1()
            .border_color(colors.line_strong)
            .when(!self.multiple, |group| {
                group.on_key_down(roving.on_key_down(Arrows::All, move |index, window, cx| {
                    let is_new = chosen.first() != Some(&values[index]);

                    if let (Some(handler), true) = (&on_arrow, is_new) {
                        handler(std::slice::from_ref(&values[index]), window, cx);
                    }
                }))
            })
            .children(cells)
    }
}

/// Returns the focus ring of a cell: over its right and bottom border too, like the border of a
/// checked cell.
fn cell_ring(cx: &App) -> Raised {
    raised_ring(focus_frame(px(0.0), cx).right(px(-1.0)).bottom(px(-1.0)))
}

/// Returns the joined cell around a radio or a checkbox: the mark, the title and the description.
fn cell<E>(
    root: E,
    option: &InputChoiceOption,
    fade: &Fade,
    is_checked: bool,
    is_disabled: bool,
    mark: impl IntoElement,
    ring: Option<Raised>,
    colors: &Colors,
    density: Density,
    min_width: Pixels,
    is_locked: bool,
) -> E
where
    E: Styled + InteractiveElement + StatefulInteractiveElement + ParentElement + IntoElement,
{
    let rest = if is_locked { colors.surface } else { colors.bg };
    let hover = if is_disabled || is_locked {
        rest
    } else {
        colors.surface_hover
    };

    root.group(GROUP)
        .relative()
        .flex()
        .flex_auto()
        .flex_basis(min_width)
        .min_w(min_width)
        .items_start()
        .gap(tokens::SPACE_3)
        .px(tokens::SPACE_4)
        .py(tokens::SPACE_3)
        .border_r_1()
        .border_b_1()
        .border_color(colors.line_strong)
        .bg(fade.color([rest, hover, hover]))
        .text_color(colors.ink)
        .font_family(tokens::FONT_SANS)
        .text_size(density.text_size())
        .line_height(density.line_height())
        .when(!is_disabled && !is_locked, |cell| {
            fade.track(cell).cursor_pointer()
        })
        .when(is_locked, |cell| cell.cursor_default())
        .when(is_disabled, |cell| {
            cell.opacity(0.45).cursor(CursorStyle::OperationNotAllowed)
        })
        .child(div().mt(px(2.0)).child(mark))
        .child(
            div()
                .flex()
                .flex_col()
                .gap(px(2.0))
                .min_w_0()
                .child(
                    div()
                        .font_weight(FontWeight::MEDIUM)
                        .child(option.label.clone()),
                )
                .children(option.description.clone().map(|description| {
                    div()
                        .text_color(colors.ink_muted)
                        .text_size(px(13.0))
                        .line_height(px(18.0))
                        .child(description)
                })),
        )
        .when(is_checked, |cell| {
            cell.child(
                div()
                    .absolute()
                    // Over the cell's right and bottom border too, like React's outline.
                    .top_0()
                    .left_0()
                    .right(px(-1.0))
                    .bottom(px(-1.0))
                    .border_2()
                    .border_color(if is_locked {
                        colors.ink_muted
                    } else {
                        colors.primary
                    }),
            )
        })
        .children(ring)
}
