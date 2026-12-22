//! `Menu`, its rows and the keyboard-driven panel it shares with `Menubar`.

use super::ActionTone;
use super::icon::Icon;
use super::motion::{Enter, animate_child};
use super::open::{OpenHandle, OpenProps, open_state_api};
use super::popover::Align;
use super::popup::Popup;
use super::typography::Shortcut;
use crate::icon_name::IconName;
use crate::shared::{dismissable, floating, focus_ring};
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnchoredPositionMode, AnyElement, App, AppContext, ElementId, Entity, FocusHandle,
    InteractiveElement, IntoElement, KeyDownEvent, MouseButton, Pixels, Point, RenderOnce, Role,
    SharedString, Window, anchored, deferred, div, prelude::*, px,
};
use gpui_base::{A11yDisabledExt, POPUP_PRIORITY};
use std::cell::Cell;
use std::rc::Rc;
use std::time::{Duration, Instant};

const TYPEAHEAD_RESET: Duration = Duration::from_millis(700);

type Select = Rc<dyn Fn(&mut Window, &mut App)>;

/// Which row a menu highlights when it opens.
#[derive(Clone, Copy, Default, Eq, PartialEq)]
pub(crate) enum Start {
    #[default]
    None,
    First,
    Last,
}

#[derive(Clone)]
enum Kind {
    Action,
    Label,
    Separator,
}

/// A row of a menu: an action, a muted label for the group below it or a separator.
#[derive(Clone)]
pub struct MenuItem {
    kind: Kind,
    label: SharedString,
    disabled: bool,
    icon: Option<IconName>,
    on_select: Option<Select>,
    shortcut: Option<SharedString>,
    tone: ActionTone,
}

