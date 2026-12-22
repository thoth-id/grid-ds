//! The modal layer under dialogs and sheets: scrim, focus trap, Esc and focus return.

use super::motion::{Enter, animate};
use super::open::Layer;
use crate::shared::force_ring;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, Div, ElementId, FocusHandle, IntoElement, MouseButton, RenderOnce,
    SharedString, Stateful, Window, div, prelude::*,
};
use gpui_base::input::Escape;
use gpui_base::{AlertDialog, Dialog, FocusTrapElement};

/// Where a modal sits over the scrim.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub(crate) enum Placement {
    Center,
    Top,
    Left,
    Right,
    Bottom,
}

/// A modal over a scrim: focus stays inside it, Esc and a press on the scrim close it, and focus
/// returns to where it was.
#[derive(IntoElement)]
pub(crate) struct Modal {
    id: ElementId,
    layer: Layer,
    focus: FocusHandle,
    initial_focus: Option<FocusHandle>,
    skip_focus: Option<FocusHandle>,
    alert: bool,
    blocked: bool,
    contained: bool,
    dismissible: bool,
    enter: Option<Enter>,
    label: Option<SharedString>,
    placement: Placement,
    popup: Stateful<Div>,
}

impl Modal {
    pub fn new(
        id: impl Into<ElementId>,
        layer: &Layer,
        focus: &FocusHandle,
        popup: Stateful<Div>,
    ) -> Self {
        Self {
            id: id.into(),
            layer: layer.clone(),
            focus: focus.clone(),
            initial_focus: None,
            skip_focus: None,
            alert: false,
            blocked: false,
            contained: false,
            dismissible: true,
            enter: None,
            label: None,
            placement: Placement::Center,
            popup,
        }
    }

    /// A modal that is not dismissible ignores Esc and a press on the scrim, and closes only
    /// when its own buttons or the caller say so.
    pub fn dismissible(mut self, dismissible: bool) -> Self {
        self.dismissible = dismissible;
        self
    }

    /// An alert dialog only closes from its own buttons and Esc, not from a press on the scrim.
    pub fn alert(mut self, alert: bool) -> Self {
        self.alert = alert;
        self
    }

    /// Ignores every way of closing, such as while an action runs.
    pub fn blocked(mut self, blocked: bool) -> Self {
        self.blocked = blocked;
        self
    }

    /// Draws the scrim and the popup inside the parent element instead of over the window. The
    /// parent clips them, and its size is the area the popup sits in.
    pub fn contained(mut self, contained: bool) -> Self {
        self.contained = contained;
        self
    }

    /// Sets how the popup appears. By default it follows the placement: a pop at the centre and
    /// the top, a slide from the edge for a side or bottom sheet.
    pub fn enter(mut self, enter: Enter) -> Self {
        self.enter = Some(enter);
        self
    }

    pub fn initial_focus(mut self, focus: Option<FocusHandle>) -> Self {
        self.initial_focus = focus;
        self
    }

    /// Without an initial focus, focus goes to the first control in the panel except this one,
    /// or to the panel itself when there is none.
    pub fn skip_focus(mut self, focus: Option<FocusHandle>) -> Self {
        self.skip_focus = focus;
        self
    }

    pub fn label(mut self, label: Option<SharedString>) -> Self {
        self.label = label;
        self
    }

    pub fn placement(mut self, placement: Placement) -> Self {
        self.placement = placement;
        self
    }

    fn entry(&self) -> Enter {
        self.enter.unwrap_or(match self.placement {
            Placement::Center | Placement::Top => Enter::POP,
            Placement::Left => Enter::FROM_LEFT,
            Placement::Right => Enter::FROM_RIGHT,
            Placement::Bottom => Enter::FROM_BOTTOM,
        })
    }
}

macro_rules! host {
    ($kind:ident, $modal:expr, $top:expr, $cx:expr, $tweak:expr) => {{
        let modal = $modal;
        let layer = modal.layer.clone();
        let blocked = modal.blocked;
        let scrim = $cx.theme().colors.scrim;
        let enter = modal.entry();
        let host = $kind::new($cx)
            .focus_handle(modal.focus.clone())
            .open(true)
            .close_on_escape(false)
            .backdrop(animate(
                div().size_full().bg(scrim),
                (modal.id.clone(), "scrim-enter"),
                Enter::FADE,
                $cx,
            ))
            .popup(animate(
                modal.popup,
                (modal.id.clone(), "enter"),
                enter,
                $cx,
            ))
            .on_cancel(move |_, window, cx| {
                if !blocked {
                    layer.set(false, window, cx);
                }

                false
            })
            .on_ok(|_, _, _| false);
        let host = $tweak(host);
        let host = match modal.label {
            Some(label) => host.accessibility_label(label),
            None => host,
        };
        let padding = tokens::SPACE_4;

        match modal.placement {
            Placement::Center => host.p(padding),
            Placement::Top => host.items_start().pt($top).px(padding),
            Placement::Left => host.items_stretch().justify_start(),
            Placement::Right => host.items_stretch().justify_end(),
            Placement::Bottom => host.items_end().justify_center(),
        }
        .into_any_element()
    }};
}

