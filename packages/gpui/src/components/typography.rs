use crate::shared::focus_ring;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, ClickEvent, ElementId, FontWeight, IntoElement, RenderOnce, Role, SharedString, Window,
    div, prelude::*, px,
};

type ClickHandler = Box<dyn Fn(&ClickEvent, &mut Window, &mut App)>;

/// Text that goes somewhere, underlined in a quiet line that turns solid on hover.
#[derive(IntoElement)]
pub struct Link {
    id: ElementId,
    href: Option<SharedString>,
    on_click: Option<ClickHandler>,
    text: SharedString,
}

impl Link {
    pub fn new(id: impl Into<ElementId>, text: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            href: None,
            on_click: None,
            text: text.into(),
        }
    }

    /// Opens the address in the browser on click.
    pub fn href(mut self, href: impl Into<SharedString>) -> Self {
        self.href = Some(href.into());
        self
    }

    /// Runs on click, and on Enter or Space when the link has focus.
    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_click = Some(Box::new(handler));
        self
    }
}

impl RenderOnce for Link {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let focus = window
            .use_keyed_state(self.id.clone(), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let colors = cx.theme().colors.clone();
        let interactive = self.href.is_some() || self.on_click.is_some();
        let shows_focus =
            interactive && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let (href, on_click) = (self.href, self.on_click);

        div()
            .id(self.id)
            .role(Role::Link)
            .aria_label(self.text.clone())
            .relative()
            .flex_none()
            .text_color(colors.ink)
            .underline()
            .text_decoration_color(colors.line_strong)
            // A hover style replaces the whole underline, so it needs its own thickness.
            .hover(|style| style.underline().text_decoration_color(colors.ink))
            .when(interactive, |link| {
                link.track_focus(&focus.tab_stop(true))
                    .cursor_pointer()
                    .on_click(move |event, window, cx| {
                        if let Some(href) = &href {
                            cx.open_url(href);
                        }

                        if let Some(on_click) = &on_click {
                            on_click(event, window, cx);
                        }
                    })
            })
            .child(self.text)
            .when(shows_focus, |link| link.child(focus_ring(px(1.0), cx)))
    }
}

/// Code inside a line of text, such as a key or a command. Use `CodeBlock` for several lines.
#[derive(IntoElement)]
pub struct Code {
    text: SharedString,
}

impl Code {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for Code {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme();
        let text_size = theme.density.text_size() - px(1.0);

        div()
            .flex_none()
            .px(px(4.0))
            .py(px(1.0))
            .border_1()
            .border_color(theme.colors.line)
            .bg(theme.colors.surface)
            .font_family(tokens::FONT_MONO)
            .text_size(text_size)
            .line_height(text_size)
            .child(self.text)
    }
}

/// A key cap, such as ⌘ or K. Put one per key.
#[derive(IntoElement)]
pub struct Kbd {
    text: SharedString,
}

impl Kbd {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for Kbd {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme();
        let text_size = (theme.density.text_size() - px(2.0)).max(px(12.0));

        div()
            .flex_none()
            .flex()
            .justify_center()
            .min_w(theme.density.text_size() + px(6.0))
            .px(px(5.0))
            .py(px(3.0))
            .border_1()
            .border_b_2()
            .border_color(theme.colors.line_strong)
            .bg(theme.colors.bg)
            .font_family(tokens::FONT_MONO)
            .font_weight(FontWeight::MEDIUM)
            .text_size(text_size)
            .line_height(text_size)
            .child(self.text)
    }
}

/// A passage quoted from somewhere else, set off by a 2px line in `ink`.
#[derive(IntoElement)]
pub struct Quote {
    text: SharedString,
}

impl Quote {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for Quote {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        div()
            .pl(tokens::SPACE_4)
            .border_l_2()
            .border_color(cx.theme().colors.ink)
            .text_size(px(16.0))
            .line_height(px(24.0))
            .child(self.text)
    }
}