impl MenuItem {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            kind: Kind::Action,
            label: label.into(),
            disabled: false,
            icon: None,
            on_select: None,
            shortcut: None,
            tone: ActionTone::default(),
        }
    }

    /// Returns a muted heading for the rows below it. It cannot be selected.
    pub fn label(label: impl Into<SharedString>) -> Self {
        Self {
            kind: Kind::Label,
            ..Self::new(label)
        }
    }

    pub fn separator() -> Self {
        Self {
            kind: Kind::Separator,
            ..Self::new("")
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Runs after a click, or Enter or Space on the highlighted row. The menu closes after it.
    pub fn on_select(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_select = Some(Rc::new(handler));
        self
    }

    /// Sets the keys that run this action elsewhere, shown on the right. It does not bind them.
    pub fn shortcut(mut self, shortcut: impl Into<SharedString>) -> Self {
        self.shortcut = Some(shortcut.into());
        self
    }

    /// `Danger` is for actions that cannot be undone. Put them last, after a separator.
    pub fn tone(mut self, tone: ActionTone) -> Self {
        self.tone = tone;
        self
    }

    fn is_selectable(&self) -> bool {
        matches!(self.kind, Kind::Action) && !self.disabled
    }
}

struct Nav {
    active: Option<usize>,
    typed: String,
    typed_at: Option<Instant>,
}

fn first_selectable(items: &[MenuItem]) -> Option<usize> {
    items.iter().position(MenuItem::is_selectable)
}

fn step(items: &[MenuItem], from: Option<usize>, forward: bool) -> Option<usize> {
    let count = items.len();

    (1..=count)
        .map(|offset| match (from, forward) {
            (Some(from), true) => (from + offset) % count,
            (Some(from), false) => (from + count - offset % count) % count,
            (None, true) => offset - 1,
            (None, false) => count - offset,
        })
        .find(|&index| items[index].is_selectable())
}

fn matching(items: &[MenuItem], typed: &str, from: usize) -> Option<usize> {
    let count = items.len();

    (0..count)
        .map(|offset| (from + offset) % count)
        .find(|&index| {
            items[index].is_selectable() && items[index].label.to_lowercase().starts_with(typed)
        })
}

/// The list of rows of a floating layer, driven from the keyboard: the panel keeps the focus and
/// highlights a row, as a listbox does.
#[derive(IntoElement)]
pub(crate) struct MenuPanel {
    id: ElementId,
    focus: FocusHandle,
    items: Rc<Vec<MenuItem>>,
    label: Option<SharedString>,
    start: Start,
    min_width: Pixels,
    shortcut_gap: Pixels,
    on_dismiss: Select,
    on_outside: Option<Select>,
    on_blur: Option<Select>,
}

impl MenuPanel {
    pub fn new(
        id: impl Into<ElementId>,
        focus: &FocusHandle,
        items: Rc<Vec<MenuItem>>,
        on_dismiss: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        Self {
            id: id.into(),
            focus: focus.clone(),
            items,
            label: None,
            start: Start::None,
            min_width: px(180.0),
            shortcut_gap: px(0.0),
            on_dismiss: Rc::new(on_dismiss),
            on_outside: None,
            on_blur: None,
        }
    }

    pub fn label(mut self, label: Option<SharedString>) -> Self {
        self.label = label;
        self
    }

    /// Highlights a row at first, for a menu the user opened.
    pub fn start(mut self, start: Start) -> Self {
        self.start = start;
        self
    }

    /// Runs on a press outside the panel.
    pub fn on_outside(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_outside = Some(Rc::new(handler));
        self
    }

    /// Runs when the focus leaves the panel for another element. It must not take the focus back.
    pub fn on_blur(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_blur = Some(Rc::new(handler));
        self
    }

    pub fn min_width(mut self, min_width: Pixels) -> Self {
        self.min_width = min_width;
        self
    }

    pub fn shortcut_gap(mut self, gap: Pixels) -> Self {
        self.shortcut_gap = gap;
        self
    }
}

fn select(
    nav: &Entity<Nav>,
    items: &[MenuItem],
    index: usize,
    on_dismiss: &Select,
    window: &mut Window,
    cx: &mut App,
) {
    let Some(item) = items.get(index).filter(|item| item.is_selectable()) else {
        return;
    };

    nav.update(cx, |nav, _| nav.active = Some(index));
    on_dismiss(window, cx);

    if let Some(on_select) = &item.on_select {
        on_select(window, cx);
    }
}

fn move_active(nav: &Entity<Nav>, active: Option<usize>, cx: &mut App) {
    nav.update(cx, |nav, cx| {
        nav.active = active;
        cx.notify();
    });
}

impl RenderOnce for MenuPanel {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let items = self.items.clone();
        let start = self.start;
        let nav = window.use_keyed_state((self.id.clone(), "nav"), cx, |_, _| Nav {
            active: match start {
                Start::None => None,
                Start::First => first_selectable(&items),
                Start::Last => step(&items, None, false),
            },
            typed: String::new(),
            typed_at: None,
        });
        let theme = cx.theme();
        let colors = theme.colors.clone();
        let density = theme.density;
        let active = nav.read(cx).active;
        let shows_focus =
            self.focus.contains_focused(window, cx) && crate::shared::keyboard_focus(window, cx);
        let on_dismiss = self.on_dismiss.clone();

        if let Some(blur) = self.on_blur.clone() {
            let focus = self.focus.clone();

            window.use_keyed_state((self.id.clone(), "blur"), cx, |window, cx| {
                window.on_focus_out(&focus, cx, move |_, window, cx| blur(window, cx))
            });
        }

        let rows = self
            .items
            .iter()
            .enumerate()
            .map(|(index, item)| match item.kind {
                Kind::Separator => div()
                    .h(px(1.0))
                    .w_full()
                    .flex_none()
                    .bg(colors.line)
                    .into_any_element(),
                Kind::Label => div()
                    .w_full()
                    .flex_none()
                    .pt(px(8.0))
                    .pb(px(4.0))
                    .px(density.control_padding())
                    .text_size(px(12.0))
                    .line_height(px(16.0))
                    .text_color(colors.ink_muted)
                    .child(item.label.clone())
                    .into_any_element(),
                Kind::Action => {
                    let is_active = active == Some(index) && !item.disabled;
                    let text = match (item.disabled, item.tone) {
                        (true, _) => colors.ink_subtle,
                        (false, ActionTone::Danger) => colors.danger,
                        (false, ActionTone::Neutral) => colors.ink,
                    };
                    let icon_color = match (item.disabled, item.tone) {
                        (true, _) => colors.ink_subtle,
                        (false, ActionTone::Danger) => colors.danger,
                        (false, ActionTone::Neutral) => colors.ink_muted,
                    };
                    let items = self.items.clone();
                    let nav_hover = nav.clone();
                    let nav_click = nav.clone();
                    let on_dismiss = on_dismiss.clone();

                    div()
                        .id((self.id.clone(), format!("item-{index}")))
                        .role(Role::MenuItem)
                        .aria_label(item.label.clone())
                        .relative()
                        .flex()
                        .flex_none()
                        .items_center()
                        .gap(tokens::SPACE_2)
                        .w_full()
                        .h(density.control_height())
                        .px(density.control_padding())
                        .bg(if is_active {
                            colors.surface_hover
                        } else {
                            colors.bg
                        })
                        .text_color(text)
                        .text_size(density.text_size())
                        .line_height(density.text_size())
                        .whitespace_nowrap()
                        .when(!item.disabled, |row| {
                            row.cursor_pointer()
                                .on_hover(move |hovered, _, cx| {
                                    if *hovered {
                                        move_active(&nav_hover, Some(index), cx);
                                    }
                                })
                                .on_click(move |_, window, cx| {
                                    select(&nav_click, &items, index, &on_dismiss, window, cx)
                                })
                        })
                        .when(item.disabled, |row| {
                            row.cursor(gpui::CursorStyle::OperationNotAllowed)
                        })
                        .when_some(item.icon, |row, icon| {
                            row.child(div().text_color(icon_color).child(Icon::new(icon)))
                        })
                        .child(div().flex_1().child(item.label.clone()))
                        .when_some(item.shortcut.clone(), |row, shortcut| {
                            row.child(div().ml(self.shortcut_gap).child(Shortcut::new(shortcut)))
                        })
                        .when(is_active && shows_focus, |row| {
                            row.child(focus_ring(px(0.0), cx))
                        })
                        .a11y_disabled(item.disabled)
                        .into_any_element()
                }
            })
            .collect::<Vec<_>>();

        let items = self.items.clone();
        let key_nav = nav.clone();

        let panel = match self.on_outside.clone() {
            Some(outside) => dismissable(cx, move |window, cx| outside(window, cx)),
            None => floating(cx),
        };

        panel
            .id(self.id.clone())
            .role(Role::Menu)
            .when_some(self.label.clone(), |panel, label| panel.aria_label(label))
            .track_focus(&self.focus)
            // A right-click in the panel is not for the context area around the menu.
            .on_mouse_down(MouseButton::Right, |_, _, cx| cx.stop_propagation())
            .flex()
            .flex_col()
            .min_w(self.min_width)
            .text_size(density.text_size())
            .on_key_down(move |event, window, cx| {
                let keystroke = &event.keystroke;
                let active = key_nav.read(cx).active.filter(|&index| index < items.len());
                let target = match keystroke.key.as_str() {
                    "down" => Some(step(&items, active, true)),
                    "up" => Some(step(&items, active, false)),
                    "home" => Some(first_selectable(&items)),
                    "end" => Some(step(&items, None, false)),
                    "enter" | "space" => {
                        if let Some(index) = active {
                            select(&key_nav, &items, index, &on_dismiss, window, cx);
                        }
                        cx.stop_propagation();

                        return;
                    }
                    "escape" => {
                        on_dismiss(window, cx);
                        cx.stop_propagation();

                        return;
                    }
                    "tab" => {
                        on_dismiss(window, cx);

                        return;
                    }
                    _ => None,
                };

                if let Some(target) = target {
                    move_active(&key_nav, target.or(active), cx);
                    cx.stop_propagation();

                    return;
                }

                let typed = keystroke.key_char.as_deref().filter(|text| {
                    !keystroke.modifiers.control
                        && !keystroke.modifiers.platform
                        && text
                            .chars()
                            .all(|ch| !ch.is_whitespace() && !ch.is_control())
                });

                if let Some(text) = typed {
                    let now = Instant::now();
                    let found = key_nav.update(cx, |nav, _| {
                        let fresh = nav
                            .typed_at
                            .is_none_or(|at| now.duration_since(at) > TYPEAHEAD_RESET);

                        if fresh {
                            nav.typed.clear();
                        }

                        nav.typed.push_str(&text.to_lowercase());
                        nav.typed_at = Some(now);

                        let from = match (nav.typed.chars().count(), nav.active) {
                            (1, Some(active)) => active + 1,
                            (_, Some(active)) => active,
                            (_, None) => 0,
                        };

                        matching(&items, &nav.typed, from % items.len().max(1))
                    });

                    if let Some(found) = found {
                        move_active(&key_nav, Some(found), cx);
                    }
                }

                // The context keys are not for the area around the menu. Other keys keep
                // bubbling: `Menubar` switches menus with the arrows.
                if matches!(keystroke.key.as_str(), "f10" | "menu") {
                    cx.stop_propagation();
                }
            })
            .children(rows)
    }
}

