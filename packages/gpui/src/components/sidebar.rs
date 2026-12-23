use super::icon::IconSource;
use super::tooltip::{Tooltip, TooltipSide};
use super::typography::Shortcut;
use crate::icon_name::IconName;
use crate::shared::{Fade, Tint, focus_ring, scrollbar};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ClickEvent, ElementId, FontWeight, IntoElement, ParentElement, RenderOnce,
    Role, ScrollHandle, SharedString, Window, div, prelude::*, px, transparent_black,
};
use gpui_base::ScrollbarAxis;
use std::rc::Rc;

type ClickHandler = Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>;
type CollapseHandler = Rc<dyn Fn(&bool, &mut Window, &mut App)>;

/// A destination in a [`Sidebar`]. It is a link with `href`, and a button otherwise.
#[derive(IntoElement)]
pub struct SidebarItem {
    id: ElementId,
    active: bool,
    badge: Option<SharedString>,
    /// Drawn as an icon-only cell of the rail.
    collapsed: bool,
    href: Option<SharedString>,
    icon: Option<IconSource>,
    label: SharedString,
    on_click: Option<ClickHandler>,
    shortcut: Option<SharedString>,
    /// Wraps the item in a tooltip, which is open only in the rail.
    tooltip: bool,
}

impl SidebarItem {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            active: false,
            badge: None,
            collapsed: false,
            href: None,
            icon: None,
            label: label.into(),
            on_click: None,
            shortcut: None,
            tooltip: false,
        }
    }

    /// Marks the current page with `surface-pressed` and a heavier label, not with colour.
    pub fn active(mut self, active: bool) -> Self {
        self.active = active;
        self
    }

    /// Sets a count or short word in mono after the label, such as unread messages.
    pub fn badge(mut self, badge: impl Into<SharedString>) -> Self {
        self.badge = Some(badge.into());
        self
    }

    /// Opens the address in the browser on click.
    pub fn href(mut self, href: impl Into<SharedString>) -> Self {
        self.href = Some(href.into());
        self
    }

    pub fn icon(mut self, icon: impl Into<IconSource>) -> Self {
        self.icon = Some(icon.into());
        self
    }

    /// Runs on click, and on Enter or Space when the item has focus.
    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_click = Some(Rc::new(handler));
        self
    }

    /// Sets the keys that reach the page, such as `G D`, drawn as a key cap at the end of the item.
    /// It only labels the key: the app binds it.
    pub fn shortcut(mut self, shortcut: impl Into<SharedString>) -> Self {
        self.shortcut = Some(shortcut.into());
        self
    }
}

