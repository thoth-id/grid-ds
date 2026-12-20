use super::icon::Icon;
use super::popover::Align;
use super::popup::Popup;
use crate::icon_name::IconName;
use crate::shared::{Fade, Tint, caret, dismissable, focus_ring};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, ClickEvent, ElementId, Entity, FocusHandle, FontWeight, IntoElement, RenderOnce, Role,
    SharedString, Task, Window, div, prelude::*, px, transparent_black,
};
use std::rc::Rc;
use std::time::Duration;

const OPEN_DELAY: Duration = Duration::from_millis(100);
const CLOSE_DELAY: Duration = Duration::from_millis(150);
const COLUMN_WIDTH: f32 = 248.0;

type ClickHandler = Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>;
type Select = Rc<dyn Fn(&mut Window, &mut App)>;
type ValueChange = Rc<dyn Fn(Option<SharedString>, &mut Window, &mut App)>;

/// A link in the panel of a [`NavigationItem`], with a short description.
#[derive(Clone)]
pub struct NavigationLink {
    active: bool,
    description: Option<SharedString>,
    href: Option<SharedString>,
    icon: Option<IconName>,
    label: SharedString,
    on_select: Option<Select>,
}

impl NavigationLink {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            active: false,
            description: None,
            href: None,
            icon: None,
            label: label.into(),
            on_select: None,
        }
    }

    /// Marks the current page with `surface`.
    pub fn active(mut self, active: bool) -> Self {
        self.active = active;
        self
    }

    /// One short sentence under the title.
    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    /// Opens the address in the browser on click.
    pub fn href(mut self, href: impl Into<SharedString>) -> Self {
        self.href = Some(href.into());
        self
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Runs on click, and on Enter on the highlighted link. The panel closes after it.
    pub fn on_select(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_select = Some(Rc::new(handler));
        self
    }
}

/// An entry of a [`NavigationMenu`]: a link to a page, or, with `links`, a name that opens a
/// square panel of links.
pub struct NavigationItem {
    active: bool,
    align: Align,
    columns: Option<usize>,
    href: Option<SharedString>,
    label: SharedString,
    links: Option<Vec<NavigationLink>>,
    on_click: Option<ClickHandler>,
    value: Option<SharedString>,
}

impl NavigationItem {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            active: false,
            align: Align::default(),
            columns: None,
            href: None,
            label: label.into(),
            links: None,
            on_click: None,
            value: None,
        }
    }

    /// Marks the current page with a 2px underline. For an item without links.
    pub fn active(mut self, active: bool) -> Self {
        self.active = active;
        self
    }

    /// Sets which edge of the item the panel lines up with. Default `Start`.
    pub fn align(mut self, align: Align) -> Self {
        self.align = align;
        self
    }

    /// Sets the columns of the panel, 1 or 2. Default 2 for more than three links.
    pub fn columns(mut self, columns: usize) -> Self {
        self.columns = Some(columns.clamp(1, 2));
        self
    }

    /// Opens the address in the browser on click. For an item without links.
    pub fn href(mut self, href: impl Into<SharedString>) -> Self {
        self.href = Some(href.into());
        self
    }

    /// Makes the item open a panel of these links.
    pub fn links(mut self, links: impl IntoIterator<Item = NavigationLink>) -> Self {
        self.links.get_or_insert_with(Vec::new).extend(links);
        self
    }

    /// Runs on click. For an item without links.
    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_click = Some(Rc::new(handler));
        self
    }

    /// Sets a stable id for `NavigationMenu::value`. Defaults to the index as text.
    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = Some(value.into());
        self
    }

    fn column_count(&self) -> usize {
        match (&self.links, self.columns) {
            (_, Some(columns)) => columns,
            (Some(links), None) if links.len() > 3 => 2,
            _ => 1,
        }
    }
}

struct State {
    open: Option<SharedString>,
    /// The link highlighted in the open panel.
    active: Option<usize>,
    focus_pending: bool,
    open_at_press: Option<usize>,
    pinned_at_press: bool,
    /// A panel that a click or the keyboard opened stays until it is closed, however the pointer
    /// moves.
    pinned: bool,
    timer: Option<Task<()>>,
}