#[derive(Clone, Copy, Default)]
struct Spot {
    /// Window coordinates. Without one the menu opens at its trigger, or where it sits.
    at: Option<Point<Pixels>>,
    /// Each opening gets a new panel id, so its keyboard state starts again even when it opens
    /// again in the frame it closed.
    opens: usize,
}

/// Opens and closes a [`Menu`] from code, at its trigger or at a point. Make one with
/// [`MenuHandle::new`], give it to the menu with `.handle(...)` and to a [`MenuContext`] element.
#[derive(Clone)]
pub struct MenuHandle {
    open: OpenHandle,
    spot: Entity<Spot>,
    /// Set by a right-click that moves an open menu, so the press that follows does not close it.
    moved: Rc<Cell<bool>>,
}

impl MenuHandle {
    pub fn new(cx: &mut App) -> Self {
        Self {
            open: OpenHandle::new(cx),
            spot: cx.new(|_| Spot::default()),
            moved: Rc::default(),
        }
    }

    /// Opens the menu at its trigger and moves focus into it. A menu without a trigger opens at
    /// the top left corner of where it sits. An open menu opens again.
    pub fn open(&self, window: &mut Window, cx: &mut App) {
        self.reopen(None, false, window, cx);
    }

    /// Opens the menu with its corner at a point, in window coordinates. It flips and shifts to
    /// stay inside the window. An open menu moves.
    pub fn open_at(&self, at: Point<Pixels>, window: &mut Window, cx: &mut App) {
        self.reopen(Some(at), false, window, cx);
    }