impl RenderOnce for SidebarItem {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let focus = window
            .use_keyed_state(self.id.clone(), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let fade = Fade::new(self.id.clone(), window, cx);
        let icon = self.icon.as_ref().map(|icon| icon.render(px(16.0), cx));
        let theme = cx.theme();
        let (colors, density) = (&theme.colors, theme.density);
        let (collapsed, id) = (self.collapsed, self.id.clone());
        // The rail shows no text, so the name carries the badge and a tooltip shows both.
        let name: SharedString = match &self.badge {
            Some(badge) if collapsed => format!("{} {badge}", self.label).into(),
            _ => self.label.clone(),
        };
        let (ink, hover, pressed) = (colors.ink, colors.surface_hover, colors.surface_pressed);
        let rest = Tint {
            background: if self.active {
                pressed
            } else {
                transparent_black()
            },
            border: transparent_black(),
            text: if self.active { ink } else { colors.ink_muted },
        };
        let hovered = if self.active {
            rest
        } else {
            Tint {
                background: hover,
                text: ink,
                ..rest
            }
        };
        let shows_focus = focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let (href, on_click) = (self.href.clone(), self.on_click);
        let is_link = href.is_some();

        let item = div()
            .id(self.id)
            .role(if is_link { Role::Link } else { Role::Button })
            .aria_label(name.clone())
            .aria_selected(self.active)
            .relative()
            .flex()
            .items_center()
            .gap(tokens::SPACE_2)
            .w_full()
            .flex_none()
            .h(density.control_height())
            .when(!collapsed, |item| item.px(tokens::SPACE_4))
            .when(collapsed, |item| item.justify_center())
            .when(self.active, |item| item.font_weight(FontWeight::MEDIUM))
            .font_family(tokens::FONT_SANS)
            .text_size(density.text_size())
            .line_height(density.text_size())
            .track_focus(&focus.tab_stop(true))
            .cursor_pointer()
            .on_click(move |event, window, cx| {
                if let Some(href) = &href {
                    cx.open_url(href);
                }

                if let Some(on_click) = &on_click {
                    on_click(event, window, cx);
                }
            })
            .map(|item| {
                if collapsed {
                    let initial = self.label.chars().next().map(|letter| {
                        SharedString::from(letter.to_uppercase().to_string())
                    });

                    return match icon {
                        Some(icon) => item.child(icon),
                        None => item
                            .font_weight(FontWeight::MEDIUM)
                            .children(initial),
                    }
                    .children(self.badge.map(|badge| {
                        div()
                            .absolute()
                            .top(px(2.0))
                            .right(px(2.0))
                            .max_w(px(24.0))
                            .overflow_hidden()
                            .whitespace_nowrap()
                            .text_color(colors.ink_muted)
                            .font_family(tokens::FONT_MONO)
                            .font_weight(FontWeight::NORMAL)
                            .text_size(px(10.0))
                            .line_height(px(10.0))
                            .child(badge)
                    }));
                }

                item.children(icon)
                    .child(
                        div()
                            .flex_1()
                            .min_w_0()
                            .line_height(density.line_height())
                            .truncate()
                            .child(self.label),
                    )
                    .children(self.badge.map(|badge| {
                        div()
                            .flex_none()
                            .text_color(colors.ink_muted)
                            .font_family(tokens::FONT_MONO)
                            .font_weight(FontWeight::NORMAL)
                            .text_size(px(12.0))
                            .line_height(px(12.0))
                            .child(badge)
                    }))
                    .children(self.shortcut.map(|shortcut| {
                        div()
                            .flex_none()
                            .font_weight(FontWeight::NORMAL)
                            .child(Shortcut::new(shortcut))
                    }))
            })
            .when(shows_focus, |item| item.child(focus_ring(px(0.0), cx)));

        let item = fade.tint(fade.track(item), [rest, hovered, hovered]);

        if !self.tooltip {
            return item.into_any_element();
        }

        let tooltip = Tooltip::new((id, "tooltip"), item, name).side(TooltipSide::Right);

        if collapsed {
            tooltip.into_any_element()
        } else {
            tooltip.open(false).into_any_element()
        }
    }
}

/// A group of items, with an optional title.
pub struct SidebarSection {
    items: Vec<SidebarItem>,
    label: Option<SharedString>,
}

impl SidebarSection {
    pub fn new() -> Self {
        Self {
            items: Vec::new(),
            label: None,
        }
    }

    pub fn item(mut self, item: SidebarItem) -> Self {
        self.items.push(item);
        self
    }

    pub fn items(mut self, items: impl IntoIterator<Item = SidebarItem>) -> Self {
        self.items.extend(items);
        self
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }
}

impl Default for SidebarSection {
    fn default() -> Self {
        Self::new()
    }
}

/// What sits above the sections: the name of the app or the workspace.
#[derive(Default)]
pub struct SidebarHeader {
    children: Vec<AnyElement>,
}

/// What sits below the sections: the user, a plan, a sign-out.
#[derive(Default)]
pub struct SidebarFooter {
    children: Vec<AnyElement>,
}

enum Part {
    Header(Vec<AnyElement>),
    Footer(Vec<AnyElement>),
}

/// A part of a [`Sidebar`], made with [`SidebarHeader`] or [`SidebarFooter`].
pub struct SidebarPart(Part);

macro_rules! sidebar_part {
    ($name:ident, $part:ident) => {
        impl $name {
            pub fn new() -> Self {
                Self::default()
            }
        }

        impl ParentElement for $name {
            fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
                self.children.extend(elements);
            }
        }

        impl From<$name> for SidebarPart {
            fn from(part: $name) -> Self {
                Self(Part::$part(part.children))
            }
        }
    };
}

sidebar_part!(SidebarHeader, Header);
sidebar_part!(SidebarFooter, Footer);

