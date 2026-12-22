use super::check::{
    CELL_MIN_WIDTH, Cell, CheckLayout, ListRow, animated_radio_dot, cell, cell_group, list_row,
};
use crate::roving::{Arrows, Roving};
use crate::shared::{Fade, cell_ring, focus_ring};
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, Axis, Edges, ElementId, IntoElement, Pixels, RenderOnce, Role, SharedString, Window,
    accesskit, div, prelude::*, px,
};
use gpui_base::Radio;
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;

#[derive(Clone, Debug)]
pub struct InputRadioOption {
    value: SharedString,
    label: SharedString,
    description: Option<SharedString>,
    disabled: bool,
}

impl InputRadioOption {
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

/// One choice from two to five visible options. Round, because that is what tells it from a
/// checkbox. The arrow keys move between the options and choose, Home and End jump, and Tab leaves
/// the group. `CheckLayout::Cells` joins the options as cells with a title and a description.
#[derive(IntoElement)]
pub struct InputRadio {
    id: ElementId,
    disabled: bool,
    label: Option<SharedString>,
    layout: CheckLayout,
    locked: bool,
    min_width: Pixels,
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
            layout: CheckLayout::List,
            locked: false,
            min_width: px(CELL_MIN_WIDTH),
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

    /// `List` by default.
    pub fn layout(mut self, layout: CheckLayout) -> Self {
        self.layout = layout;
        self
    }

    /// The value is fixed: the options can be focused and are announced, but a click or a key does
    /// not change the choice.
    pub fn locked(mut self, locked: bool) -> Self {
        self.locked = locked;
        self
    }

    /// Width a cell can shrink to before the cells wrap to a new row, with `CheckLayout::Cells`.
    /// Default 180px.
    pub fn min_width(mut self, min_width: Pixels) -> Self {
        self.min_width = min_width;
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

    /// `Vertical` by default. Applies to `CheckLayout::List` only.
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

        let is_cells = self.layout == CheckLayout::Cells;
        let colors = &theme.colors;

        let options: Vec<_> = self
            .options
            .into_iter()
            .enumerate()
            .map(|(index, option)| {
                let focus = roving.handle(index);
                let id = (self.id.clone(), index.to_string());
                let is_disabled = option.disabled || self.disabled;
                let is_checked = Some(&option.value) == self.value.as_ref();
                let shows_focus = !is_disabled
                    && focus.is_focused(window)
                    && crate::shared::keyboard_focus(window, cx);
                let on_change = self.on_value_change.clone().filter(|_| !self.locked);
                let value = option.value.clone();
                let radio = Radio::new(id.clone())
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
                    });

                if is_cells {
                    let fade = Fade::new(
                        (self.id.clone(), format!("fade-{}", option.value)),
                        window,
                        cx,
                    );
                    let locked = self.locked.then_some(colors.line_strong);

                    cell(
                        radio,
                        Cell {
                            colors,
                            density,
                            description: option.description,
                            fade: &fade,
                            is_checked,
                            is_disabled,
                            is_locked: self.locked,
                            label: option.label,
                            min_width: self.min_width,
                        },
                        animated_radio_dot(id.into(), is_checked, locked, window, cx),
                        shows_focus.then(|| cell_ring(Edges::all(true), cx)),
                    )
                    .into_any_element()
                } else {
                    let locked = self.locked.then_some(colors.line);

                    list_row(
                        radio,
                        ListRow {
                            description: option.description,
                            is_disabled,
                            is_locked: self.locked,
                            label: option.label,
                        },
                        div()
                            .when(is_disabled, |dot| dot.opacity(0.45))
                            .child(animated_radio_dot(id.into(), is_checked, locked, window, cx)),
                        colors,
                        density,
                    )
                    .when(shows_focus, |radio| radio.child(focus_ring(px(0.0), cx)))
                    .into_any_element()
                }
            })
            .collect();

        let group = if is_cells {
            cell_group(self.id, Role::RadioGroup, self.label, colors)
        } else {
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
                .when(is_horizontal, |group| group.flex_wrap().items_start())
                .when(!is_horizontal, |group| group.flex_col())
        };

        group
            .on_key_down(roving.on_key_down(Arrows::All, move |index, window, cx| {
                let is_new = chosen.as_ref() != Some(&values[index]);

                if let (Some(handler), true) = (&on_arrow, is_new) {
                    handler(&values[index], window, cx);
                }
            }))
            .children(options)
    }
}
