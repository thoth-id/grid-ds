//! The checkbox box and radio dot shared by `InputCheckbox`, `InputChoice`, `InputRadio` and
//! `Table`.

use super::icon::Icon;
use super::progress::emphasized;
use crate::density::Density;
use crate::icon_name::IconName;
use crate::shared::{FAST, changed, mix};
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

/// Gives a checkbox, radio or switch row the room for its focus ring: 4px above and below and 8px
/// at the sides, taken back with an equal negative margin so the layout does not move. Draw the
/// ring with `focus_ring` as the last child, while the control has keyboard focus.
pub(super) fn ring_room<E: Styled>(row: E, min_height: Pixels) -> E {
    row.relative()
        .px(px(8.0))
        .py(px(4.0))
        .mx(px(-8.0))
        .my(px(-4.0))
        .min_h(min_height + px(8.0))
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

/// Returns a box without its mark.
fn check_frame(is_on: bool, locked: Option<Hsla>, cx: &App) -> Div {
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
}

/// Returns the dot of a radio, without its inner dot. `locked` works as in `animated_check_box`.
fn radio_frame(checked: bool, locked: Option<Hsla>, cx: &App) -> Div {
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

/// Returns the box of a checkbox. Its border, fill and mark fade to a new state over `FAST`, like
/// the React box. It needs the id of the control to follow its changes.
pub(super) fn animated_check_box(
    id: ElementId,
    state: CheckboxState,
    locked: Option<Hsla>,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let (previous, changes) = changed(window, cx, (id.clone(), "state"), state);
    let frame = check_frame(state != CheckboxState::Unchecked, locked, cx);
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

/// Returns the box of a disabled checkbox. The React row fades as one layer at 45%, which `opacity`
/// cannot do here: it fades each part alone, so the mark would show the fill through it. The
/// colours are mixed with the background instead, and the box does not animate.
pub(super) fn disabled_check_box(
    state: CheckboxState,
    locked: Option<Hsla>,
    cx: &App,
) -> AnyElement {
    let (border, fill, ink) = paint(state != CheckboxState::Unchecked, locked, cx);
    let under = cx.theme().colors.bg;
    let faded = |color: Hsla| under.blend(color.opacity(0.45));

    check_frame(state != CheckboxState::Unchecked, locked, cx)
        .border_color(faded(border))
        .bg(faded(fill))
        .text_color(faded(ink))
        .children(Mark::of(state).at(faded(ink), 1.0))
        .into_any_element()
}

/// Returns the dot of a radio. Like `animated_check_box`, with the fade and the inner dot growing
/// or shrinking.
pub(super) fn animated_radio_dot(
    id: ElementId,
    checked: bool,
    locked: Option<Hsla>,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let (previous, changes) = changed(window, cx, (id.clone(), "checked"), checked);
    let frame = radio_frame(checked, locked, cx);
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