/// What the closures of one frame need: the state, the ids of the items and the app's callbacks.
#[derive(Clone)]
struct Menu {
    state: Entity<State>,
    values: Rc<Vec<SharedString>>,
    has_links: Rc<Vec<bool>>,
    tops: Rc<Vec<FocusHandle>>,
    panels: Rc<Vec<FocusHandle>>,
    controlled: bool,
    on_value_change: Option<ValueChange>,
}

impl Menu {
    fn open_index(&self, cx: &App) -> Option<usize> {
        let open = self.state.read(cx).open.clone()?;

        self.values.iter().position(|value| *value == open)
    }

    fn set_open(&self, index: Option<usize>, focus: bool, window: &mut Window, cx: &mut App) {
        let next = index.map(|index| self.values[index].clone());

        if self.state.read(cx).open == next {
            return;
        }

        self.state.update(cx, |state, cx| {
            if !self.controlled {
                state.open = next.clone();
            }
            state.active = focus.then_some(0);
            state.focus_pending = focus && index.is_some();
            cx.notify();
        });

        if let Some(handler) = &self.on_value_change {
            handler(next, window, cx);
        }
    }

    fn close(&self, window: &mut Window, cx: &mut App) {
        self.state.update(cx, |state, _| {
            state.pinned = false;
            state.timer = None;
        });
        self.set_open(None, false, window, cx);
    }

    fn close_to_top(&self, index: usize, window: &mut Window, cx: &mut App) {
        self.close(window, cx);
        self.tops[index].focus(window, cx);
    }

    /// Moves focus into the open panel and highlights its first link.
    fn focus_panel(&self, index: usize, window: &mut Window, cx: &mut App) {
        self.state.update(cx, |state, cx| {
            state.active = Some(0);
            cx.notify();
        });
        self.panels[index].focus(window, cx);
    }

    fn cancel_timer(&self, cx: &mut App) {
        self.state.update(cx, |state, _| state.timer = None);
    }

    /// Opens or closes after `delay`, unless something replaces the change first.
    fn after(&self, index: Option<usize>, delay: Duration, window: &mut Window, cx: &mut App) {
        let menu = self.clone();
        let task = window.spawn(cx, async move |cx| {
            cx.background_executor().timer(delay).await;
            cx.update(|window, cx| match index {
                Some(index) => menu.set_open(Some(index), false, window, cx),
                None => menu.close(window, cx),
            })
            .ok();
        });

        self.state.update(cx, |state, _| state.timer = Some(task));
    }

    fn hover(&self, index: usize, hovered: bool, window: &mut Window, cx: &mut App) {
        let open = self.open_index(cx);
        let pinned = self.state.read(cx).pinned;

        if hovered && self.has_links[index] {
            if open.is_some_and(|open| open != index) {
                self.cancel_timer(cx);
                self.set_open(Some(index), false, window, cx);
            } else if open != Some(index) {
                self.after(Some(index), OPEN_DELAY, window, cx);
            } else {
                self.cancel_timer(cx);
            }
        } else if hovered {
            if open.is_some() && !pinned {
                self.after(None, CLOSE_DELAY, window, cx);
            }
        } else if self.has_links[index] && !pinned {
            self.after(None, CLOSE_DELAY, window, cx);
        }
    }
}

/// The navigation of a site header: names that link to a page or open a square panel of links
/// with short descriptions. It is a desktop bar: on a phone show a menu button that opens a sheet.
///
/// Hovering a name opens its panel after 100ms and closes it 150ms after the pointer leaves; moving
/// to another name switches at once. A click keeps the panel open until the next click, Esc or a
/// click outside. Left, Right, Home and End move between the names, Down opens a panel on its first
/// link, the arrow keys move between the links, Enter follows one and Esc returns to the name.
#[derive(IntoElement)]
pub struct NavigationMenu {
    id: ElementId,
    default_value: Option<SharedString>,
    items: Vec<NavigationItem>,
    label: Option<SharedString>,
    on_value_change: Option<ValueChange>,
    value: Option<Option<SharedString>>,
}

impl NavigationMenu {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            default_value: None,
            items: Vec::new(),
            label: None,
            on_value_change: None,
            value: None,
        }
    }

    /// The `value` of the item whose panel starts open.
    pub fn default_value(mut self, value: impl Into<SharedString>) -> Self {
        self.default_value = Some(value.into());
        self
    }

    pub fn items(mut self, items: impl IntoIterator<Item = NavigationItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Names the navigation for screen readers. Default "Main".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Runs when the user opens, switches or closes a panel, with the `value` of the open item or
    /// `None`.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(Option<SharedString>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// The app keeps the state: the `value` of the open item, or `None` for none. Change it in
    /// `on_value_change`.
    pub fn value(mut self, value: Option<SharedString>) -> Self {
        self.value = Some(value);
        self
    }
}

