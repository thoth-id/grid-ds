use super::icon::Icon;
use crate::icon_name::IconName;
use crate::roving::{Arrows, Roving};
use crate::shared::{Fade, Tint};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, ClickEvent, CursorStyle, ElementId, FontWeight, IntoElement, RenderOnce, Role,
    SharedString, Window, div, prelude::*, px, transparent_black,
};
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;
type ClickHandler = Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>;

/// The most items a [`TabBar`] shows. More are ignored.
const MAX_ITEMS: usize = 5;

/// A main destination of the app: an icon over a label.
pub struct TabBarItem {
    badge: Option<usize>,
    badge_label: Option<SharedString>,
    disabled: bool,
    href: Option<SharedString>,
    icon: IconName,
    label: SharedString,
    on_click: Option<ClickHandler>,
    value: SharedString,
}

impl TabBarItem {
    pub fn new(
        value: impl Into<SharedString>,
        label: impl Into<SharedString>,
        icon: IconName,
    ) -> Self {
        Self {
            badge: None,
            badge_label: None,
            disabled: false,
            href: None,
            icon,
            label: label.into(),
            on_click: None,
            value: value.into(),
        }
    }

    /// Sets a count on the icon, `99+` above 99. Zero shows nothing.
    pub fn badge(mut self, badge: usize) -> Self {
        self.badge = Some(badge);
        self
    }

    /// Sets what the badge means, such as "3 new orders", read after the label. Write it in the
    /// language of the app: a count can mean unread, pending or anything else, so there is no
    /// default word.
    pub fn badge_label(mut self, badge_label: impl Into<SharedString>) -> Self {
        self.badge_label = Some(badge_label.into());
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Opens the address in the browser on click.
    pub fn href(mut self, href: impl Into<SharedString>) -> Self {
        self.href = Some(href.into());
        self
    }

    /// Runs on click, after `on_value_change`.
    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_click = Some(Rc::new(handler));
        self
    }
}

fn badge_text(count: usize) -> SharedString {
    if count > 99 {
        "99+".into()
    } else {
        count.to_string().into()
    }
}

/// Bottom navigation for the 3 to 5 main destinations of an app. The chosen item is `ink` with a
/// semibold label. One item is the tab stop; Left and Right move focus without choosing, and Home
/// and End jump. Enter or Space chooses. It sits in the layout where the app puts it, usually the
/// bottom of the window.
#[derive(IntoElement)]
pub struct TabBar {
    id: ElementId,
    items: Vec<TabBarItem>,
    label: Option<SharedString>,
    on_value_change: Option<ChangeHandler>,
    value: Option<SharedString>,
}

