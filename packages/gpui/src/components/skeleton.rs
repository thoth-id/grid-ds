use crate::theme::ActiveTheme;
use gpui::{
    Animation, AnimationExt, App, DefiniteLength, IntoElement, Length, RenderOnce, Window, div,
    ease_in_out, prelude::*, px, relative,
};
use std::time::Duration;

const PULSE: Duration = Duration::from_millis(1400);
const DIMMED_OPACITY: f32 = 0.5;

/// A grey block that stands in for content while it loads. It is hidden from screen readers.
#[derive(IntoElement)]
pub struct Skeleton {
    height: DefiniteLength,
    width: Length,
}

impl Skeleton {
    pub fn new() -> Self {
        Self {
            height: px(16.0).into(),
            width: relative(1.0).into(),
        }
    }

    /// Default 16px.
    pub fn height(mut self, height: impl Into<DefiniteLength>) -> Self {
        self.height = height.into();
        self
    }

    /// Default the whole width of the container.
    pub fn width(mut self, width: impl Into<Length>) -> Self {
        self.width = width.into();
        self
    }
}

impl RenderOnce for Skeleton {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        div()
            .flex_none()
            .w(self.width)
            .h(self.height)
            .bg(cx.theme().colors.surface_pressed)
            .with_animation(
                "pulse",
                Animation::new(PULSE).repeat(),
                |block, time| block.opacity(opacity(time)),
            )
    }
}

/// Full at the start, dimmed halfway, full again at the end, easing in each half.
fn opacity(time: f32) -> f32 {
    let half = if time < 0.5 { time * 2.0 } else { 2.0 - time * 2.0 };

    1.0 - (1.0 - DIMMED_OPACITY) * ease_in_out(half)
}

#[cfg(test)]
mod tests {
    use super::{DIMMED_OPACITY, opacity};

    #[test]
    fn pulse_dims_halfway_and_returns() {
        assert_eq!(opacity(0.0), 1.0);
        assert_eq!(opacity(0.5), DIMMED_OPACITY);
        assert_eq!(opacity(1.0), 1.0);
    }
}