fn follow(link: &NavigationLink, window: &mut Window, cx: &mut App) {
    if let Some(href) = &link.href {
        cx.open_url(href);
    }

    if let Some(on_select) = &link.on_select {
        on_select(window, cx);
    }
}

impl RenderOnce for NavigationMenu {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let count = self.items.len();
        let values = Rc::new(
            self.items
                .iter()
                .enumerate()
                .map(|(index, item)| {
                    item.value
                        .clone()
                        .unwrap_or_else(|| index.to_string().into())
                })
                .collect::<Vec<_>>(),
        );
        let has_links = Rc::new(
            self.items
                .iter()
                .map(|item| item.links.is_some())
                .collect::<Vec<_>>(),
        );
        let default_value = self.default_value;
        let state = window.use_keyed_state((self.id.clone(), "state"), cx, |_, _| State {
            open: default_value,
            active: None,
            focus_pending: false,
            open_at_press: None,
            pinned_at_press: false,
            pinned: false,
            timer: None,
        });
        let tops = Rc::new(
            (0..count)
                .map(|index| {
                    window
                        .use_keyed_state((self.id.clone(), format!("top-{index}")), cx, |_, cx| {
                            cx.focus_handle()
                        })
                        .read(cx)
                        .clone()
                })
                .collect::<Vec<_>>(),
        );
        let panels = Rc::new(
            (0..count)
                .map(|index| {
                    window
                        .use_keyed_state(
                            (self.id.clone(), format!("panel-{index}")),
                            cx,
                            |_, cx| cx.focus_handle(),
                        )
                        .read(cx)
                        .clone()
                })
                .collect::<Vec<_>>(),
        );

        if let Some(value) = &self.value {
            state.update(cx, |state, _| state.open = value.clone());
        }

        let menu = Menu {
            state,
            values,
            has_links,
            tops,
            panels: panels.clone(),
            controlled: self.value.is_some(),
            on_value_change: self.on_value_change,
        };
        let open = menu.open_index(cx);
        let label = self
            .label
            .unwrap_or_else(|| cx.text(Text::NavigationMenuLabel));
        let theme = cx.theme();
        let colors = theme.colors.clone();
        let density = theme.density;
        let keyboard = crate::shared::keyboard_focus(window, cx);