    /// Closes the menu and returns focus to where it was, when it was inside the menu.
    pub fn close(&self, window: &mut Window, cx: &mut App) {
        self.open.close(window, cx);
    }

    pub fn is_open(&self, cx: &App) -> bool {
        self.open.is_open(cx)
    }

    fn reopen(&self, at: Option<Point<Pixels>>, press: bool, window: &mut Window, cx: &mut App) {
        // The open panel also sees the right-click that moves it as a press outside.
        let was_open = self.open.is_open(cx);

        self.moved.set(press && was_open);
        self.spot.update(cx, |spot, _| {
            spot.at = at;
            spot.opens += 1;
        });

        // An open menu moves without closing, so `on_close` and `on_open` do not run.
        if !was_open {
            self.open.open(window, cx);
        }
    }
}

/// Makes any element open a [`Menu`] as a context menu: a right-click opens it at the pointer,
/// and Shift+F10, the Menu key and, on macOS, Ctrl+Return open it where the menu sits, with the
/// first row marked. The element must be able to take focus for the keys to reach it.
///
/// Put the menu as the first child of the element so it opens at the element's top left corner:
/// GPUI does not tell a component the bounds of the element that has focus. Offer the same
/// actions somewhere visible too: a right-click is hidden on touch.
pub trait MenuContext: InteractiveElement + Sized {
    fn menu_context(self, handle: &MenuHandle) -> Self {
        let pointer = handle.clone();
        let keys = handle.clone();

        self.on_mouse_down(MouseButton::Right, move |event, window, cx| {
            pointer.reopen(Some(event.position), true, window, cx);
            cx.stop_propagation();
        })
        .on_key_down(move |event: &KeyDownEvent, window, cx| {
            let keystroke = &event.keystroke;
            let modifiers = keystroke.modifiers;
            let only = |shift: bool, control: bool| {
                modifiers.shift == shift
                    && modifiers.control == control
                    && !modifiers.alt
                    && !modifiers.platform
            };
            let shift_f10 = keystroke.key == "f10" && only(true, false);
            let control_return =
                cfg!(target_os = "macos") && keystroke.key == "enter" && only(false, true);

            if !shift_f10 && !control_return && keystroke.key != "menu" {
                return;
            }

            keys.reopen(None, false, window, cx);
            cx.stop_propagation();
        })
    }
}

impl<T: InteractiveElement> MenuContext for T {}

/// A list of actions that opens under a trigger, at a point, or both. With a trigger, Enter,
/// Space or Down on it opens the menu; arrows, Home, End and typing move the highlight; Enter
/// runs the row; Esc closes it and focus returns to the trigger. Moving focus to another element
/// closes it without taking the focus back.
///
/// Without a trigger it opens only through its [`MenuHandle`], for a context menu (see
/// [`MenuContext`]). Opened with the mouse it marks no row until an arrow key, like native menus.
#[derive(IntoElement)]
pub struct Menu {
    id: ElementId,
    align: Align,
    handle: Option<MenuHandle>,
    items: Vec<MenuItem>,
    label: Option<SharedString>,
    open: OpenProps,
    trigger: Option<AnyElement>,
}

