use super::menu::{MenuItem, MenuPanel, Start};
use super::popup::Popup;
use crate::shared::{Fade, Tint};
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, ElementId, Entity, FocusHandle, FontWeight, IntoElement, RenderOnce, Role, SharedString,
    Window, div, prelude::*, px, transparent_black,
};
use std::rc::Rc;

type ValueChange = Rc<dyn Fn(Option<SharedString>, &mut Window, &mut App)>;

/// One name of a [`Menubar`] and the rows of its menu.
pub struct MenubarMenu {
    label: SharedString,
    items: Vec<MenuItem>,
    value: Option<SharedString>,
}

impl MenubarMenu {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            label: label.into(),
            items: Vec::new(),
            value: None,
        }
    }

    pub fn items(mut self, items: impl IntoIterator<Item = MenuItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Sets a stable id for the menu, for `Menubar::value`. Defaults to its index as text.
    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = Some(value.into());
        self
    }
}

struct BarState {
    open: Option<SharedString>,
    current: usize,
    start: Start,
    focus_pending: bool,
    /// Which menu was open when the last press began, before a press outside closed it.
    open_at_press: Option<usize>,
}

/// What the closures of one frame need: the state, the ids of the menus and the app's callbacks.
#[derive(Clone)]
struct Bar {
    state: Entity<BarState>,
    values: Rc<Vec<SharedString>>,
    triggers: Rc<Vec<FocusHandle>>,
    controlled: bool,
    on_value_change: Option<ValueChange>,
}

impl Bar {
    fn open_index(&self, cx: &App) -> Option<usize> {
        let open = self.state.read(cx).open.clone()?;

        self.values.iter().position(|value| *value == open)
    }

    /// The user opens, switches or closes a menu. The menu takes focus when it opens.
    fn set_open(&self, index: Option<usize>, start: Start, window: &mut Window, cx: &mut App) {
        let next = index.map(|index| self.values[index].clone());

        if self.state.read(cx).open == next {
            return;
        }

        self.state.update(cx, |state, cx| {
            if !self.controlled {
                state.open = next.clone();
            }
            state.start = start;
            state.focus_pending = index.is_some();
            if let Some(index) = index {
                state.current = index;
            }
            cx.notify();
        });

        if let Some(handler) = &self.on_value_change {
            handler(next, window, cx);
        }
    }

    fn close_to_trigger(&self, index: usize, window: &mut Window, cx: &mut App) {
        self.set_open(None, Start::None, window, cx);
        self.focus_trigger(index, window, cx);
    }

    fn focus_trigger(&self, index: usize, window: &mut Window, cx: &mut App) {
        self.state.update(cx, |state, cx| {
            state.current = index;
            cx.notify();
        });
        self.triggers[index].focus(window, cx);
    }
}

fn neighbour(key: &str, from: usize, count: usize) -> usize {
    match key {
        "right" => (from + 1) % count,
        "left" => (from + count - 1) % count,
        "home" => 0,
        _ => count - 1,
    }
}

/// A row of menus such as File, Edit and View, for desktop-style apps. Left and Right move
/// between the names, and between the open menus; Down, Up, Enter or Space opens a menu on its
/// first or last row. Only the first name is in the tab order. Moving focus out of the bar closes
/// the open menu without taking the focus back.
#[derive(IntoElement)]
pub struct Menubar {
    id: ElementId,
    default_value: Option<SharedString>,
    label: Option<SharedString>,
    menus: Vec<MenubarMenu>,
    on_value_change: Option<ValueChange>,
    value: Option<Option<SharedString>>,
}

impl Menubar {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            default_value: None,
            label: None,
            menus: Vec::new(),
            on_value_change: None,
            value: None,
        }
    }

    /// The `value` of the menu that starts open.
    pub fn default_value(mut self, value: impl Into<SharedString>) -> Self {
        self.default_value = Some(value.into());
        self
    }

    /// Names the bar for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn menu(mut self, menu: MenubarMenu) -> Self {
        self.menus.push(menu);
        self
    }

    /// Runs when the user opens, switches or closes a menu, with the `value` of the open menu
    /// or `None`.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(Option<SharedString>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// The app keeps the state: the `value` of the open menu, or `None` for none. Change it in
    /// `on_value_change`.
    pub fn value(mut self, value: Option<SharedString>) -> Self {
        self.value = Some(value);
        self
    }
}