        let cells = self
            .items
            .into_iter()
            .enumerate()
            .map(|(index, item)| {
                let is_open = open == Some(index);
                let focused = menu.tops[index].is_focused(window);
                let columns = item.column_count();
                let press = menu.clone();
                let hover = menu.clone();
                let keys = menu.clone();
                let (href, on_click) = (item.href.clone(), item.on_click.clone());
                let is_menu = item.links.is_some();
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
                let hovered = if is_open {
                    rest
                } else {
                    Tint {
                        background: colors.surface_hover,
                        ..rest
                    }
                };
                let top = div()
                    .id((self.id.clone(), format!("name-{index}")))
                    .role(if is_menu { Role::Button } else { Role::Link })
                    .aria_label(item.label.clone())
                    .aria_expanded(is_open)
                    .track_focus(&menu.tops[index].clone().tab_stop(true))
                    .relative()
                    .flex()
                    .items_center()
                    .gap(tokens::SPACE_1)
                    .h(density.control_height())
                    .px(density.control_padding())
                    .font_family(tokens::FONT_SANS)
                    .font_weight(FontWeight::MEDIUM)
                    .text_size(density.text_size())
                    .line_height(density.text_size())
                    .cursor_pointer()
                    .on_click(move |event, window, cx| {
                        press.cancel_timer(cx);

                        if !is_menu {
                            if let Some(href) = &href {
                                cx.open_url(href);
                            }

                            if let Some(on_click) = &on_click {
                                on_click(event, window, cx);
                            }

                            return;
                        }

                        let (was_open, was_pinned) = {
                            let state = press.state.read(cx);

                            (state.open_at_press == Some(index), state.pinned_at_press)
                        };

                        if was_open && was_pinned {
                            press.close(window, cx);

                            return;
                        }

                        press.state.update(cx, |state, _| state.pinned = true);

                        if event.is_keyboard() && was_open {
                            press.focus_panel(index, window, cx);
                        } else {
                            press.set_open(Some(index), event.is_keyboard(), window, cx);
                        }
                    })
                    .on_key_down(move |event, window, cx| {
                        let key = event.keystroke.key.as_str();

                        if key == "escape" && keys.open_index(cx).is_some() {
                            keys.close_to_top(index, window, cx);
                            cx.stop_propagation();
                        } else if key == "tab" && keys.open_index(cx).is_some() {
                            keys.close(window, cx);
                        } else if key == "down" && is_menu {
                            keys.state.update(cx, |state, _| state.pinned = true);

                            if keys.open_index(cx) == Some(index) {
                                keys.focus_panel(index, window, cx);
                            } else {
                                keys.set_open(Some(index), true, window, cx);
                            }

                            cx.stop_propagation();
                        }
                    })
                    .child(item.label.clone())
                    .when(is_menu, |top| {
                        top.child(div().ml(px(-4.0)).child(caret(false, colors.ink_muted)))
                    })
                    .when(item.active && !is_menu, |top| {
                        top.child(
                            div()
                                .absolute()
                                .left_0()
                                .right_0()
                                .bottom_0()
                                .h(px(2.0))
                                .bg(colors.ink),
                        )
                    })
                    .when(focused && keyboard, |top| {
                        top.child(focus_ring(px(-1.0), cx))
                    });
                let top = fade.track_with(top, move |hovered, window, cx| {
                    hover.hover(index, hovered, window, cx)
                });
                let top = fade.tint(top, [rest, hovered, hovered]);

                let mut cell = Popup::new((self.id.clone(), format!("item-{index}")), top)
                    .anchor(item.align.below())
                    .offset(px(1.0))
                    .capture_any_mouse_down({
                        let menu = menu.clone();

                        move |_, _, cx| {
                            let open = menu.open_index(cx);

                            menu.state.update(cx, |state, _| {
                                state.open_at_press = open;
                                state.pinned_at_press = state.pinned;
                            });
                        }
                    });

                if let (true, Some(links)) = (is_open, item.links) {
                    if menu.state.read(cx).focus_pending {
                        let target = panels[index].clone();

                        menu.state
                            .update(cx, |state, _| state.focus_pending = false);
                        window.defer(cx, move |window, cx| target.focus(window, cx));
                    }

                    cell = cell.content(panel(
                        (self.id.clone(), format!("panel-{index}")).into(),
                        index,
                        columns,
                        links,
                        &menu,
                        window,
                        cx,
                    ));
                }

                cell
            })
            .collect::<Vec<_>>();

        div()
            .id(self.id)
            .role(Role::Navigation)
            .aria_label(label)
            .flex()
            .items_stretch()
            .on_key_down({
                let menu = menu.clone();

                move |event, window, cx| {
                    let key = event.keystroke.key.as_str();

                    if !matches!(key, "left" | "right" | "home" | "end") || count == 0 {
                        return;
                    }

                    let Some(from) = menu.tops.iter().position(|top| top.is_focused(window)) else {
                        return;
                    };
                    let target = match key {
                        "right" => (from + 1) % count,
                        "left" => (from + count - 1) % count,
                        "home" => 0,
                        _ => count - 1,
                    };

                    menu.tops[target].focus(window, cx);

                    if menu.open_index(cx).is_some() {
                        if menu.has_links[target] {
                            menu.set_open(Some(target), false, window, cx);
                        } else {
                            menu.close(window, cx);
                        }
                    }

                    cx.stop_propagation();
                }
            })
            .children(cells)
    }
}

