use super::field::Field;
use super::input::{InputState, Metrics, Options, input_options, required_error, watch};
use crate::shared::raised_ring;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, CursorStyle, ElementId, Entity, FontWeight, IntoElement, MouseButton, RenderOnce, Role,
    SharedString, Window, div, prelude::*, px,
};
use gpui_base::A11yDisabledExt;

/// The characters a code accepts.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum OtpPattern {
    #[default]
    Numeric,
    /// Letters and digits. Letters are upper-cased.
    Alphanumeric,
}

#[derive(Clone, Copy)]
pub(crate) struct OtpRules {
    pub length: usize,
    pub pattern: OtpPattern,
}

impl OtpRules {
    /// Returns the characters of `text` the code accepts.
    pub fn clean(&self, text: &str) -> String {
        match self.pattern {
            OtpPattern::Numeric => text.chars().filter(char::is_ascii_digit).collect(),
            OtpPattern::Alphanumeric => text
                .chars()
                .filter(char::is_ascii_alphanumeric)
                .map(|char| char.to_ascii_uppercase())
                .collect(),
        }
    }
}

/// A one-time code with a cell for each character. Typing moves to the next cell, and pasting
/// fills them all. [`InputEvent::Complete`](super::input::InputEvent::Complete) tells when the
/// last one is filled.
#[derive(IntoElement)]
pub struct InputOtp {
    id: ElementId,
    state: Entity<InputState>,
    group_size: Option<usize>,
    length: usize,
    options: Options,
    pattern: OtpPattern,
}

impl InputOtp {
    pub fn new(id: impl Into<ElementId>, state: &Entity<InputState>) -> Self {
        Self {
            id: id.into(),
            state: state.clone(),
            group_size: None,
            length: 6,
            options: Options::default(),
            pattern: OtpPattern::default(),
        }
    }

    /// Splits the cells with a dash: 3 gives 123-456.
    pub fn group_size(mut self, group_size: usize) -> Self {
        self.group_size = Some(group_size);
        self
    }

    /// Sets the number of cells. Default 6.
    pub fn length(mut self, length: usize) -> Self {
        self.length = length.max(1);
        self
    }

    pub fn pattern(mut self, pattern: OtpPattern) -> Self {
        self.pattern = pattern;
        self
    }

    input_options!();
}

impl RenderOnce for InputOtp {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        watch(&self.id, &self.state, window, cx);

        let colors = cx.theme().colors.clone();
        let metrics = Metrics::new(self.options.size, cx);
        let rules = OtpRules {
            length: self.length,
            pattern: self.pattern,
        };
        let Options {
            disabled,
            hint,
            label,
            locked,
            ..
        } = self.options.clone();
        let state = self.state.read(cx);
        let focus = state.focus_handle_for_otp();
        let focused = !disabled && focus.is_focused(window);
        let active = state.otp_active();
        let characters: Vec<char> = state.text().chars().collect();
        let error = self
            .options
            .error
            .clone()
            .or_else(|| required_error(&self.options, state, cx));
        let border = if error.is_some() {
            colors.danger
        } else {
            colors.line_strong
        };
        let cell_size = metrics.height;
        let text_size = metrics.text_size.max(px(16.0));
        let group_size = self
            .group_size
            .filter(|size| *size > 0)
            .unwrap_or(self.length);
        let cells: Vec<usize> = (0..self.length).collect();
        let groups: Vec<&[usize]> = cells.chunks(group_size).collect();
        let a11y_label = label.clone().unwrap_or_else(|| cx.text(Text::OtpLabel));

        let mut row = div()
            .id((self.id.clone(), "cells"))
            .role(Role::Group)
            .aria_label(a11y_label)
            .flex()
            .items_center()
            .gap(tokens::SPACE_2)
            .font_family(tokens::FONT_MONO)
            .font_weight(FontWeight::MEDIUM)
            .text_size(text_size)
            .text_color(if disabled {
                colors.ink_subtle
            } else {
                colors.ink
            });

        if !disabled {
            let state = self.state.clone();

            row = row
                .track_focus(&focus)
                .on_key_down(move |event, window, cx| {
                    let keystroke = &event.keystroke;
                    let modifiers = &keystroke.modifiers;
                    let handled = state.update(cx, |state, cx| match keystroke.key.as_str() {
                        "left" => {
                            state.otp_move(-1, rules, cx);
                            true
                        }
                        "right" => {
                            state.otp_move(1, rules, cx);
                            true
                        }
                        "backspace" if !locked => {
                            state.otp_backspace(rules, window, cx);
                            true
                        }
                        "v" if modifiers.secondary(cx) && !locked => {
                            let pasted = cx.read_from_clipboard().and_then(|item| item.text());

                            pasted.is_some_and(|text| state.otp_insert(&text, rules, window, cx))
                        }
                        _ if modifiers.control || modifiers.platform || modifiers.alt || locked => {
                            false
                        }
                        _ => keystroke
                            .key_char
                            .as_deref()
                            .is_some_and(|text| state.otp_insert(text, rules, window, cx)),
                    });

                    if handled {
                        cx.stop_propagation();
                    }
                });
        }

        for (index, group) in groups.iter().enumerate() {
            if index > 0 {
                row = row.child(
                    div()
                        .flex_none()
                        .w(px(8.0))
                        .h(px(2.0))
                        .bg(colors.line_strong),
                );
            }

            let cells = group.iter().enumerate().map(|(position, &cell)| {
                let state = self.state.clone();
                let focus = focus.clone();
                let character = characters.get(cell).map(char::to_string);
                let is_active = focused && cell == active;

                div()
                    .id((self.id.clone(), SharedString::from(format!("cell-{cell}"))))
                    .relative()
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .h_full()
                    .w(if position == 0 {
                        cell_size - px(2.0)
                    } else {
                        cell_size - px(1.0)
                    })
                    .when(position > 0, |item| item.border_l_1().border_color(border))
                    .when(disabled || locked, |item| item.bg(colors.surface))
                    .when(disabled, |item| {
                        item.cursor(CursorStyle::OperationNotAllowed)
                    })
                    .when(!disabled, |item| {
                        item.cursor_text()
                            .on_mouse_down(MouseButton::Left, move |_, window, cx| {
                                state.update(cx, |state, cx| state.otp_activate(cell, rules, cx));
                                focus.focus(window, cx);
                            })
                    })
                    .children(character)
                    .when(is_active, |item| {
                        item.child(raised_ring(
                            div().absolute().inset(px(-1.0)).border_2().border_color(
                                if error.is_some() {
                                    colors.danger
                                } else {
                                    colors.focus
                                },
                            ),
                        ))
                    })
            });

            row = row.child(
                div()
                    .flex()
                    .flex_none()
                    .h(cell_size)
                    .border_1()
                    .border_color(border)
                    .bg(colors.bg)
                    .children(cells),
            );
        }

        let field = Field::new()
            .when_some(label, |field, label| field.label(label))
            .when_some(error.clone().or(hint), |field, text| {
                if error.is_some() {
                    field.error(text)
                } else {
                    field.hint(text)
                }
            })
            .child(row.a11y_disabled(disabled));

        div().w_full().min_w_0().child(field)
    }
}