impl RenderOnce for Modal {
    fn render(mut self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        if !self.layer.is_open(cx) {
            return div().id(self.id).into_any_element();
        }

        self.layer.track_content(&self.focus, cx);

        match (&self.initial_focus, &self.skip_focus) {
            (None, Some(skip)) if self.layer.take_focus(cx) => {
                let (host, skip) = (self.focus.clone(), skip.clone());

                window.defer(cx, move |window, cx| {
                    host.focus(window, cx);
                    window.focus_next(cx);

                    if skip.is_focused(window) {
                        host.focus(window, cx);
                    }

                    force_ring(window, cx);
                });
            }
            (initial, _) => {
                let target = initial.clone().unwrap_or(self.focus.clone());

                if self.layer.take_focus(cx) {
                    window.defer(cx, move |window, cx| {
                        target.focus(window, cx);
                        force_ring(window, cx);
                    });
                }
            }
        }

        let blocked = self.blocked;
        let esc_blocked = blocked || !self.dismissible;
        let id = self.id.clone();
        let top = window.viewport_size().height * 0.15;
        let (by_key, by_action, by_host) =
            (self.layer.clone(), self.layer.clone(), self.layer.clone());
        let focus = self.focus.clone();

        // Keys typed in the panel reach only its own handlers, and a field in it handles Escape as
        // an action, so Escape is listened to in both ways, and on the host when it holds focus.
        self.popup = self
            .popup
            .on_key_down(move |event, window, cx| {
                if event.keystroke.key == "escape" {
                    if !esc_blocked {
                        by_key.set(false, window, cx);
                    }
                    cx.stop_propagation();
                }
            })
            .on_action(move |_: &Escape, window, cx| {
                if !esc_blocked {
                    by_action.set(false, window, cx);
                }
            });

        if self.contained {
            let scrim = cx.theme().colors.scrim;
            let enter = self.entry();
            let (alert, dismissible, layer, host_focus) = (
                self.alert,
                self.dismissible,
                self.layer.clone(),
                self.focus.clone(),
            );
            let trap = format!("modal-{id:?}");
            let host = div()
                .id((id.clone(), "contained"))
                .occlude()
                .absolute()
                .inset_0()
                .flex()
                .items_end()
                .justify_center()
                .track_focus(&self.focus)
                .focus_trap(trap, &host_focus)
                .child(animate(
                    div()
                        .id((id.clone(), "scrim"))
                        .absolute()
                        .inset_0()
                        .bg(scrim)
                        .on_any_mouse_down(move |event, window, cx| {
                            cx.stop_propagation();

                            if event.button == MouseButton::Left && !alert && dismissible && !blocked {
                                layer.set(false, window, cx);
                            }
                        }),
                    (id.clone(), "scrim-enter"),
                    Enter::FADE,
                    cx,
                ))
                .child(animate(self.popup, (id.clone(), "enter"), enter, cx));

            return div()
                .id(id)
                .absolute()
                .inset_0()
                .on_key_down(move |event, window, cx| {
                    if event.keystroke.key == "escape" && focus.contains_focused(window, cx) {
                        if !esc_blocked {
                            by_host.set(false, window, cx);
                        }
                        cx.stop_propagation();
                    }
                })
                .child(host)
                .into_any_element();
        }

        let dismissible = self.dismissible;
        let host = if self.alert {
            host!(AlertDialog, self, top, cx, |host| host)
        } else {
            host!(Dialog, self, top, cx, |host: Dialog| host
                .close_on_backdrop_press(dismissible))
        };

        div()
            .id(id)
            .on_key_down(move |event, window, cx| {
                if event.keystroke.key == "escape" && focus.contains_focused(window, cx) {
                    if !esc_blocked {
                        by_host.set(false, window, cx);
                    }
                    cx.stop_propagation();
                }
            })
            .child(host)
            .into_any_element()
    }
}

/// Wraps the element that opens a modal: a click or Enter or Space on it opens the layer.
pub(crate) fn trigger(id: ElementId, layer: &Layer, trigger: AnyElement) -> Stateful<Div> {
    let (press, keys) = (layer.clone(), layer.clone());

    div()
        .id(id)
        .on_click(move |_, window, cx| press.set(true, window, cx))
        .on_key_down(move |event, window, cx| {
            if matches!(event.keystroke.key.as_str(), "enter" | "space") {
                keys.set(true, window, cx);
            }
        })
        .child(trigger)
}