impl TabBar {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            items: Vec::new(),
            label: None,
            on_value_change: None,
            value: None,
        }
    }

    pub fn items(mut self, items: impl IntoIterator<Item = TabBarItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Names the navigation for screen readers. Default "Main navigation".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn on_value_change(
        mut self,
        handler: impl Fn(&SharedString, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// Sets the chosen item. Without one, the first enabled item is the tab stop.
    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = Some(value.into());
        self
    }
}

impl RenderOnce for TabBar {
    fn render(mut self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        self.items.truncate(MAX_ITEMS);

        let enabled: Vec<bool> = self.items.iter().map(|item| !item.disabled).collect();
        let selected = self
            .items
            .iter()
            .position(|item| Some(&item.value) == self.value.as_ref());
        let roving = Roving::new((self.id.clone(), "focus"), enabled, selected, window, cx);
        let label = self
            .label
            .unwrap_or_else(|| cx.text(Text::MobileTabbarLabel));
        let colors = cx.theme().colors.clone();
        let (ink, muted, hover, pressed) = (
            colors.ink,
            colors.ink_muted,
            colors.surface_hover,
            colors.surface_pressed,
        );

        let tabs: Vec<_> = self
            .items
            .into_iter()
            .enumerate()
            .map(|(index, item)| {
                let focus = roving.handle(index);
                let is_on = Some(&item.value) == self.value.as_ref();
                let shows_focus = !item.disabled
                    && focus.is_focused(window)
                    && crate::shared::keyboard_focus(window, cx);
                let count = item.badge.filter(|&count| count > 0);
                let name = match (count, &item.badge_label) {
                    (Some(_), Some(meaning)) => format!("{}, {meaning}", item.label),
                    (Some(count), None) => format!("{}, {count}", item.label),
                    (None, _) => item.label.to_string(),
                };
                let on_change = self.on_value_change.clone();
                let value = item.value.clone();
                let (href, on_click) = (item.href.clone(), item.on_click.clone());

                let tab_id = (self.id.clone(), index.to_string());
                let fade = Fade::keyed(tab_id.clone(), usize::from(is_on), window, cx);
                let rest = Tint {
                    background: transparent_black(),
                    border: transparent_black(),
                    text: if is_on { ink } else { muted },
                };
                let tab = div()
                    .id(tab_id)
                    .role(if item.href.is_some() {
                        Role::Link
                    } else {
                        Role::Button
                    })
                    .aria_label(name)
                    .aria_selected(is_on)
                    .relative()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .items_center()
                    .justify_center()
                    .gap(px(2.0))
                    .min_w(px(44.0))
                    .min_h(px(56.0))
                    .px(tokens::SPACE_1)
                    .py(tokens::SPACE_2)
                    .font_family(tokens::FONT_SANS)
                    .text_size(px(12.0))
                    .line_height(px(16.0))
                    .when(!item.disabled, |tab| {
                        fade.track(tab)
                            .track_focus(&focus)
                            .cursor_pointer()
                            .on_click(move |event, window, cx| {
                                if let Some(handler) = &on_change {
                                    handler(&value, window, cx);
                                }

                                if let Some(href) = &href {
                                    cx.open_url(href);
                                }

                                if let Some(on_click) = &on_click {
                                    on_click(event, window, cx);
                                }
                            })
                    })
                    .when(item.disabled, |tab| {
                        tab.cursor(CursorStyle::OperationNotAllowed)
                    })
                    .child(
                        div()
                            .relative()
                            .flex()
                            .child(Icon::new(item.icon).size(px(24.0)))
                            .children(count.map(|count| {
                                div()
                                    .absolute()
                                    .top(px(-4.0))
                                    .left_full()
                                    .ml(px(-8.0))
                                    .min_w(px(16.0))
                                    .h(px(16.0))
                                    .px(px(4.0))
                                    .flex()
                                    .justify_center()
                                    .bg(colors.primary)
                                    .text_color(colors.on_primary)
                                    .font_weight(FontWeight::SEMIBOLD)
                                    .text_size(px(11.0))
                                    .line_height(px(16.0))
                                    .child(badge_text(count))
                            })),
                    )
                    .child(
                        div()
                            .max_w_full()
                            .truncate()
                            .when(is_on, |text| text.font_weight(FontWeight::SEMIBOLD))
                            .child(item.label),
                    )
                    .when(shows_focus, |tab| {
                        tab.child(
                            div()
                                .absolute()
                                .inset_0()
                                .border_2()
                                .border_color(colors.focus),
                        )
                    });

                if item.disabled {
                    return tab.text_color(colors.ink_subtle);
                }

                fade.tint(
                    tab,
                    [
                        rest,
                        Tint {
                            background: hover,
                            ..rest
                        },
                        Tint {
                            background: pressed,
                            ..rest
                        },
                    ],
                )
            })
            .collect();

        div()
            .id(self.id)
            .role(Role::Navigation)
            .aria_label(label)
            .flex()
            .flex_none()
            .w_full()
            .border_t_1()
            .border_color(colors.line)
            .bg(colors.bg)
            .on_key_down(roving.on_key_down(Arrows::Horizontal, |_, _, _| {}))
            .children(tabs)
    }
}
