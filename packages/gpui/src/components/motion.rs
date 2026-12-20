//! The entry animations of floating layers, like the `gds-fade`, `gds-in`, `gds-sheet-*` and
//! `gds-mob-up` keyframes of the React CSS.

use super::progress::emphasized;
use crate::shared::{FAST, fade_layer, layer_scope};
use gpui::{
    Animation, AnimationExt, AnyElement, App, ElementId, IntoElement, ParentElement, Pixels,
    Styled, div, px,
};

/// Where a layer starts: its opacity and how far it sits from its place, which it leaves over
/// `FAST`. The offset moves the element without touching the layout.
#[derive(Clone, Copy, Debug, PartialEq)]
pub(crate) struct Enter {
    dx: Pixels,
    dy: Pixels,
    opacity: f32,
}

impl Enter {
    /// Scrims and tooltips: opacity only.
    pub const FADE: Self = Self::new(0.0, 0.0, 0.0);
    /// Panels, dialogs and toasts: 2px above their place.
    pub const POP: Self = Self::new(0.0, 0.0, -2.0);
    /// A side sheet coming in from the left.
    pub const FROM_LEFT: Self = Self::new(0.5, -12.0, 0.0);
    /// A side sheet coming in from the right.
    pub const FROM_RIGHT: Self = Self::new(0.5, 12.0, 0.0);
    /// A sheet that rises from the bottom edge.
    pub const FROM_BOTTOM: Self = Self::new(0.5, 0.0, 12.0);
    /// A bottom sheet or action sheet on a phone.
    pub const RISE: Self = Self::new(0.5, 0.0, 16.0);

    const fn new(opacity: f32, dx: f32, dy: f32) -> Self {
        Self {
            dx: px(dx),
            dy: px(dy),
            opacity,
        }
    }

    /// The opacity and the offset along x and y after `time`, from 0 to 1.
    fn at(self, time: f32) -> (f32, Pixels, Pixels) {
        let left = 1.0 - time;

        (
            self.opacity + (1.0 - self.opacity) * time,
            self.dx * left,
            self.dy * left,
        )
    }
}

/// Plays `enter` on an element when it first appears, keyed by `id`. The state of the animation
/// goes when the layer stops rendering, so opening it again plays it again. Without motion the
/// element stays as it is.
pub(crate) fn animate<E: IntoElement + Styled + 'static>(
    element: E,
    id: impl Into<ElementId>,
    enter: Enter,
    cx: &App,
) -> AnyElement {
    if cx.reduce_motion() {
        return element.into_any_element();
    }

    let animated = element
        .with_animation(
            id,
            Animation::new(FAST).with_easing(emphasized),
            move |element, time| {
                let (opacity, dx, dy) = enter.at(time);

                fade_layer(opacity);

                let element = element.opacity(opacity);

                // A relative position would override an element that is absolute, like a scrim.
                if enter.dx == px(0.0) && enter.dy == px(0.0) {
                    return element;
                }

                element.relative().left(dx).top(dy)
            },
        )
        .into_any_element();

    layer_scope(animated).into_any_element()
}

/// Like [`animate`] for an element that cannot be styled, such as a component: it goes inside a
/// `Div` that takes the animation.
pub(crate) fn animate_child(
    child: impl IntoElement,
    id: impl Into<ElementId>,
    enter: Enter,
    cx: &App,
) -> AnyElement {
    // A flex column, like the positioner it sits in, so a panel with `max_h` and a `flex_1` list
    // keeps its list inside instead of spilling below its border.
    animate(div().flex().flex_col().child(child), id, enter, cx)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn enter_runs_from_its_start_to_rest() {
        assert_eq!(Enter::POP.at(0.0), (0.0, px(0.0), px(-2.0)));
        assert_eq!(Enter::FROM_LEFT.at(0.0), (0.5, px(-12.0), px(0.0)));
        assert_eq!(Enter::RISE.at(1.0), (1.0, px(0.0), px(0.0)));
    }

    #[test]
    fn enter_is_halfway_at_half_time() {
        assert_eq!(Enter::FROM_RIGHT.at(0.5), (0.75, px(6.0), px(0.0)));
    }
}
