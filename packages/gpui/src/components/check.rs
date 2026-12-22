//! The checkbox box, radio dot and option layouts shared by `InputCheckbox`, `InputRadio` and
//! `Table`.

use super::icon::Icon;
use super::progress::emphasized;
use crate::density::Density;
use crate::icon_name::IconName;
use crate::shared::{FAST, Fade, Raised, changed, mix};
use crate::theme::ActiveTheme;
use crate::tokens::{self, Colors};
use gpui::{
    Animation, AnimationExt, AnyElement, App, CursorStyle, Div, ElementId, FontWeight, Hsla,
    InteractiveElement, Pixels, Role, SharedString, Stateful, StatefulInteractiveElement, Window,
    div, prelude::*, px,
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

/// How the options of an `InputRadio` or an `InputCheckbox` group are laid out.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum CheckLayout {
    /// A column of rows, each with its box or dot and its label.
    #[default]
    List,
    /// Joined cells, each with a title and a description, that wrap to a new row at `min_width`.
    Cells,
}

/// Width a cell can shrink to before the cells wrap, when `min_width` is not set.
pub(super) const CELL_MIN_WIDTH: f32 = 180.0;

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

/// Returns the label of an option, with its description under it.
fn option_text(
    label: SharedString,
    description: Option<SharedString>,
    weight: FontWeight,
    colors: &Colors,
) -> Div {
    div()
        .flex()
        .flex_col()
        .gap(px(2.0))
        .min_w_0()
        .child(div().font_weight(weight).child(label))
        .children(description.map(|description| {
            div()
                .text_color(colors.ink_muted)
                .text_size(px(13.0))
                .line_height(px(18.0))
                .child(description)
        }))
}

/// What a row of the `List` layout needs besides its control.
pub(super) struct ListRow {
    pub description: Option<SharedString>,
    pub is_disabled: bool,
    pub is_locked: bool,
    pub label: SharedString,
}

/// Styles the control of an option as a row of the `List` layout: the mark, the label and the
/// description under it. The caller adds the focus ring as the last child.
pub(super) fn list_row<E>(
    root: E,
    row: ListRow,
    mark: impl IntoElement,
    colors: &Colors,
    density: Density,
) -> E
where
    E: Styled + InteractiveElement + ParentElement + IntoElement,
{
    let has_description = row.description.is_some();
    // Centres the 16px mark on the first line of text when a description makes the row taller.
    let nudge = (density.line_height() - px(16.0)) / 2.0;

    root.group(GROUP)
        .flex()
        .when(!has_description, |row| row.items_center())
        .when(has_description, |row| row.items_start())
        .gap(tokens::SPACE_2)
        .map(|row| ring_room(row, row_height(density)))
        .text_color(colors.ink)
        .font_family(tokens::FONT_SANS)
        .text_size(density.text_size())
        .line_height(density.line_height())
        .when(row.is_disabled, |row| {
            row.cursor(CursorStyle::OperationNotAllowed)
        })
        .when(row.is_locked && !row.is_disabled, |row| row.cursor_default())
        .when(!row.is_locked && !row.is_disabled, |row| row.cursor_pointer())
        .child(
            div()
                .when(has_description, |mark| mark.mt(nudge))
                .child(mark),
        )
        .child(
            option_text(row.label, row.description, FontWeight::NORMAL, colors)
                .when(row.is_disabled, |text| text.opacity(0.45)),
        )
}

/// What a joined cell needs besides its control.
pub(super) struct Cell<'a> {
    pub colors: &'a Colors,
    pub density: Density,
    pub description: Option<SharedString>,
    pub fade: &'a Fade,
    pub is_checked: bool,
    pub is_disabled: bool,
    pub is_locked: bool,
    pub label: SharedString,
    pub min_width: Pixels,
}

/// Styles the control of an option as a joined cell of the `Cells` layout: the mark, the title and
/// the description. Its right and bottom lines are drawn here, the group draws the others.
pub(super) fn cell<E>(root: E, cell: Cell, mark: impl IntoElement, ring: Option<Raised>) -> E
where
    E: Styled + InteractiveElement + StatefulInteractiveElement + ParentElement + IntoElement,
{
    let Cell {
        colors,
        density,
        description,
        fade,
        is_checked,
        is_disabled,
        is_locked,
        label,
        min_width,
    } = cell;
    let rest = if is_checked {
        colors.surface_pressed
    } else if is_locked {
        colors.surface
    } else {
        colors.bg
    };
    let hover = if is_disabled || is_locked || is_checked {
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
        .child(option_text(label, description, FontWeight::MEDIUM, colors))
        .children(ring)
}

/// Returns the container of the cells of a group: the top and left lines, since each cell draws
/// its right and bottom ones.
pub(super) fn cell_group(
    id: ElementId,
    role: Role,
    label: Option<SharedString>,
    colors: &Colors,
) -> Stateful<Div> {
    div()
        .id(id)
        .role(role)
        .when_some(label, |group, label| group.aria_label(label))
        .flex()
        .flex_wrap()
        .border_t_1()
        .border_l_1()
        .border_color(colors.line_strong)
}
