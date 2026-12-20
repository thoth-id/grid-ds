use crate::roving::{Arrows, Roving};
use crate::shared::{Fade, Tint, focus_ring};
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, CursorStyle, ElementId, FontWeight, IntoElement, RenderOnce, Role,
    SharedString, Window, div, prelude::*, px, transparent_black,
};
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;

pub struct TabItem {
    content: Option<AnyElement>,
    count: Option<usize>,
    disabled: bool,
    label: SharedString,
    value: SharedString,
}

impl TabItem {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            content: None,
            count: None,
            disabled: false,
            label: label.into(),
            value: value.into(),
        }
    }

    /// The panel under the tabs while this one is chosen.
    /// Leave it out to use the tabs as page navigation and draw the panel yourself.
    pub fn content(mut self, content: impl IntoElement) -> Self {
        self.content = Some(content.into_any_element());
        self
    }

    /// Sets a number after the label, such as open tasks.
    pub fn count(mut self, count: usize) -> Self {
        self.count = Some(count);
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// Switches between the panels of one page. The chosen tab has a 2px underline.
/// The arrow keys move between the tabs and choose, Home and End jump, and Tab goes to the panel.
#[derive(IntoElement)]
pub struct Tabs {
    id: ElementId,
    items: Vec<TabItem>,
    label: Option<SharedString>,
    on_value_change: Option<ChangeHandler>,
    value: Option<SharedString>,
}

impl Tabs {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            items: Vec::new(),
            label: None,
            on_value_change: None,
            value: None,
        }
    }

    pub fn items(mut self, items: impl IntoIterator<Item = TabItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Names the tabs for screen readers.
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

    /// Sets the chosen tab. Without one, the first enabled tab is the tab stop.
    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = Some(value.into());
        self
    }
}

impl RenderOnce for Tabs {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let enabled: Vec<bool> = self.items.iter().map(|item| !item.disabled).collect();
        let selected = self
            .items
            .iter()
            .position(|item| Some(&item.value) == self.value.as_ref());
        let roving = Roving::new((self.id.clone(), "focus"), enabled, selected, window, cx);
        let panel_focus = window
            .use_keyed_state((self.id.clone(), "panel"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let values: Vec<SharedString> = self.items.iter().map(|item| item.value.clone()).collect();
        let on_arrow = self.on_value_change.clone();
        let chosen = self.value.clone();
        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);
        let (ink, muted) = (colors.ink, colors.ink_muted);
        let mut panel = None;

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
                let on_change = self.on_value_change.clone();
                let value = item.value.clone();

                if is_on {
                    panel = item.content;
                }

                let tab_id = (self.id.clone(), index.to_string());
                let fade = Fade::keyed(tab_id.clone(), usize::from(is_on), window, cx);
                let rest = Tint {
                    background: transparent_black(),
                    border: if is_on { ink } else { transparent_black() },
                    text: if is_on { ink } else { muted },
                };
                let hover = Tint { text: ink, ..rest };
                let shown = fade.shown([rest, hover, hover]);

                let tab = div()
                    .id(tab_id)
                    .role(Role::Tab)
                    .aria_selected(is_on)
                    .aria_label(item.label.clone())
                    .relative()
                    .flex()
                    .flex_none()
                    .items_center()
                    .h(density.control_height())
                    .px(density.control_padding())
                    .font_family(tokens::FONT_SANS)
                    .font_weight(FontWeight::MEDIUM)
                    .text_size(density.text_size())
                    .line_height(density.text_size())
                    .whitespace_nowrap()
                    .when(!item.disabled, |tab| {
                        fade.track(tab)
                            .track_focus(&focus)
                            .cursor_pointer()
                            .on_click(move |_, window, cx| {
                                if let Some(handler) = &on_change {
                                    handler(&value, window, cx);
                                }
                            })
                    })
                    .when(item.disabled, |tab| {
                        tab.opacity(0.45).cursor(CursorStyle::OperationNotAllowed)
                    })
                    .child(item.label)
                    .children(item.count.map(|count| {
                        div()
                            .ml(px(6.0))
                            .text_color(muted)
                            .font_family(tokens::FONT_MONO)
                            .font_weight(FontWeight::NORMAL)
                            .text_size(px(12.0))
                            .line_height(px(12.0))
                            .child(count.to_string())
                    }))
                    .when(shown.border.a > 0.0, |tab| {
                        tab.child(
                            div()
                                .absolute()
                                .left_0()
                                .right_0()
                                .bottom_0()
                                .h(px(2.0))
                                .bg(shown.border),
                        )
                    })
                    .when(shows_focus, |tab| {
                        tab.child(
                            div()
                                .absolute()
                                .inset_0()
                                .border_2()
                                .border_color(colors.focus),
                        )
                    });

                tab.bg(shown.background)
                    .border_color(shown.border)
                    .text_color(shown.text)
            })
            .collect();
        let shows_panel_focus =
            panel_focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);

        div()
            .id(self.id)
            .flex()
            .flex_col()
            .child(
                div()
                    .id("tablist")
                    .role(Role::TabList)
                    .when_some(self.label, |list, label| list.aria_label(label))
                    .flex()
                    .border_b_1()
                    .border_color(colors.line)
                    .on_key_down(roving.on_key_down(Arrows::All, move |index, window, cx| {
                        let is_new = chosen.as_ref() != Some(&values[index]);

                        if let (Some(handler), true) = (&on_arrow, is_new) {
                            handler(&values[index], window, cx);
                        }
                    }))
                    .children(tabs),
            )
            .children(panel.map(|content| {
                div()
                    .id("panel")
                    .role(Role::TabPanel)
                    .relative()
                    .track_focus(&panel_focus.tab_stop(true))
                    .py(tokens::SPACE_4)
                    .child(content)
                    .when(shows_panel_focus, |panel| {
                        panel.child(focus_ring(px(1.0), cx))
                    })
            }))
    }
}
