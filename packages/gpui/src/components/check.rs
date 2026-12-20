//! The checkbox box and radio dot shared by `InputCheckbox`, `InputChoice`, `InputRadio` and
//! `Table`.

use super::icon::Icon;
use super::progress::emphasized;
use crate::density::Density;
use crate::icon_name::IconName;
use crate::shared::{FAST, changed, focus_ring, mix};
use crate::theme::ActiveTheme;
use gpui::{
    Animation, AnimationExt, AnyElement, App, Div, ElementId, Hsla, Pixels, Window, div,
    prelude::*, px,
};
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

/// The border, fill and mark colour of a box that is on or off. A locked one shows its value in
/// neutral colours, with `locked` as the border colour of a value that is on.
fn paint(is_on: bool, locked: Option<Hsla>, cx: &App) -> (Hsla, Hsla, Hsla) {
    let colors = &cx.theme().colors;
    let (border, fill, ink) = match locked {
        Some(border) => (border, colors.surface, colors.ink),
        None => (colors.primary, colors.primary, colors.on_primary),
    };

    if is_on {
        (border, fill, ink)
    } else {
        (colors.line_strong, colors.bg, ink)
    }
}

/// Returns the box of a checkbox.
pub(super) fn check_box(
    state: CheckboxState,
    shows_focus: bool,
    locked: Option<Hsla>,
    cx: &App,
) -> Div {
    let (_, _, ink) = paint(true, locked, cx);

    check_frame(state != CheckboxState::Unchecked, shows_focus, locked, cx)
        .children(Mark::of(state).at(ink, 1.0))
}

/// Returns a box without its mark.
fn check_frame(is_on: bool, shows_focus: bool, locked: Option<Hsla>, cx: &App) -> Div {
    let colors = &cx.theme().colors;
    let (border, fill, ink) = paint(is_on, locked, cx);

    div()
        .relative()
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .size(px(16.0))
        .border_1()
        .border_color(border)
        .bg(fill)
        .text_color(ink)
        .when(!is_on, |check| {
            let hover = if locked.is_some() {
                colors.line_strong
            } else {
                colors.ink_muted
            };

            check.group_hover(GROUP, move |style| style.border_color(hover))
        })
        .when(shows_focus, |check| check.child(focus_ring(px(2.0), cx)))
}

/// Returns the dot of a radio, without its inner dot. `locked` works as in `check_box`.
fn radio_frame(checked: bool, shows_focus: bool, locked: Option<Hsla>, cx: &App) -> Div {
    let colors = &cx.theme().colors;
    let (border, fill, _) = paint(checked, locked, cx);

    div()
        .relative()
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .size(px(16.0))
        .rounded_full()
        .border_1()
        .border_color(border)
        .bg(fill)
        .when(!checked, |dot| {
            let hover = if locked.is_some() {
                colors.line_strong
            } else {
                colors.ink_muted
            };

            dot.group_hover(GROUP, move |style| style.border_color(hover))
        })
        .when(shows_focus, |dot| {
            dot.child(focus_ring(px(2.0), cx).rounded_full())
        })
}

/// The 6px dot of a radio at `scale` of its size, none when it is 0.
fn dot_at(ink: Hsla, scale: f32) -> Option<Div> {
    (scale > 0.0).then(|| div().size(px(6.0 * scale)).rounded_full().bg(ink))
}

#[derive(Clone, Copy, PartialEq)]
enum Mark {
    None,
    Check,
    Dash,
}

impl Mark {
    fn of(state: CheckboxState) -> Self {
        match state {
            CheckboxState::Checked => Self::Check,
            CheckboxState::Indeterminate => Self::Dash,
            CheckboxState::Unchecked => Self::None,
        }
    }

    /// Returns the mark centred over the box, at `opacity`.
    fn at(self, ink: Hsla, opacity: f32) -> Option<AnyElement> {
        let mark = match self {
            Self::None => return None,
            Self::Check => Icon::new(IconName::Check).size(px(12.0)).into_any_element(),
            Self::Dash => div().w(px(8.0)).h(px(2.0)).bg(ink).into_any_element(),
        };

        Some(
            div()
                .absolute()
                .inset_0()
                .flex()
                .items_center()
                .justify_center()
                .opacity(opacity)
                .child(mark)
                .into_any_element(),
        )
    }
}

/// Like `check_box`, and the border, fill and mark fade to the new state over `FAST`, like the
/// React box. It needs the id of the control to follow its changes.
pub(super) fn animated_check_box(
    id: ElementId,
    state: CheckboxState,
    shows_focus: bool,
    locked: Option<Hsla>,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let (previous, changes) = changed(window, cx, (id.clone(), "state"), state);
    let frame = check_frame(state != CheckboxState::Unchecked, shows_focus, locked, cx);
    let (_, _, ink) = paint(true, locked, cx);

    if changes == 0 || cx.reduce_motion() {
        return frame
            .children(Mark::of(state).at(ink, 1.0))
            .into_any_element();
    }

    let (from, to) = (
        paint(previous != CheckboxState::Unchecked, locked, cx),
        paint(state != CheckboxState::Unchecked, locked, cx),
    );
    let (before, after) = (Mark::of(previous), Mark::of(state));

    frame
        .with_animation(
            (id, format!("fade-{changes}")),
            Animation::new(FAST).with_easing(emphasized),
            move |frame, time| {
                let frame = frame
                    .border_color(mix(from.0, to.0, time))
                    .bg(mix(from.1, to.1, time));

                if before == after {
                    return frame.children(after.at(to.2, 1.0));
                }

                frame
                    .children(before.at(from.2, 1.0 - time))
                    .children(after.at(to.2, time))
            },
        )
        .into_any_element()
}

/// Returns the dot of a radio. Like `animated_check_box`, with the fade and the inner dot growing
/// or shrinking.
pub(super) fn animated_radio_dot(
    id: ElementId,
    checked: bool,
    shows_focus: bool,
    locked: Option<Hsla>,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let (previous, changes) = changed(window, cx, (id.clone(), "checked"), checked);
    let frame = radio_frame(checked, shows_focus, locked, cx);
    let (_, _, ink) = paint(true, locked, cx);

    if changes == 0 || cx.reduce_motion() {
        return frame
            .children(dot_at(ink, if checked { 1.0 } else { 0.0 }))
            .into_any_element();
    }

    let (from, to) = (paint(previous, locked, cx), paint(checked, locked, cx));

    frame
        .with_animation(
            (id, format!("fade-{changes}")),
            Animation::new(FAST).with_easing(emphasized),
            move |frame, time| {
                let scale = if checked { time } else { 1.0 - time };

                frame
                    .border_color(mix(from.0, to.0, time))
                    .bg(mix(from.1, to.1, time))
                    .children(dot_at(ink, scale))
            },
        )
        .into_any_element()
}