fn panel(
    id: ElementId,
    index: usize,
    columns: usize,
    links: Vec<NavigationLink>,
    menu: &Menu,
    window: &mut Window,
    cx: &mut App,
) -> impl IntoElement {
    let theme = cx.theme();
    let colors = theme.colors.clone();
    let density = theme.density;
    let focus = menu.panels[index].clone();
    let active = menu.state.read(cx).active;
    let shows_focus =
        focus.contains_focused(window, cx) && crate::shared::keyboard_focus(window, cx);
    let links = Rc::new(links);
    let total = links.len();
    let columns = columns.max(1);
    let max_width = window.viewport_size().width - px(32.0);

    let cells: Vec<_> = links
        .iter()
        .enumerate()
        .map(|(position, link)| {
            let is_active = active == Some(position);
            let item = link.clone();
            let menu = menu.clone();
            let hover = menu.clone();

            div()
                .id((id.clone(), format!("link-{position}")))
                .role(Role::Link)
                .aria_label(link.label.clone())
                .relative()
                .flex()
                .flex_1()
                .min_w_0()
                .gap(tokens::SPACE_3)
                .px(tokens::SPACE_4)
                .py(tokens::SPACE_3)
                .bg(if is_active {
                    colors.surface_hover
                } else if link.active {
                    colors.surface
                } else {
                    colors.bg
                })
                .cursor_pointer()
                .on_hover(move |hovered, _, cx| {
                    if *hovered {
                        hover.state.update(cx, |state, cx| {
                            state.active = Some(position);
                            cx.notify();
                        });
                    }
                })
                .on_click(move |_, window, cx| {
                    follow(&item, window, cx);
                    menu.close(window, cx);
                })
                .when_some(link.icon, |cell, icon| {
                    cell.child(
                        div()
                            .mt(px(2.0))
                            .text_color(colors.ink_muted)
                            .child(Icon::new(icon)),
                    )
                })
                .child(
                    div()
                        .flex()
                        .flex_col()
                        .min_w_0()
                        .child(
                            div()
                                .font_weight(FontWeight::MEDIUM)
                                .text_size(density.text_size())
                                .line_height(px(20.0))
                                .child(link.label.clone()),
                        )
                        .children(link.description.clone().map(|description| {
                            div()
                                .text_color(colors.ink_muted)
                                .text_size(px(13.0))
                                .line_height(px(18.0))
                                .child(description)
                        })),
                )
                .when(is_active && shows_focus, |cell| {
                    cell.child(focus_ring(px(-1.0), cx))
                })
        })
        .collect();

    let mut rows = Vec::new();
    let mut cells = cells.into_iter().peekable();

    while cells.peek().is_some() {
        rows.push(
            div()
                .flex()
                .gap(px(1.0))
                .children(cells.by_ref().take(columns)),
        );
    }

    let key_menu = menu.clone();
    let outside = menu.clone();
    let hover = menu.clone();
    let blur = menu.clone();

    window.use_keyed_state((id.clone(), "blur"), cx, |window, cx| {
        window.on_focus_out(&focus, cx, move |_, window, cx| {
            if blur.open_index(cx) == Some(index) {
                blur.close(window, cx);
            }
        })
    });

    dismissable(cx, move |window, cx| {
        let outside = outside.clone();

        window.defer(cx, move |window, cx| {
            if outside.open_index(cx) == Some(index) {
                outside.close(window, cx);
            }
        });
    })
    .id(id)
    .track_focus(&focus)
    .flex()
    .flex_col()
    .gap(px(1.0))
    .bg(colors.line)
    .w(px(columns as f32 * COLUMN_WIDTH))
    .max_w(max_width)
    .text_color(colors.ink)
    .text_size(density.text_size())
    .on_hover(move |hovered, window, cx| hover.hover(index, *hovered, window, cx))
    .on_key_down(move |event, window, cx| {
        let active = key_menu
            .state
            .read(cx)
            .active
            .unwrap_or(0)
            .min(total.saturating_sub(1));
        let target = match event.keystroke.key.as_str() {
            "down" | "right" if total > 0 => (active + 1) % total,
            "up" | "left" if total > 0 => (active + total - 1) % total,
            "home" if total > 0 => 0,
            "end" if total > 0 => total - 1,
            "enter" | "space" => {
                if let Some(link) = links.get(active) {
                    follow(link, window, cx);
                }
                key_menu.close_to_top(index, window, cx);
                cx.stop_propagation();

                return;
            }
            "escape" => {
                key_menu.close_to_top(index, window, cx);
                cx.stop_propagation();

                return;
            }
            "tab" => {
                key_menu.close(window, cx);

                return;
            }
            _ => return,
        };

        key_menu.state.update(cx, |state, cx| {
            state.active = Some(target);
            cx.notify();
        });
        cx.stop_propagation();
    })
    .children(rows)
}
