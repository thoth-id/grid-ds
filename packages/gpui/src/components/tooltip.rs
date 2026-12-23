use super::motion::Enter;
use super::open::{Delay, OpenProps, open_api};
use super::popup::Popup;
use crate::theme::ActiveTheme;
use gpui::{
    Anchor, AnyElement, App, ElementId, IntoElement, RenderOnce, Role, SharedString, Window, div,
    prelude::*, px,
};
use std::time::Duration;

/// Which side of the trigger the tooltip sits on.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum TooltipSide {
    #[default]
    Top,
    Bottom,
    /// Beside the trigger, on the left when it does not fit.
    Right,
}

/// A short label that names a control on hover or focus. Never put anything interactive or
/// essential in it.
#[derive(IntoElement)]
pub struct Tooltip {
    id: ElementId,
    trigger: AnyElement,
    content: SharedString,
    delay: Duration,
    open: OpenProps,
    side: TooltipSide,
}

impl Tooltip {
    /// `trigger` is one focusable element, such as a button.
    pub fn new(
        id: impl Into<ElementId>,
        trigger: impl IntoElement,
        content: impl Into<SharedString>,
    ) -> Self {
        Self {
            id: id.into(),
            trigger: trigger.into_any_element(),
            content: content.into(),
            delay: Duration::from_millis(400),
            open: OpenProps::default(),
            side: TooltipSide::default(),
        }
    }

    /// Sets how long the pointer or focus rests on the trigger before it shows. Default 400ms.
    pub fn delay(mut self, delay: Duration) -> Self {
        self.delay = delay;
        self
    }

    pub fn side(mut self, side: TooltipSide) -> Self {
        self.side = side;
        self
    }

    open_api!(open);
}

impl RenderOnce for Tooltip {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let pending = Delay::keyed(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let delay = self.delay;

        window.use_keyed_state((self.id.clone(), "focus-watch"), cx, |window, cx| {
            let (shown, hidden) = (layer.clone(), layer.clone());
            let (shown_pending, hidden_pending) = (pending.clone(), pending.clone());

            [
                window.on_focus_in(&focus, cx, move |window, cx| {
                    shown.set_after(true, delay, &shown_pending, window, cx)
                }),
                window.on_focus_out(&focus, cx, move |_, window, cx| {
                    hidden.cancel_delay(&hidden_pending, cx);
                    hidden.set(false, window, cx)
                }),
            ]
        });

        let (anchor, gap) = match self.side {
            TooltipSide::Top => (Anchor::BottomCenter, px(6.0)),
            TooltipSide::Bottom => (Anchor::TopCenter, px(6.0)),
            TooltipSide::Right => (Anchor::LeftCenter, px(6.0)),
        };
        let hover = layer.clone();
        let hover_pending = pending.clone();
        let keys = layer.clone();
        let popup = Popup::new(self.id.clone(), self.trigger)
            .track_focus(&focus)
            .anchor(anchor)
            .enter(Enter::FADE)
            .offset(gap)
            .on_hover(move |hovered, window, cx| {
                if *hovered {
                    hover.set_after(true, delay, &hover_pending, window, cx);
                } else {
                    hover.cancel_delay(&hover_pending, cx);
                    hover.set(false, window, cx);
                }
            })
            .on_key_down(move |event, window, cx| {
                keys.escape(&event.keystroke.key, Some(&pending), window, cx);
            });

        if !layer.is_open(cx) {
            return popup;
        }

        let colors = &cx.theme().colors;

        popup.content(
            div()
                .id((self.id, "tip"))
                .role(Role::Tooltip)
                .px(px(8.0))
                .py(px(4.0))
                .bg(colors.ink)
                .text_color(colors.bg)
                .text_size(px(12.0))
                .line_height(px(16.0))
                .whitespace_nowrap()
                .child(self.content),
        )
    }
}
