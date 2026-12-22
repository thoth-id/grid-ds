use super::button::ButtonVariant;
use super::icon_button::IconButton;
use super::modal::{self, Modal, Placement};
use super::open::{OpenProps, open_api};
use crate::icon_name::IconName;
use crate::shared::floating;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, FocusHandle, FontWeight, IntoElement, ParentElement, Pixels,
    RenderOnce, Role, SharedString, Window, div, prelude::*, px,
};
use gpui_base::actions::Cancel;

/// The edge a [`Dialog`] slides in from, as a side panel or a bottom sheet.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum DialogSide {
    Bottom,
    Left,
    Right,
}

/// Asks the dialog around the focused element to close, as its own close button does. Call it
/// from the buttons of a [`DialogFooter`].
pub fn close_dialog(window: &mut Window, cx: &mut App) {
    window.dispatch_action(Box::new(Cancel), cx);
}

/// A modal window over a scrim, centred or sliding in from an edge with `side`. Esc and a click
/// on the scrim close it unless it is not `dismissible`, Tab stays inside it and
/// focus returns to the trigger. Build it from a [`DialogHeader`], [`DialogContent`] and
/// [`DialogFooter`], in the order written.
#[derive(IntoElement)]
pub struct Dialog {
    id: ElementId,
    children: Vec<AnyElement>,
    dismissible: bool,
    initial_focus: Option<FocusHandle>,
    label: Option<SharedString>,
    open: OpenProps,
    show_close: Option<bool>,
    side: Option<DialogSide>,
    trigger: Option<AnyElement>,
    width: Option<Pixels>,
}

impl Dialog {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            children: Vec::new(),
            dismissible: true,
            initial_focus: None,
            label: None,
            open: OpenProps::default(),
            show_close: None,
            side: None,
            trigger: None,
            width: None,
        }
    }

    /// Default true. When false, Esc and a press on the scrim do not close it and the close
    /// button is never drawn, even with `show_close`. Only the buttons
    /// of the dialog (`close_dialog`), a handle or `open` close it.
    pub fn dismissible(mut self, dismissible: bool) -> Self {
        self.dismissible = dismissible;
        self
    }

    /// Sets where focus goes when it opens, such as a field. Default is the window itself.
    pub fn initial_focus(mut self, focus: &FocusHandle) -> Self {
        self.initial_focus = Some(focus.clone());
        self
    }

    /// Names the dialog for screen readers. Set it to the text of the title.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Sets the close button in the corner. Default true; a dialog that is not `dismissible` has none.
    pub fn show_close(mut self, show_close: bool) -> Self {
        self.show_close = Some(show_close);
        self
    }

    /// Slides it in from an edge, as a side panel or a bottom sheet.
    pub fn side(mut self, side: DialogSide) -> Self {
        self.side = Some(side);
        self
    }

    /// An element that opens it on a click, or on Enter and Space when it has focus.
    pub fn trigger(mut self, trigger: impl IntoElement) -> Self {
        self.trigger = Some(trigger.into_any_element());
        self
    }

    /// Default 440px, and never wider than the window.
    pub fn width(mut self, width: Pixels) -> Self {
        self.width = Some(width);
        self
    }

    open_api!(open);
}

impl ParentElement for Dialog {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Dialog {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let theme = cx.theme();
        let density = theme.density;
        let viewport = window.viewport_size();
        let show_close = self.dismissible && self.show_close.unwrap_or(true);
        let close_label = cx.text(Text::DialogClose);

        let mut panel = floating(cx)
            .id((self.id.clone(), "panel"))
            .relative()
            .flex()
            .flex_col()
            .text_size(density.text_size())
            .line_height(density.line_height());

        let placement = match self.side {
            None => Placement::Center,
            Some(DialogSide::Left) => Placement::Left,
            Some(DialogSide::Right) => Placement::Right,
            Some(DialogSide::Bottom) => Placement::Bottom,
        };

        panel = match self.side {
            None => panel
                .w(self.width.unwrap_or(px(440.0)))
                .max_w_full()
                .max_h(viewport.height - tokens::SPACE_4 * 2.0),
            Some(DialogSide::Bottom) => panel
                .w_full()
                .max_h(viewport.height * 0.85)
                .border_0()
                .border_t_1()
                .border_color(theme.colors.line_strong),
            Some(side) => {
                let width = self
                    .width
                    .unwrap_or(px(380.0))
                    .min(viewport.width - px(48.0));
                let panel = panel
                    .w(width)
                    .h_full()
                    .border_0()
                    .border_color(theme.colors.line_strong);

                if side == DialogSide::Left {
                    panel.border_r_1()
                } else {
                    panel.border_l_1()
                }
            }
        };

