//! The parts every playground is made of: the preview, the controls and the code of the values.

use crate::code_block::Code;
use crate::density::dense;
use gpui::{
    AnyElement, Context, Div, Entity, FontWeight, IntoElement, SharedString, div, prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, Button, ButtonVariant, Density, Input, InputOption, InputSelect, InputState,
    InputSwitch, SegmentedControl, SegmentedControlItem, Size, tokens,
};

const CONTROLS_WIDTH: f32 = 296.0;

/// The preview on the left, the controls on the right and the code under both. `reset` is `None`
/// while the values are the first ones.
pub fn frame<V: 'static>(
    id: &'static str,
    preview: impl IntoElement,
    props: Vec<AnyElement>,
    content: Vec<AnyElement>,
    is_changed: bool,
    reset: fn(&mut V, &mut gpui::Window, &mut Context<V>),
    code: String,
    cx: &mut Context<V>,
) -> Div {
    layout(false, id, preview, props, content, is_changed, reset, code, cx)
}

/// A `frame` with the controls under the preview, for a component too wide to sit beside them.
pub fn wide_frame<V: 'static>(
    id: &'static str,
    preview: impl IntoElement,
    props: Vec<AnyElement>,
    content: Vec<AnyElement>,
    is_changed: bool,
    reset: fn(&mut V, &mut gpui::Window, &mut Context<V>),
    code: String,
    cx: &mut Context<V>,
) -> Div {
    layout(true, id, preview, props, content, is_changed, reset, code, cx)
}

fn layout<V: 'static>(
    is_wide: bool,
    id: &'static str,
    preview: impl IntoElement,
    props: Vec<AnyElement>,
    content: Vec<AnyElement>,
    is_changed: bool,
    reset: fn(&mut V, &mut gpui::Window, &mut Context<V>),
    code: String,
    cx: &mut Context<V>,
) -> Div {
    let colors = cx.theme().colors.clone();
    let view = cx.entity();
    let reset_button = Button::new((id, 0usize), "Reset")
        .variant(ButtonVariant::Ghost)
        .size(Size::Sm)
        .disabled(!is_changed)
        .on_click(move |_, window, cx| {
            view.update(cx, |view, cx| {
                reset(view, window, cx);
                cx.notify();
            })
        });
    let head = |title: &'static str| {
        div()
            .flex()
            .flex_none()
            .items_center()
            .justify_between()
            .h(px(44.0))
            .pl(tokens::SPACE_4)
            .pr(tokens::SPACE_2)
            .border_b_1()
            .border_color(colors.line)
            .font_weight(FontWeight::SEMIBOLD)
            .child(title)
    };
    let controls = div()
        .flex()
        .flex_col()
        .flex_none()
        .map(|controls| {
            if is_wide {
                controls.border_t_1()
            } else {
                controls.w(px(CONTROLS_WIDTH)).border_l_1()
            }
        })
        .bg(colors.surface)
        .border_color(colors.line)
        .text_size(Density::Compact.text_size())
        .line_height(Density::Compact.line_height())
        .child(head("Props").child(reset_button))
        .children(props)
        .when(!content.is_empty(), |controls| {
            controls.child(head("Content")).children(content)
        });

    div()
        .flex()
        .flex_col()
        .child(
            div()
                .flex()
                .when(is_wide, |play| play.flex_col())
                .border_1()
                .border_color(colors.line)
                .child(
                    div()
                        .flex()
                        .flex_col()
                        .when(!is_wide, |stage| stage.flex_1())
                        .min_w_0()
                        .items_center()
                        .justify_center()
                        .min_h(px(320.0))
                        .px(tokens::SPACE_4)
                        .py(tokens::SPACE_8)
                        .child(preview),
                )
                .child(dense(Density::Compact, controls)),
        )
        .child(
            div()
                .mt(px(-1.0))
                .child(dense(Density::Default, Code::new(id, with_parent_element(code)))),
        )
}

/// A control with the name of its prop on the left.
fn control(name: &'static str, field: impl IntoElement, cx: &gpui::App) -> AnyElement {
    div()
        .flex()
        .items_center()
        .gap(tokens::SPACE_2)
        .min_h(px(44.0))
        .px(tokens::SPACE_4)
        .border_b_1()
        .border_color(cx.theme().colors.line)
        .child(
            div()
                .flex_none()
                .w(px(96.0))
                .font_family(tokens::FONT_MONO)
                .text_size(px(12.0))
                .child(name),
        )
        .child(
            div()
                .flex()
                .flex_1()
                .min_w_0()
                .justify_end()
                .child(field),
        )
        .into_any_element()
}

/// Returns the label of the choice that holds `value`.
fn label_of<T: PartialEq>(choices: &[(&'static str, T)], value: &T) -> &'static str {
    choices
        .iter()
        .find(|(_, choice)| choice == value)
        .map(|(label, _)| *label)
        .expect("the value is one of the choices")
}

fn chooser<V: 'static, T: Copy + 'static>(
    choices: &'static [(&'static str, T)],
    set: fn(&mut V, T),
    cx: &mut Context<V>,
) -> impl Fn(&SharedString, &mut gpui::Window, &mut gpui::App) + 'static {
    let view = cx.entity();

    move |label, _, cx| {
        if let Some(&(_, value)) = choices.iter().find(|(name, _)| *name == label.as_ref()) {
            view.update(cx, |view, cx| {
                set(view, value);
                cx.notify();
            })
        }
    }
}

