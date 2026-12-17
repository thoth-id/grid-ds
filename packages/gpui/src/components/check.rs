use super::icon::Icon;
use crate::density::Density;
use crate::icon_name::IconName;
use crate::shared::focus_ring;
use crate::theme::ActiveTheme;
use gpui::{App, Div, Hsla, Pixels, div, prelude::*, px};
use gpui_base::CheckboxState;

/// Name of the group that a control sets on its row, so the box can react to the hover of the row.
pub(super) const GROUP: &str = "check";

/// Height of a checkbox or radio row. The App density makes it a touch target.
pub(super) fn row_height(density: Density) -> Pixels {
    match density {
        Density::Comfortable => px(44.0),
        _ => px(24.0),
    }
}

/// The box of a checkbox. A locked one shows its value in neutral colours, with `locked` as the
/// border colour of a value that is on.
pub(super) fn check_box(
    state: CheckboxState,
    shows_focus: bool,
    locked: Option<Hsla>,
    cx: &App,
) -> Div {
    let colors = &cx.theme().colors;
    let is_on = state != CheckboxState::Unchecked;
    let (border, fill, ink) = match locked {
        Some(border) => (border, colors.surface, colors.ink),
        None => (colors.primary, colors.primary, colors.on_primary),
    };

    div()
        .relative()
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .size(px(16.0))
        .border_1()
        .border_color(if is_on { border } else { colors.line_strong })
        .bg(if is_on { fill } else { colors.bg })
        .text_color(ink)
        .when(!is_on, |check| {
            let hover = if locked.is_some() { colors.line_strong } else { colors.ink_muted };

            check.group_hover(GROUP, move |style| style.border_color(hover))
        })
        .map(|check| match state {
            CheckboxState::Checked => check.child(Icon::new(IconName::Check).size(px(12.0))),
            CheckboxState::Indeterminate => {
                check.child(div().w(px(8.0)).h(px(2.0)).bg(ink))
            }
            CheckboxState::Unchecked => check,
        })
        .when(shows_focus, |check| check.child(focus_ring(px(2.0), cx)))
}

/// The dot of a radio. `locked` works as in `check_box`.
pub(super) fn radio_dot(
    checked: bool,
    shows_focus: bool,
    locked: Option<Hsla>,
    cx: &App,
) -> Div {
    let colors = &cx.theme().colors;
    let (border, fill, ink) = match locked {
        Some(border) => (border, colors.surface, colors.ink),
        None => (colors.primary, colors.primary, colors.on_primary),
    };

    div()
        .relative()
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .size(px(16.0))
        .rounded_full()
        .border_1()
        .border_color(if checked { border } else { colors.line_strong })
        .bg(if checked { fill } else { colors.bg })
        .when(!checked, |dot| {
            let hover = if locked.is_some() { colors.line_strong } else { colors.ink_muted };

            dot.group_hover(GROUP, move |style| style.border_color(hover))
        })
        .when(checked, |dot| {
            dot.child(div().size(px(6.0)).rounded_full().bg(ink))
        })
        .when(shows_focus, |dot| {
            dot.child(focus_ring(px(2.0), cx).rounded_full())
        })
}