/// The navigation column of an app, on `surface`, with sections, counts, a header and a footer.
/// The app owns which item is active. The list scrolls on its own and the column fills the height
/// of its parent.
#[derive(IntoElement)]
pub struct Sidebar {
    id: ElementId,
    bordered: bool,
    collapsed: Option<bool>,
    default_collapsed: bool,
    footer: Vec<AnyElement>,
    head_height: Option<gpui::Pixels>,
    header: Vec<AnyElement>,
    label: Option<SharedString>,
    on_collapsed_change: Option<CollapseHandler>,
    sections: Vec<SidebarSection>,
    show_collapse_toggle: bool,
    width: Option<gpui::Pixels>,
}

impl Sidebar {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            bordered: true,
            collapsed: None,
            default_collapsed: false,
            footer: Vec::new(),
            head_height: None,
            header: Vec::new(),
            label: None,
            on_collapsed_change: None,
            sections: Vec::new(),
            show_collapse_toggle: false,
            width: Some(px(240.0)),
        }
    }

    /// Sets a [`SidebarHeader`] or [`SidebarFooter`]. They keep their place whatever the order.
    pub fn child(mut self, part: impl Into<SidebarPart>) -> Self {
        match part.into().0 {
            Part::Header(children) => self.header = children,
            Part::Footer(children) => self.footer = children,
        }
        self
    }

    /// Draws the sidebar as an icon-only rail, controlled. Item names stay announced and show as
    /// tooltips. The app saves the state.
    pub fn collapsed(mut self, collapsed: bool) -> Self {
        self.collapsed = Some(collapsed);
        self
    }

    pub fn default_collapsed(mut self, collapsed: bool) -> Self {
        self.default_collapsed = collapsed;
        self
    }

    /// Runs when the toggle asks to collapse or expand.
    pub fn on_collapsed_change(
        mut self,
        handler: impl Fn(&bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_collapsed_change = Some(Rc::new(handler));
        self
    }

    /// Draws the button that collapses and expands the sidebar.
    pub fn show_collapse_toggle(mut self, show: bool) -> Self {
        self.show_collapse_toggle = show;
        self
    }

    /// Names the navigation for screen readers. Default "Main".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn section(mut self, section: SidebarSection) -> Self {
        self.sections.push(section);
        self
    }

    pub fn sections(mut self, sections: impl IntoIterator<Item = SidebarSection>) -> Self {
        self.sections.extend(sections);
        self
    }

    /// Gives the header a fixed height, so its line meets the bottom line of the shell top bar.
    pub(crate) fn head_height(mut self, height: gpui::Pixels) -> Self {
        self.head_height = Some(height);
        self
    }

    /// Fills the width of its parent without the right border, as inside a sheet.
    pub(crate) fn in_sheet(mut self) -> Self {
        self.bordered = false;
        self.width = None;

        self
    }
}

/// Scrolls the list just enough to show the active item when it changes or the list changes
/// length, as after a filter. A click on a visible item does not move the list.
fn reveal(
    id: &ElementId,
    scroll: &ScrollHandle,
    active: Option<usize>,
    count: usize,
    window: &mut Window,
    cx: &mut App,
) {
    let seen = window.use_keyed_state((id.clone(), "revealed"), cx, |_, _| None);
    let now = active.map(|row| (row, count));

    if *seen.read(cx) == now {
        return;
    }

    seen.update(cx, |seen, _| *seen = now);

    if let Some(row) = active {
        scroll.scroll_to_item(row);
    }
}

