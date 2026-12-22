use super::open::{Delay, OpenProps, open_api};
use super::popover::Align;
use super::popup::Popup;
use gpui::{
    AnyElement, App, ElementId, IntoElement, ParentElement, Pixels, RenderOnce, Role, SharedString,
    Window, div, prelude::*, px,
};
use gpui_base::{Align as Spot, Placement};
use std::time::Duration;

/// The side of the trigger an [`Anchor`] panel opens on.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum AnchorSide {
    #[default]
    Bottom,
    Top,
    Left,
    Right,
}

/// What opens an [`Anchor`].
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum AnchorMode {
    /// A click, Enter or Space on the trigger. Focus moves into the panel.
    #[default]
    Click,
    /// The pointer over the trigger or the panel, or focus on the trigger. It never moves focus
    /// into the panel.
    Hover,
}

const CLOSE_DELAY: Duration = Duration::from_millis(150);

/// A floating panel attached to a trigger that has no style of its own: the content you pass
/// is all there is on screen, so draw it with tokens. Esc, a press outside or focus leaving it
/// closes it. When it does not fit on its side inside the window it opens on the opposite
/// side, and it shifts along the other axis to stay inside.
#[derive(IntoElement)]
pub struct Anchor {
    id: ElementId,
    trigger: Option<AnyElement>,
    children: Vec<AnyElement>,
    align: Align,
    flip: bool,
    label: Option<SharedString>,
    mode: AnchorMode,
    offset: Pixels,
    open: OpenProps,
    side: AnchorSide,
}

impl Anchor {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            trigger: None,
            children: Vec::new(),
            align: Align::default(),
            flip: true,
            label: None,
            mode: AnchorMode::default(),
            offset: px(4.0),
            open: OpenProps::default(),
            side: AnchorSide::default(),
        }
    }

    /// The element that opens the panel. Without one, the panel opens only through `open` or its
    /// handle, below where the component sits.
    pub fn trigger(mut self, trigger: impl IntoElement) -> Self {
        self.trigger = Some(trigger.into_any_element());
        self
    }

    /// Sets how the panel lines up with the trigger along its side. Default `Start`.
    pub fn align(mut self, align: Align) -> Self {
        self.align = align;
        self
    }

    /// Opens on the opposite side when the panel does not fit. Default `true`.
    pub fn flip(mut self, flip: bool) -> Self {
        self.flip = flip;
        self
    }

    /// Names the panel for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn mode(mut self, mode: AnchorMode) -> Self {
        self.mode = mode;
        self
    }

    /// Sets the gap between the trigger and the panel. Default 4px.
    pub fn offset(mut self, offset: Pixels) -> Self {
        self.offset = offset;
        self
    }

    /// Default `Bottom`.
    pub fn side(mut self, side: AnchorSide) -> Self {
        self.side = side;
        self
    }

    pub(crate) fn open_props(mut self, open: OpenProps) -> Self {
        self.open = open;
        self
    }

    open_api!(open);
}

impl ParentElement for Anchor {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Anchor {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let pending = Delay::keyed(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let is_open = layer.is_open(cx);
        let hover_mode = self.mode == AnchorMode::Hover;
        let placement = match self.side {
            AnchorSide::Bottom => Placement::Bottom,
            AnchorSide::Top => Placement::Top,
            AnchorSide::Left => Placement::Left,
            AnchorSide::Right => Placement::Right,
        };
        let align = match self.align {
            Align::Start => Spot::Start,
            Align::Center => Spot::Center,
            Align::End => Spot::End,
        };

        if hover_mode {
            window.use_keyed_state((self.id.clone(), "focus-watch"), cx, |window, cx| {
                let (shown, hidden) = (layer.clone(), layer.clone());
                let (shown_pending, hidden_pending) = (pending.clone(), pending.clone());

                [
                    window.on_focus_in(&focus, cx, move |window, cx| {
                        shown.set_after(true, Duration::ZERO, &shown_pending, window, cx)
                    }),
                    window.on_focus_out(&focus, cx, move |_, window, cx| {
                        hidden.set_after(false, CLOSE_DELAY, &hidden_pending, window, cx)
                    }),
                ]
            });
        }

        let note = layer.clone();
        let press = layer.clone();
        let keys = layer.clone();
        let keys_focus = focus.clone();
        let keys_pending = pending.clone();
        let hover = layer.clone();
        let hover_pending = pending.clone();
        let popup = Popup::new(
            self.id.clone(),
            self.trigger.unwrap_or_else(|| div().into_any_element()),
        )
            .place(placement, align)
            .flip(self.flip)
            .offset(self.offset)
            .on_key_down(move |event, window, cx| {
                let key = event.keystroke.key.as_str();
                let from_content = keys_focus.contains_focused(window, cx);

                if keys.escape(key, Some(&keys_pending), window, cx) {
                    cx.stop_propagation();
                } else if !hover_mode && matches!(key, "enter" | "space") && !from_content {
                    keys.toggle(window, cx);
                }
            });
        let popup = if hover_mode {
            popup
                .track_focus(&focus)
                .on_hover(move |hovered, window, cx| {
                    let delay = if *hovered {
                        Duration::ZERO
                    } else {
                        CLOSE_DELAY
                    };

                    hover.set_after(*hovered, delay, &hover_pending, window, cx);
                })
        } else {
            popup
                .capture_any_mouse_down(move |_, _, cx| note.note_press(cx))
                .on_click(move |_, window, cx| press.click_trigger(window, cx))
        };

        if !is_open {
            return popup;
        }

        let panel = layer.bare_panel().id((self.id.clone(), "panel"));

        if hover_mode {
            let keep = layer.clone();

            return popup.content(
                panel
                    .on_hover(move |hovered, window, cx| {
                        let delay = if *hovered {
                            Duration::ZERO
                        } else {
                            CLOSE_DELAY
                        };

                        keep.set_after(*hovered, delay, &pending, window, cx);
                    })
                    .children(self.children),
            );
        }

        layer.attach(&self.id, &focus, None, window, cx);

        popup.content(
            panel
                .role(Role::Dialog)
                .when_some(self.label, |panel, label| panel.aria_label(label))
                .track_focus(&focus)
                .tab_group()
                .children(self.children),
        )
    }
}
