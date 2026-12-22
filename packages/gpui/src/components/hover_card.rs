use super::open::{Delay, Layer, OpenProps, open_api};
use super::popover::Align;
use super::popup::Popup;
use crate::shared::floating;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, Global, IntoElement, ParentElement, Pixels, RenderOnce, Window,
    div, prelude::*, px,
};
use std::time::Duration;

/// The card the pointer or focus opened last. Opening another one closes it at once.
#[derive(Default)]
struct Shown(Option<Layer>);

impl Global for Shown {}

/// Takes the place of the card that was open, which closes at once.
fn claim(layer: &Layer, window: &mut Window, cx: &mut App) {
    let previous = cx.default_global::<Shown>().0.replace(layer.clone());

    if let Some(previous) = previous
        && !previous.is(layer)
    {
        window.defer(cx, move |window, cx| previous.set(false, window, cx));
    }
}

/// A square card that previews a link or a name when the pointer rests on its trigger or the
/// trigger gets keyboard focus. Touch does not open it and it is not announced, so everything
/// in it must also exist on the page the trigger leads to.
#[derive(IntoElement)]
pub struct HoverCard {
    id: ElementId,
    trigger: Option<AnyElement>,
    children: Vec<AnyElement>,
    align: Align,
    close_delay: Duration,
    open: OpenProps,
    open_delay: Duration,
    width: Pixels,
}

impl HoverCard {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            trigger: None,
            children: Vec::new(),
            align: Align::default(),
            close_delay: Duration::from_millis(300),
            open: OpenProps::default(),
            open_delay: Duration::from_millis(700),
            width: px(280.0),
        }
    }

    /// The element that opens the card, which must be focusable, such as a link or a button. Without one, the card opens only through `open` or its
    /// handle, below where the component sits.
    pub fn trigger(mut self, trigger: impl IntoElement) -> Self {
        self.trigger = Some(trigger.into_any_element());
        self
    }

    pub fn align(mut self, align: Align) -> Self {
        self.align = align;
        self
    }

    /// Sets how long the card stays after the pointer or focus leaves. Default 300ms.
    pub fn close_delay(mut self, delay: Duration) -> Self {
        self.close_delay = delay;
        self
    }

    /// Sets how long the pointer or focus rests on the trigger before it opens. Default 700ms.
    pub fn open_delay(mut self, delay: Duration) -> Self {
        self.open_delay = delay;
        self
    }

    /// Default 280px.
    pub fn width(mut self, width: Pixels) -> Self {
        self.width = width;
        self
    }

    open_api!(open);
}

impl ParentElement for HoverCard {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for HoverCard {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let pending = Delay::keyed(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let (open_delay, close_delay) = (self.open_delay, self.close_delay);

        window.use_keyed_state((self.id.clone(), "focus-watch"), cx, |window, cx| {
            let (shown, hidden) = (layer.clone(), layer.clone());
            let (shown_pending, hidden_pending) = (pending.clone(), pending.clone());

            [
                window.on_focus_in(&focus, cx, move |window, cx| {
                    shown.set_after(true, open_delay, &shown_pending, window, cx)
                }),
                window.on_focus_out(&focus, cx, move |_, window, cx| {
                    hidden.set_after(false, close_delay, &hidden_pending, window, cx)
                }),
            ]
        });

        let hover = layer.clone();
        let hover_pending = pending.clone();
        let keys = layer.clone();
        let keys_pending = pending.clone();
        let popup = Popup::new(
            self.id.clone(),
            self.trigger.unwrap_or_else(|| div().into_any_element()),
        )
            .track_focus(&focus)
            .anchor(self.align.below())
            .offset(px(4.0))
            .on_hover(move |hovered, window, cx| {
                let delay = if *hovered { open_delay } else { close_delay };

                hover.set_after(*hovered, delay, &hover_pending, window, cx);
            })
            .on_key_down(move |event, window, cx| {
                if keys.escape(&event.keystroke.key, Some(&keys_pending), window, cx) {
                    cx.stop_propagation();
                }
            });

        if !layer.is_open(cx) {
            return popup;
        }

        claim(&layer, window, cx);

        let density = cx.theme().density;
        let hover = layer.clone();

        popup.content(
            floating(cx)
                .id((self.id, "card"))
                .w(self.width)
                .px(tokens::SPACE_4)
                .py(tokens::SPACE_3)
                .text_size(density.text_size())
                .line_height(density.line_height())
                .on_hover(move |hovered, window, cx| {
                    let delay = if *hovered {
                        Duration::ZERO
                    } else {
                        close_delay
                    };

                    hover.set_after(*hovered, delay, &pending, window, cx);
                })
                .children(self.children),
        )
    }
}