impl Menu {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            align: Align::default(),
            handle: None,
            items: Vec::new(),
            label: None,
            open: OpenProps::default(),
            trigger: None,
        }
    }

    /// The element that opens the menu. Without one, the menu opens only through `open` or its
    /// handle.
    pub fn trigger(mut self, trigger: impl IntoElement) -> Self {
        self.trigger = Some(trigger.into_any_element());
        self
    }

    pub fn align(mut self, align: Align) -> Self {
        self.align = align;
        self
    }

    pub fn items(mut self, items: impl IntoIterator<Item = MenuItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Names the menu for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Lets the app open and close it from code, also at a point.
    pub fn handle(mut self, handle: &MenuHandle) -> Self {
        self.open.handle = Some(handle.open.clone());
        self.handle = Some(handle.clone());
        self
    }

    open_state_api!(open);
}

impl RenderOnce for Menu {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let spot = match &self.handle {
            Some(handle) => handle.spot.clone(),
            None => window.use_keyed_state((self.id.clone(), "spot"), cx, |_, _| Spot::default()),
        };
        let moved = match &self.handle {
            Some(handle) => handle.moved.clone(),
            None => window
                .use_keyed_state((self.id.clone(), "moved"), cx, |_, _| Rc::new(Cell::new(false)))
                .read(cx)
                .clone(),
        };
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let is_open = layer.is_open(cx);
        let Spot { at, opens } = *spot.read(cx);

        let note = layer.clone();
        let press = layer.clone();
        let press_spot = spot.clone();
        let keys = layer.clone();
        let keys_spot = spot.clone();
        let keys_focus = focus.clone();
        let popup = self.trigger.map(|trigger| {
            Popup::new(self.id.clone(), trigger)
                .anchor(self.align.below())
                .offset(px(4.0))
                .capture_any_mouse_down(move |_, _, cx| note.note_press(cx))
                .on_click(move |_, window, cx| {
                    press_spot.update(cx, |spot, _| spot.at = None);
                    press.click_trigger(window, cx)
                })
                .on_key_down(move |event, window, cx| {
                    if keys_focus.contains_focused(window, cx) {
                        return;
                    }

                    if matches!(event.keystroke.key.as_str(), "down" | "enter" | "space")
                        && !keys.is_open(cx)
                    {
                        keys_spot.update(cx, |spot, _| spot.at = None);
                        keys.set(true, window, cx);
                        cx.stop_propagation();
                    }
                })
        });
        // Without a trigger, a zero size box at the top left corner of its parent.
        let base = div()
            .id(self.id.clone())
            .absolute()
            .top_0()
            .left_0()
            .size_0();

        if !is_open {
            return match popup {
                Some(popup) => popup.into_any_element(),
                None => base.into_any_element(),
            };
        }

        // A menu that started open does not take the focus, so a preview keeps it.
        let start = if !layer.opened_by_user(cx) {
            layer.take_focus(cx);

            Start::None
        } else if window.last_input_was_keyboard() {
            Start::First
        } else {
            // Like native menus, a menu opened with the mouse marks no item until an arrow key.
            Start::None
        };

        layer.attach(&self.id, &focus, None, window, cx);

        let close = layer.clone();
        let outside = layer.clone();
        let panel = MenuPanel::new(
            (
                self.id.clone(),
                SharedString::from(format!("menu-{opens}")),
            ),
            &focus,
            Rc::new(self.items),
            move |window, cx| close.set(false, window, cx),
        )
        .label(self.label)
        .start(start)
        .on_outside(move |window, cx| {
            if !moved.replace(false) {
                outside.set(false, window, cx);
            }
        });

        if at.is_none()
            && let Some(popup) = popup
        {
            return popup.content(panel).into_any_element();
        }

        let (mode, position) = match at {
            Some(at) => (AnchoredPositionMode::Window, at),
            None => (AnchoredPositionMode::Local, Point::default()),
        };
        let floating = div().absolute().top_0().left_0().child(
            deferred(
                anchored()
                    .position_mode(mode)
                    .position(position)
                    .snap_to_window_with_margin(px(8.0))
                    .child(animate_child(
                        panel,
                        (self.id.clone(), "enter"),
                        Enter::POP,
                        cx,
                    )),
            )
            .with_priority(POPUP_PRIORITY),
        );

        match popup {
            Some(popup) => div()
                .relative()
                .child(popup)
                .child(floating)
                .into_any_element(),
            None => base.child(floating).into_any_element(),
        }
    }
}