impl RenderOnce for Menubar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let count = self.menus.len();
        let values = Rc::new(
            self.menus
                .iter()
                .enumerate()
                .map(|(index, menu)| {
                    menu.value
                        .clone()
                        .unwrap_or_else(|| index.to_string().into())
                })
                .collect::<Vec<_>>(),
        );
        let default_value = self.default_value;
        let state = window.use_keyed_state((self.id.clone(), "state"), cx, |_, _| BarState {
            open: default_value,
            current: 0,
            start: Start::None,
            focus_pending: false,
            open_at_press: None,
        });
        let triggers = Rc::new(
            (0..count)
                .map(|index| {
                    window
                        .use_keyed_state(
                            (self.id.clone(), format!("trigger-{index}")),
                            cx,
                            |_, cx| cx.focus_handle(),
                        )
                        .read(cx)
                        .clone()
                })
                .collect::<Vec<_>>(),
        );
        let panels = (0..count)
            .map(|index| {
                window
                    .use_keyed_state((self.id.clone(), format!("panel-{index}")), cx, |_, cx| {
                        cx.focus_handle()
                    })
                    .read(cx)
                    .clone()
            })
            .collect::<Vec<_>>();

        if let Some(value) = &self.value {
            state.update(cx, |state, _| state.open = value.clone());
        }

        let bar = Bar {
            state,
            values,
            triggers,
            controlled: self.value.is_some(),
            on_value_change: self.on_value_change,
        };
        let open = bar.open_index(cx);
        let (current, start) = {
            let state = bar.state.read(cx);

            (state.current.min(count.saturating_sub(1)), state.start)
        };
        let theme = cx.theme();
        let colors = theme.colors.clone();
        let density = theme.density;
        let keyboard = crate::shared::keyboard_focus(window, cx);

        let cells = self
            .menus
            .into_iter()
            .enumerate()
            .map(|(index, menu)| {
                let is_open = open == Some(index);
                let focused = bar.triggers[index].is_focused(window);
                let press = bar.clone();
                let hover = bar.clone();
                let keys = bar.clone();
                let fade = Fade::new((self.id.clone(), format!("fade-{index}")), window, cx);
                let rest = Tint {
                    background: if is_open {
                        colors.surface_pressed
                    } else {
                        colors.bg
                    },
                    border: transparent_black(),
                    text: colors.ink,
                };
                let hovered = Tint {
                    background: colors.surface_hover,
                    ..rest
                };
                let trigger = div()
                    .id((self.id.clone(), format!("name-{index}")))
                    .role(Role::MenuItem)
                    .aria_label(menu.label.clone())
                    .aria_expanded(is_open)
                    .track_focus(&bar.triggers[index].clone().tab_stop(index == current))
                    .relative()
                    .flex()
                    .items_center()
                    .h(density.control_height())
                    .px(density.control_padding())
                    .font_family(tokens::FONT_SANS)
                    .font_weight(FontWeight::MEDIUM)
                    .text_size(density.text_size())
                    .line_height(density.text_size())
                    .cursor_pointer()
                    .on_click(move |_, window, cx| {
                        let was_open = press.state.read(cx).open_at_press == Some(index);
                        let next = if was_open { None } else { Some(index) };

                        press.set_open(next, Start::None, window, cx);
                        if next.is_none() {
                            press.focus_trigger(index, window, cx);
                        }
                    })
                    .on_key_down(move |event, window, cx| {
                        let from = match event.keystroke.key.as_str() {
                            "down" | "enter" | "space" => Start::First,
                            "up" => Start::Last,
                            _ => return,
                        };

                        keys.set_open(Some(index), from, window, cx);
                        cx.stop_propagation();
                    })
                    .child(menu.label.clone())
                    .when(focused && keyboard, |trigger| {
                        trigger.child(
                            div()
                                .absolute()
                                .inset_0()
                                .border_2()
                                .border_color(colors.focus),
                        )
                    });
                let trigger = fade.track_with(trigger, move |hovered, window, cx| {
                    let other = hover.open_index(cx).is_some_and(|open| open != index);

                    if hovered && other {
                        hover.set_open(Some(index), Start::None, window, cx);
                    }
                });
                let trigger = fade.tint(trigger, [rest, hovered, hovered]);

                let mut cell = Popup::new((self.id.clone(), format!("menu-{index}")), trigger)
                    .anchor(gpui::Anchor::TopLeft)
                    .offset(px(1.0))
                    .when(index > 0, |cell| {
                        cell.border_l_1().border_color(colors.line)
                    })
                    .capture_any_mouse_down({
                        let bar = bar.clone();

                        move |_, _, cx| {
                            let open = bar.open_index(cx);

                            bar.state.update(cx, |state, _| state.open_at_press = open);
                        }
                    });

                if is_open {
                    let focus = panels[index].clone();
                    let close = bar.clone();
                    let outside = bar.clone();
                    let blur = bar.clone();

                    if bar.state.read(cx).focus_pending {
                        let target = focus.clone();

                        bar.state.update(cx, |state, _| state.focus_pending = false);
                        window.defer(cx, move |window, cx| target.focus(window, cx));
                    }

                    cell = cell.content(
                        MenuPanel::new(
                            (self.id.clone(), format!("list-{index}")),
                            &focus,
                            Rc::new(menu.items),
                            move |window, cx| close.close_to_trigger(index, window, cx),
                        )
                        .label(Some(menu.label))
                        .start(start)
                        .min_width(px(232.0))
                        .shortcut_gap(tokens::SPACE_6)
                        .on_blur(move |window, cx| {
                            if blur.open_index(cx) == Some(index) {
                                blur.set_open(None, Start::None, window, cx);
                            }
                        })
                        .on_outside(move |window, cx| {
                            let outside = outside.clone();

                            window.defer(cx, move |window, cx| {
                                if outside.open_index(cx) == Some(index) {
                                    outside.set_open(None, Start::None, window, cx);
                                }
                            });
                        }),
                    );
                }

                cell
            })
            .collect::<Vec<_>>();

        let keys = bar.clone();

        div()
            .id(self.id)
            .role(Role::MenuBar)
            .when_some(self.label, |element, label| element.aria_label(label))
            .flex()
            .items_stretch()
            .border_1()
            .border_color(colors.line)
            .bg(colors.bg)
            .on_key_down(move |event, window, cx| {
                let key = event.keystroke.key.as_str();

                if !matches!(key, "left" | "right" | "home" | "end") || count == 0 {
                    return;
                }

                let open = keys.open_index(cx);
                let focused = keys
                    .triggers
                    .iter()
                    .position(|focus| focus.is_focused(window));
                let Some(from) = open.or(focused) else {
                    return;
                };
                let target = neighbour(key, from, count);

                if open.is_some() {
                    keys.set_open(Some(target), Start::First, window, cx);
                } else {
                    keys.focus_trigger(target, window, cx);
                }

                cx.stop_propagation();
            })
            .children(cells)
    }
}