        let close_focus = window
            .use_keyed_state((self.id.clone(), "close-focus"), cx, |_, cx| {
                cx.focus_handle()
            })
            .read(cx)
            .clone();
        let panel = panel.children(self.children).when(show_close, |panel| {
            let layer = layer.clone();
            let top = tokens::SPACE_3
                + (density.line_height() + px(4.0) - density.control_height()) / 2.0;

            // Last, so that focus moving forward from the panel reaches the content first.
            panel.child(
                div().absolute().top(top).right(tokens::SPACE_2).child(
                    IconButton::new((self.id.clone(), "close"), close_label, IconName::Close)
                        .focus_handle(&close_focus)
                        .variant(ButtonVariant::Ghost)
                        .on_click(move |_, window, cx| layer.set(false, window, cx)),
                ),
            )
        });
        let trigger = self
            .trigger
            .map(|trigger| modal::trigger((self.id.clone(), "trigger").into(), &layer, trigger));

        div().children(trigger).child(
            Modal::new((self.id, "modal"), &layer, &focus, panel)
                .dismissible(self.dismissible)
                .initial_focus(self.initial_focus)
                .skip_focus(show_close.then_some(close_focus))
                .label(self.label)
                .placement(placement),
        )
    }
}

/// The top of a dialog, with its title. It leaves room for the close button.
#[derive(IntoElement)]
pub struct DialogHeader {
    children: Vec<AnyElement>,
    reserve_close: bool,
}

impl DialogHeader {
    pub fn new() -> Self {
        Self {
            children: Vec::new(),
            reserve_close: true,
        }
    }

    /// Takes the room of the close button back, for a dialog that does not show it.
    pub fn without_close_space(mut self) -> Self {
        self.reserve_close = false;
        self
    }
}

impl Default for DialogHeader {
    fn default() -> Self {
        Self::new()
    }
}

impl ParentElement for DialogHeader {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for DialogHeader {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme();
        let right = if self.reserve_close {
            tokens::SPACE_4 + theme.density.control_height()
        } else {
            tokens::SPACE_4
        };

        div()
            .flex()
            .flex_none()
            .items_center()
            .justify_between()
            .gap(tokens::SPACE_3)
            .py(tokens::SPACE_3)
            .pl(tokens::SPACE_4)
            .pr(right)
            .border_b_1()
            .border_color(theme.colors.line)
            .children(self.children)
    }
}

/// The title of a dialog: a little larger than the text and semibold.
#[derive(IntoElement)]
pub struct DialogTitle {
    text: SharedString,
}

impl DialogTitle {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for DialogTitle {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let density = cx.theme().density;

        div()
            .id("dialog-title")
            .role(Role::Heading)
            .aria_label(self.text.clone())
            .font_weight(FontWeight::SEMIBOLD)
            .text_size(density.text_size() + px(2.0))
            .line_height(density.line_height() + px(4.0))
            .child(self.text)
    }
}

/// The body of a dialog. It scrolls when the dialog is taller than the window.
#[derive(IntoElement)]
pub struct DialogContent {
    children: Vec<AnyElement>,
}

impl DialogContent {
    pub fn new() -> Self {
        Self {
            children: Vec::new(),
        }
    }
}

impl Default for DialogContent {
    fn default() -> Self {
        Self::new()
    }
}

impl ParentElement for DialogContent {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for DialogContent {
    fn render(self, _window: &mut Window, _cx: &mut App) -> impl IntoElement {
        div()
            .id("dialog-content")
            .flex()
            .flex_col()
            .flex_1()
            .min_h_0()
            .gap(tokens::SPACE_3)
            .p(tokens::SPACE_4)
            .overflow_y_scroll()
            .children(self.children)
    }
}

/// A muted paragraph that says what the dialog is about.
#[derive(IntoElement)]
pub struct DialogDescription {
    text: SharedString,
}

impl DialogDescription {
    pub fn new(text: impl Into<SharedString>) -> Self {
        Self { text: text.into() }
    }
}

impl RenderOnce for DialogDescription {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        div()
            .text_color(cx.theme().colors.ink_muted)
            .child(self.text)
    }
}

/// The buttons of a dialog, on the right. Put the confirm action last.
#[derive(IntoElement)]
pub struct DialogFooter {
    children: Vec<AnyElement>,
}

impl DialogFooter {
    pub fn new() -> Self {
        Self {
            children: Vec::new(),
        }
    }
}

impl Default for DialogFooter {
    fn default() -> Self {
        Self::new()
    }
}

impl ParentElement for DialogFooter {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for DialogFooter {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = &cx.theme().colors;

        div()
            .flex()
            .flex_none()
            .justify_end()
            .gap(tokens::SPACE_2)
            .px(tokens::SPACE_4)
            .py(tokens::SPACE_3)
            .border_t_1()
            .border_color(colors.line)
            .bg(colors.surface)
            .children(self.children)
    }
}