pub fn select<V: 'static, T: Copy + PartialEq + 'static>(
    name: &'static str,
    choices: &'static [(&'static str, T)],
    value: T,
    set: fn(&mut V, T),
    cx: &mut Context<V>,
) -> AnyElement {
    let options = choices
        .iter()
        .map(|(label, _)| InputOption::new(*label, *label));
    let field = InputSelect::new(name, options)
        .aria_label(name)
        .size(Size::Sm)
        .value(Some(label_of(choices, &value)))
        .on_value_change(chooser(choices, set, cx));

    control(name, div().w_full().child(field), cx)
}

pub fn segmented<V: 'static, T: Copy + PartialEq + 'static>(
    name: &'static str,
    choices: &'static [(&'static str, T)],
    value: T,
    set: fn(&mut V, T),
    cx: &mut Context<V>,
) -> AnyElement {
    let items = choices
        .iter()
        .map(|(label, _)| SegmentedControlItem::new(*label, *label));
    let field = SegmentedControl::new(name)
        .label(name)
        .items(items)
        .value(label_of(choices, &value))
        .on_value_change(chooser(choices, set, cx));

    control(name, field, cx)
}

pub fn switch<V: 'static>(
    name: &'static str,
    checked: bool,
    is_disabled: bool,
    set: fn(&mut V, bool),
    cx: &mut Context<V>,
) -> AnyElement {
    let view = cx.entity();
    // A disabled switch has no effect, so it shows off. The stored value returns when it is enabled.
    let field = InputSwitch::new(name)
        .checked(checked && !is_disabled)
        .disabled(is_disabled)
        .on_checked_change(move |checked, _, cx| {
            view.update(cx, |view, cx| {
                set(view, checked);
                cx.notify();
            })
        });

    control(name, field, cx)
}

pub fn text<V: 'static>(
    name: &'static str,
    state: &Entity<InputState>,
    cx: &mut Context<V>,
) -> AnyElement {
    let field = Input::new(name, state).aria_label(name).size(Size::Sm);

    control(name, div().w_full().child(field), cx)
}

/// Returns a text field state with a first value, which redraws the playground when it changes.
pub fn text_state<V: 'static>(
    value: &'static str,
    window: &mut gpui::Window,
    cx: &mut Context<V>,
) -> Entity<InputState> {
    let state = cx.new(|cx| InputState::new(window, cx).with_value(value, window, cx));

    cx.observe(&state, |_, _, cx| cx.notify()).detach();

    state
}

/// Adds the import that `.child()` needs, when the code does not have it.
fn with_parent_element(code: String) -> String {
    let has_import = code.contains("ParentElement") || code.contains("prelude::*");

    if !code.contains(".child(") || has_import {
        return code;
    }

    let single = code
        .strip_prefix("use gpui::")
        .and_then(|rest| rest.split_once(";\n"));

    if let Some((name, rest)) = single {
        let mut names = [name, "ParentElement"];

        names.sort();

        return format!("use gpui::{{{}}};\n{rest}", names.join(", "));
    }

    format!("use gpui::ParentElement;\n{code}")
}

/// Returns the `use` line of names from `grid_gpui`, broken as rustfmt does when it is long.
pub fn use_grid(names: &[&str]) -> String {
    if let [name] = names {
        return format!("use grid_gpui::{name};");
    }

    let line = format!("use grid_gpui::{{{}}};", names.join(", "));

    if line.len() <= 100 {
        return line;
    }

    let mut rows = vec![String::new()];

    for name in names {
        let row = rows.last_mut().expect("there is always a row");

        if !row.is_empty() && row.len() + name.len() + 6 > 100 {
            rows.push(format!("{name},"));
        } else {
            if !row.is_empty() {
                row.push(' ');
            }

            row.push_str(name);
            row.push(',');
        }
    }

    format!("use grid_gpui::{{\n    {}\n}};", rows.join("\n    "))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn one_name_is_imported_without_braces() {
        assert_eq!(use_grid(&["Button"]), "use grid_gpui::Button;");
    }

    #[test]
    fn code_with_a_child_imports_parent_element() {
        let card = "use grid_gpui::Card;\n\nCard::new().child(\"Text\")";
        let sized = "use gpui::px;\nuse grid_gpui::Card;\n\nCard::new().child(\"Text\")";

        let card = with_parent_element(card.into());
        let sized = with_parent_element(sized.into());

        assert!(card.starts_with("use gpui::ParentElement;\nuse grid_gpui::Card;"));
        assert!(sized.starts_with("use gpui::{ParentElement, px};\nuse grid_gpui::Card;"));
    }

    #[test]
    fn code_without_a_child_stays_as_it_is() {
        let button = "use grid_gpui::Button;";

        assert_eq!(with_parent_element(button.into()), button);
    }

    #[test]
    fn a_long_list_of_names_breaks_into_lines() {
        let names = ["ActionTone", "ButtonVariant", "DialogContent", "DialogDescription"];

        let line = use_grid(&[names, names].concat());

        assert!(line.starts_with("use grid_gpui::{\n    ActionTone, "));
        assert!(line.lines().all(|line| line.len() <= 100));
    }
}
