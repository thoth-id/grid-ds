use super::icon::IconSource;
use crate::shared::{Fade, focus_ring};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, ClickEvent, ElementId, FontWeight, IntoElement, Pixels, RenderOnce, Role, SharedString,
    Window, div, prelude::*, px,
};

type ClickHandler = Box<dyn Fn(&ClickEvent, &mut Window, &mut App)>;

/// One step of the path. All but the last are links, the last is the current page.
pub struct BreadcrumbItem {
    icon: Option<IconSource>,
    label: SharedString,
    href: Option<SharedString>,
    on_click: Option<ClickHandler>,
}

impl BreadcrumbItem {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            icon: None,
            label: label.into(),
            href: None,
            on_click: None,
        }
    }

    /// Drawn before the label.
    pub fn icon(mut self, icon: impl Into<IconSource>) -> Self {
        self.icon = Some(icon.into());
        self
    }

    /// Opens the address in the browser on click.
    pub fn href(mut self, href: impl Into<SharedString>) -> Self {
        self.href = Some(href.into());
        self
    }

    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_click = Some(Box::new(handler));
        self
    }
}

/// The path from the top of the app to the current page.
#[derive(IntoElement)]
pub struct Breadcrumb {
    id: ElementId,
    items: Vec<BreadcrumbItem>,
    label: Option<SharedString>,
    text_size: Option<Pixels>,
    single_line: bool,
}

impl Breadcrumb {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            items: Vec::new(),
            label: None,
            text_size: None,
            single_line: false,
        }
    }

    pub fn item(mut self, item: BreadcrumbItem) -> Self {
        self.items.push(item);
        self
    }

    /// Sets what screen readers announce for the navigation. Default "Breadcrumb".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Keeps the trail on one line and cuts the current page with an ellipsis when it is short of
    /// room.
    pub(crate) fn single_line(mut self) -> Self {
        self.single_line = true;
        self
    }

    /// Replaces the text size of the density.
    pub(crate) fn text_size(mut self, text_size: Pixels) -> Self {
        self.text_size = Some(text_size);
        self
    }
}

impl RenderOnce for Breadcrumb {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let text_size = self.text_size.unwrap_or(cx.theme().density.text_size());
        let label = self.label.unwrap_or_else(|| cx.text(Text::BreadcrumbLabel));
        let last = self.items.len().saturating_sub(1);
        let single_line = self.single_line;
        let steps = self.items.into_iter().enumerate().map(|(index, item)| {
            let step = div().flex().items_center().gap(tokens::SPACE_2);
            let icon = item.icon.as_ref().map(|icon| icon.render(px(16.0), cx));
            let step = if index == last {
                step
            } else {
                step.flex_none()
            };

            if index == last {
                return step
                    .text_color(colors.ink)
                    .font_weight(FontWeight::MEDIUM)
                    .when(single_line, |step| step.min_w_0())
                    .gap(tokens::SPACE_1)
                    .children(icon)
                    .child(
                        div()
                            .when(single_line, |label| {
                                label
                                    .min_w_0()
                                    .overflow_hidden()
                                    .whitespace_nowrap()
                                    .text_ellipsis()
                            })
                            .child(item.label),
                    )
                    .into_any_element();
            }

            let id = ElementId::from((self.id.clone(), format!("crumb-{index}")));
            let focus = window
                .use_keyed_state(id.clone(), cx, |_, cx| cx.focus_handle())
                .read(cx)
                .clone();
            let interactive = item.href.is_some() || item.on_click.is_some();
            let shows_focus = interactive
                && focus.is_focused(window)
                && crate::shared::keyboard_focus(window, cx);
            let (href, on_click) = (item.href, item.on_click);
            let fade = Fade::new((id.clone(), "fade"), window, cx);

            step.child(
                div()
                    .id(id)
                    .relative()
                    .flex()
                    .items_center()
                    .gap(tokens::SPACE_1)
                    .role(Role::Link)
                    .aria_label(item.label.clone())
                    .text_color(colors.ink_muted)
                    .when(interactive, |link| {
                        fade.track(link)
                            .text_color(fade.color([colors.ink_muted, colors.ink, colors.ink]))
                            .track_focus(&focus.tab_stop(true))
                            .cursor_pointer()
                            .hover(|style| style.underline())
                            .on_click(move |event, window, cx| {
                                if let Some(href) = &href {
                                    cx.open_url(href);
                                }

                                if let Some(on_click) = &on_click {
                                    on_click(event, window, cx);
                                }
                            })
                    })
                    .children(icon)
                    .child(item.label)
                    .when(shows_focus, |link| link.child(focus_ring(px(0.0), cx))),
            )
            .child(div().text_color(colors.ink_subtle).child("/"))
            .into_any_element()
        });

        div()
            .id(self.id.clone())
            .role(Role::Navigation)
            .aria_label(label)
            .flex()
            .when(!single_line, |trail| trail.flex_wrap())
            .when(single_line, |trail| trail.min_w_0().overflow_hidden())
            .items_center()
            .gap(tokens::SPACE_2)
            .font_family(tokens::FONT_SANS)
            .text_size(text_size)
            .children(steps)
    }
}
