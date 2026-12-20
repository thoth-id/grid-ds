use super::progress::emphasized;
use crate::density::Density;
use crate::shared::{FAST, changed, focus_ring, mix};
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    Animation, AnimationExt, App, CursorStyle, Div, ElementId, Hsla, IntoElement, Pixels,
    RenderOnce, SharedString, Window, div, prelude::*, px,
};
use gpui_base::Switch;

type ChangeHandler = Box<dyn Fn(bool, &mut Window, &mut App)>;

/// Height of the row of a switch: the touch target of the App density.
fn row_height(density: Density) -> Pixels {
    match density {
        Density::Comfortable => px(44.0),
        _ => px(0.0),
    }
}

/// The track, edge and thumb colours of a switch that is on or off.
type Palette = (Hsla, Hsla, Hsla);

/// Returns the track of a switch with its thumb `on` of the way from off to on.
fn switch_track(off: Palette, on: Palette, progress: f32) -> Div {
    div()
        .flex()
        .flex_none()
        .items_center()
        .w(px(32.0))
        .h(px(18.0))
        .p(px(2.0))
        .border_1()
        .border_color(mix(off.1, on.1, progress))
        .bg(mix(off.0, on.0, progress))
        .child(
            div()
                .ml(px(14.0 * progress))
                .size(px(12.0))
                .bg(mix(off.2, on.2, progress)),
        )
}

/// A square toggle for a setting that takes effect at once. Label the setting, not the state.
#[derive(IntoElement)]
pub struct InputSwitch {
    id: ElementId,
    checked: bool,
    disabled: bool,
    label: Option<SharedString>,
    locked: bool,
    on_checked_change: Option<ChangeHandler>,
}

impl InputSwitch {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            checked: false,
            disabled: false,
            label: None,
            locked: false,
            on_checked_change: None,
        }
    }

    pub fn checked(mut self, checked: bool) -> Self {
        self.checked = checked;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Text next to the switch. Unlike other fields it is not drawn above.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// The value is fixed: the switch can be focused and is announced, but a click or a key does
    /// not change it.
    pub fn locked(mut self, locked: bool) -> Self {
        self.locked = locked;
        self
    }

    pub fn on_checked_change(
        mut self,
        handler: impl Fn(bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_checked_change = Some(Box::new(handler));
        self
    }
}

impl RenderOnce for InputSwitch {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let focus = window
            .use_keyed_state(self.id.clone(), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let (_, changes) = changed(window, cx, (self.id.clone(), "checked"), self.checked);
        let animates = changes > 0 && !cx.reduce_motion();
        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);
        let shows_focus =
            !self.disabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let off = (colors.surface_pressed, colors.line_strong, colors.ink_muted);
        let on = if self.locked {
            (colors.surface, colors.line_strong, colors.ink)
        } else {
            (colors.primary, colors.primary, colors.on_primary)
        };
        let checked = self.checked;
        let track = if animates {
            div()
                .id((self.id.clone(), format!("slide-{changes}")))
                .with_animation(
                    (self.id.clone(), format!("slide-{changes}")),
                    Animation::new(FAST).with_easing(emphasized),
                    move |wrapper, time| {
                        wrapper.child(switch_track(
                            off,
                            on,
                            if checked { time } else { 1.0 - time },
                        ))
                    },
                )
                .into_any_element()
        } else {
            switch_track(off, on, if checked { 1.0 } else { 0.0 }).into_any_element()
        };

        Switch::new(self.id)
            .checked(self.checked)
            .disabled(self.disabled)
            .track_focus(&focus)
            .when_some(self.label.clone(), |switch, label| {
                switch.accessibility_label(label)
            })
            .when_some(
                self.on_checked_change.filter(|_| !self.locked),
                |switch, handler| {
                    switch.on_change(move |next, _, window, cx| handler(next, window, cx))
                },
            )
            .flex()
            .flex_none()
            .items_center()
            .gap(tokens::SPACE_2)
            .min_h(row_height(density))
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(density.text_size())
            .line_height(density.line_height())
            .when(!self.disabled && !self.locked, |switch| {
                switch.cursor_pointer()
            })
            .when(self.locked, |switch| switch.cursor_default())
            .when(self.disabled, |switch| {
                switch
                    .opacity(0.45)
                    .cursor(CursorStyle::OperationNotAllowed)
            })
            .child(
                div()
                    .relative()
                    .flex_none()
                    .child(track)
                    .when(shows_focus, |track| track.child(focus_ring(px(2.0), cx))),
            )
            .children(self.label)
    }
}
