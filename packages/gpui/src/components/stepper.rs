use super::icon::Icon;
use crate::icon_name::IconName;
use crate::shared::Fade;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, Axis, ElementId, FontWeight, Hsla, IntoElement, RenderOnce, Role, SharedString, Window,
    div, prelude::*, px,
};
use std::rc::Rc;

type StepHandler = Rc<dyn Fn(usize, &mut Window, &mut App)>;

pub struct StepperStep {
    description: Option<SharedString>,
    error: bool,
    label: SharedString,
}

impl StepperStep {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            description: None,
            error: false,
            label: label.into(),
        }
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    /// Marks the step as failed, with the mark and the label in the danger colour.
    pub fn error(mut self, error: bool) -> Self {
        self.error = error;
        self
    }
}

#[derive(Clone, Copy, Eq, PartialEq)]
enum State {
    Complete,
    Current,
    Error,
    Upcoming,
}

/// The steps of a wizard, as joined square cells. Keep the content and the Back and Next buttons
/// next to it. Use `Tabs` to move between unrelated pages.
#[derive(IntoElement)]
pub struct Stepper {
    id: ElementId,
    current: usize,
    label: Option<SharedString>,
    on_step_click: Option<StepHandler>,
    orientation: Axis,
    steps: Vec<StepperStep>,
}

impl Stepper {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            current: 0,
            label: None,
            on_step_click: None,
            orientation: Axis::Horizontal,
            steps: Vec::new(),
        }
    }

    /// Index of the current step. Earlier steps are complete.
    pub fn current(mut self, current: usize) -> Self {
        self.current = current;
        self
    }

    /// Names the list for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Gets the index of a completed step. Only completed steps are clickable, and without
    /// this handler none is.
    pub fn on_step_click(
        mut self,
        handler: impl Fn(usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_step_click = Some(Rc::new(handler));
        self
    }

    /// `Horizontal` by default.
    pub fn orientation(mut self, orientation: Axis) -> Self {
        self.orientation = orientation;
        self
    }

    pub fn steps(mut self, steps: impl IntoIterator<Item = StepperStep>) -> Self {
        self.steps.extend(steps);
        self
    }
}

impl RenderOnce for Stepper {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let is_vertical = self.orientation == Axis::Vertical;
        let cells: Vec<_> = self
            .steps
            .into_iter()
            .enumerate()
            .map(|(index, step)| {
                let state = if step.error {
                    State::Error
                } else if index < self.current {
                    State::Complete
                } else if index == self.current {
                    State::Current
                } else {
                    State::Upcoming
                };
                let is_current = index == self.current;
                let on_click = self.on_step_click.clone().filter(|_| index < self.current);
                let focus = on_click.as_ref().map(|_| {
                    window
                        .use_keyed_state((self.id.clone(), index.to_string()), cx, |_, cx| {
                            cx.focus_handle()
                        })
                        .read(cx)
                        .clone()
                });
                let shows_focus = focus.as_ref().is_some_and(|focus| {
                    focus.is_focused(window) && crate::shared::keyboard_focus(window, cx)
                });
                let status = match state {
                    State::Complete => Some(cx.text(Text::StepperComplete)),
                    State::Error => Some(cx.text(Text::StepperError)),
                    _ => None,
                };
                let name: SharedString = match &status {
                    Some(status) => format!("{}{status}", step.label).into(),
                    None => step.label.clone(),
                };
                let step_id = (self.id.clone(), index.to_string());
                let fade = Fade::new(step_id.clone(), window, cx);
                let colors = &cx.theme().colors;
                let (mark_border, mark_bg, mark_ink, label_ink) = match state {
                    State::Complete => (
                        colors.primary,
                        colors.primary,
                        colors.on_primary,
                        colors.ink,
                    ),
                    State::Current => (colors.ink, colors.bg, colors.ink, colors.ink),
                    State::Error => (
                        colors.danger,
                        colors.danger_bg,
                        colors.danger,
                        colors.danger,
                    ),
                    State::Upcoming => (
                        colors.line_strong,
                        colors.bg,
                        colors.ink_subtle,
                        colors.ink_subtle,
                    ),
                };
                let hover = colors.surface_hover;
                let rest = if is_current {
                    colors.surface
                } else {
                    colors.bg
                };

                div()
                    .id(step_id)
                    .role(Role::ListItem)
                    .aria_label(name)
                    .relative()
                    .flex()
                    .items_start()
                    .gap(tokens::SPACE_3)
                    .flex_1()
                    .min_w_0()
                    .min_h(px(56.0))
                    .px(tokens::SPACE_4)
                    .py(tokens::SPACE_3)
                    .border_1()
                    .border_color(colors.line)
                    .bg(rest)
                    .font_family(tokens::FONT_SANS)
                    .when(index > 0 && !is_vertical, |cell| cell.ml(px(-1.0)))
                    .when(index > 0 && is_vertical, |cell| cell.mt(px(-1.0)))
                    .when_some(on_click.zip(focus), |cell, (handler, focus)| {
                        fade.track(cell)
                            .track_focus(&focus.tab_stop(true))
                            .cursor_pointer()
                            .bg(fade.color([rest, hover, hover]))
                            .on_click(move |_, window, cx| handler(index, window, cx))
                    })
                    .child(
                        div()
                            .flex()
                            .flex_none()
                            .items_center()
                            .justify_center()
                            .size(px(24.0))
                            .border_1()
                            .border_color(mark_border)
                            .bg(mark_bg)
                            .text_color(mark_ink)
                            .font_family(tokens::FONT_MONO)
                            .font_weight(FontWeight::MEDIUM)
                            .text_size(px(12.0))
                            .line_height(px(12.0))
                            .map(|mark| match state {
                                State::Complete => mark.child(Icon::new(IconName::Check)),
                                State::Error => mark.child(Icon::new(IconName::Error)),
                                _ => mark.child((index + 1).to_string()),
                            }),
                    )
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .gap(px(2.0))
                            .min_w_0()
                            .pt(px(3.0))
                            .child(label(step.label, label_ink, is_current))
                            .children(step.description.map(|description| {
                                div()
                                    .text_color(colors.ink_muted)
                                    .text_size(px(12.0))
                                    .line_height(px(16.0))
                                    .child(description)
                            })),
                    )
                    .when(shows_focus, |cell| {
                        cell.child(
                            div()
                                .absolute()
                                .inset_0()
                                .border_2()
                                .border_color(colors.focus),
                        )
                    })
            })
            .collect();

        div()
            .id(self.id)
            .role(Role::List)
            .when_some(self.label, |list, label| list.aria_label(label))
            .flex()
            .when(is_vertical, |list| list.flex_col())
            .when(!is_vertical, |list| list.w_full())
            .children(cells)
    }
}

fn label(text: SharedString, color: Hsla, is_current: bool) -> impl IntoElement {
    div()
        .text_color(color)
        .font_weight(if is_current {
            FontWeight::SEMIBOLD
        } else {
            FontWeight::MEDIUM
        })
        .text_size(px(13.0))
        .line_height(px(18.0))
        .child(text)
}