impl RenderOnce for Sidebar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let scroll = window
            .use_keyed_state((self.id.clone(), "scroll"), cx, |_, _| ScrollHandle::new())
            .read(cx)
            .clone();
        let label = self.label.unwrap_or_else(|| cx.text(Text::SidebarLabel));
        let own = window.use_keyed_state((self.id.clone(), "collapsed"), cx, |_, _| {
            self.default_collapsed
        });
        let collapsed = self.collapsed.unwrap_or(*own.read(cx));
        let toggle = self.show_collapse_toggle.then(|| {
            let (text, icon) = if collapsed {
                (Text::SidebarExpand, IconName::LeftPanelOpen)
            } else {
                (Text::SidebarCollapse, IconName::LeftPanelClose)
            };
            let on_change = self.on_collapsed_change.clone();
            let own = own.clone();
            let mut item = SidebarItem::new((self.id.clone(), "toggle"), cx.text(text))
                .icon(icon)
                .on_click(move |_, window, cx| {
                    own.update(cx, |own, cx| {
                        *own = !collapsed;
                        cx.notify();
                    });

                    if let Some(on_change) = &on_change {
                        on_change(&!collapsed, window, cx);
                    }
                });

            item.collapsed = collapsed;
            item.tooltip = true;

            item
        });
        // A 16px icon with the padding of an open item on both sides, plus the border, so the icons
        // do not move when it opens.
        let width = if collapsed {
            self.width.map(|_| tokens::SPACE_4 * 2.0 + px(17.0))
        } else {
            self.width
        };
        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);
        let bar = scrollbar(&scroll, ScrollbarAxis::Vertical, cx);

        // Labels, gaps and items are direct children of the list, so `scroll_to_item` can reach
        // the active item by its index. They are `flex_none`, or a long list would squeeze them.
        let mut rows: Vec<AnyElement> = Vec::new();
        let mut active = None;
        let mut count = 0;

        for (index, section) in self.sections.into_iter().enumerate() {
            if index > 0 {
                rows.push(
                    div()
                        .flex_none()
                        .h(tokens::SPACE_2)
                        .when(collapsed, |gap| gap.border_b_1().border_color(colors.line))
                        .into_any_element(),
                );
            }

            // The rail draws no section names: screen readers still get them.
            if let Some(label) = section.label.clone().filter(|_| collapsed) {
                rows.push(
                    div()
                        .id((self.id.clone(), format!("section-{index}")))
                        .role(Role::Label)
                        .aria_label(label)
                        .flex_none()
                        .into_any_element(),
                );
            }

            if let Some(label) = section.label.filter(|_| !collapsed) {
                rows.push(
                    div()
                        .flex_none()
                        .px(tokens::SPACE_4)
                        .pt(tokens::SPACE_2)
                        .pb(tokens::SPACE_1)
                        .text_color(colors.ink_muted)
                        .text_size(density.text_size() - px(2.0))
                        .line_height(px(16.0))
                        .child(label)
                        .into_any_element(),
                );
            }

            for mut item in section.items {
                item.collapsed = collapsed;
                item.tooltip = collapsed;

                if item.active {
                    active = Some(rows.len());
                }

                count += 1;
                rows.push(item.into_any_element());
            }
        }

        reveal(&self.id, &scroll, active, count, window, cx);

        div()
            .id(self.id.clone())
            .role(Role::Navigation)
            .aria_label(label)
            .flex()
            .flex_col()
            .flex_none()
            .h_full()
            .min_h_0()
            .when_some(width, |side, width| side.w(width))
            .when(width.is_none(), |side| side.w_full())
            .when(self.bordered, |side| {
                side.border_r_1().border_color(colors.line)
            })
            .bg(colors.surface)
            .text_color(colors.ink)
            .when(!self.header.is_empty(), |side| {
                side.child(
                    div()
                        .flex_none()
                        .when(!collapsed, |head| head.px(tokens::SPACE_4))
                        .when(collapsed, |head| {
                            head.flex().justify_center().px(tokens::SPACE_2).overflow_hidden()
                        })
                        .when_some(self.head_height, |head, height| {
                            head.h(height).flex().items_center()
                        })
                        .when(self.head_height.is_none(), |head| head.py(tokens::SPACE_3))
                        .border_b_1()
                        .border_color(colors.line)
                        .children(self.header),
                )
            })
            .child(
                div()
                    .relative()
                    .flex_1()
                    .min_h_0()
                    .child(
                        div()
                            .id((self.id, "body"))
                            .size_full()
                            .py(tokens::SPACE_2)
                            .flex()
                            .flex_col()
                            .overflow_y_scroll()
                            .track_scroll(&scroll)
                            .children(rows),
                    )
                    .child(bar),
            )
            .children(
                toggle.map(|toggle| {
                    div()
                        .flex_none()
                        .border_t_1()
                        .border_color(colors.line)
                        .child(toggle)
                }),
            )
            .when(!self.footer.is_empty(), |side| {
                side.child(
                    div()
                        .flex_none()
                        .when(!collapsed, |foot| foot.px(tokens::SPACE_4))
                        .when(collapsed, |foot| {
                            foot.flex().justify_center().px(tokens::SPACE_2).overflow_hidden()
                        })
                        .py(tokens::SPACE_3)
                        .border_t_1()
                        .border_color(colors.line)
                        .children(self.footer),
                )
            })
    }
}
