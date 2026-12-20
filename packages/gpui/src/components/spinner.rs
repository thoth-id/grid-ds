use super::Size;
use crate::strings::ActiveStrings;
use crate::text::Text;
use gpui::{
    Animation, AnimationExt, App, Context, Div, ElementId, Hsla, IntoElement, Pixels, RenderOnce,
    Role, SharedString, Task, Window, div, prelude::*, px,
};
use std::time::Duration;

const TURN: Duration = Duration::from_secs(1);
const REDUCED_STEP: Duration = Duration::from_millis(750);
const IDLE_OPACITY: f32 = 0.2;

/// The turn of each square, in reading order, so the lit square goes around clockwise.
const SQUARE_TURNS: [usize; 4] = [0, 1, 3, 2];

/// Four squares that light up in turn, for a short wait.
#[derive(IntoElement)]
pub struct Spinner {
    id: ElementId,
    color: Option<Hsla>,
    label: Option<SharedString>,
    decorative: bool,
    size: Size,
}

impl Spinner {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            color: None,
            label: None,
            decorative: false,
            size: Size::default(),
        }
    }

    /// Defaults to the text colour of the parent.
    pub fn color(mut self, color: Hsla) -> Self {
        self.color = Some(color);
        self
    }

    /// Hides it from screen readers, for when the text next to it already says what is loading.
    pub fn decorative(mut self) -> Self {
        self.decorative = true;
        self
    }

    /// Sets what screen readers announce. Default "Loading".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn size(mut self, size: Size) -> Self {
        self.size = size;
        self
    }
}

impl RenderOnce for Spinner {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let color = self.color.unwrap_or_else(|| window.text_style().color);
        let (side, gap) = match self.size {
            Size::Sm => (px(12.0), px(2.0)),
            Size::Md => (px(16.0), px(2.0)),
            Size::Lg => (px(24.0), px(3.0)),
        };

        let squares = if cx.reduce_motion() {
            let clock = window.use_keyed_state("reduced-clock", cx, |_, cx| ReducedClock::new(cx));
            let turn = clock.read(cx).turn;

            squares(side, gap, color, |square| {
                if square == turn { 1.0 } else { IDLE_OPACITY }
            })
            .into_any_element()
        } else {
            div()
                .with_animation(
                    "turn",
                    Animation::new(TURN).repeat(),
                    move |element, time| {
                        element.child(squares(side, gap, color, |turn| fade(time, turn)))
                    },
                )
                .into_any_element()
        };

        div()
            .id(self.id)
            .flex_none()
            .size(side)
            .when(!self.decorative, |element| {
                let label = self.label.unwrap_or_else(|| cx.text(Text::SpinnerLoading));

                element.role(Role::Status).aria_label(label)
            })
            .child(squares)
    }
}

/// GPUI stops repeating animations under reduced motion, but a loader has to keep moving, slower.
struct ReducedClock {
    turn: usize,
    _ticks: Task<()>,
}

impl ReducedClock {
    fn new(cx: &mut Context<Self>) -> Self {
        let ticks = cx.spawn(async move |this, cx| {
            loop {
                cx.background_executor().timer(REDUCED_STEP).await;

                let updated = this.update(cx, |clock, cx| {
                    clock.turn = (clock.turn + 1) % SQUARE_TURNS.len();
                    cx.notify();
                });

                if updated.is_err() {
                    break;
                }
            }
        });

        Self {
            turn: 0,
            _ticks: ticks,
        }
    }
}

/// Opacity of a square at `time` (0 to 1): full at the start of its turn, idle half a cycle later.
fn fade(time: f32, turn: usize) -> f32 {
    let elapsed = (time - turn as f32 / SQUARE_TURNS.len() as f32).rem_euclid(1.0);

    (1.0 - elapsed * 2.0 * (1.0 - IDLE_OPACITY)).max(IDLE_OPACITY)
}

fn squares(side: Pixels, gap: Pixels, color: Hsla, opacity: impl Fn(usize) -> f32) -> Div {
    let square = (side - gap) / 2.0;

    div()
        .flex()
        .flex_wrap()
        .gap(gap)
        .size(side)
        .children(SQUARE_TURNS.map(|turn| div().size(square).bg(color.opacity(opacity(turn)))))
}

#[cfg(test)]
mod tests {
    use super::{IDLE_OPACITY, fade};

    #[test]
    fn each_square_is_brightest_on_its_turn() {
        assert_eq!(fade(0.0, 0), 1.0);
        assert_eq!(fade(0.25, 1), 1.0);
        assert_eq!(fade(0.5, 0), IDLE_OPACITY);
        assert_eq!(fade(0.0, 1), IDLE_OPACITY);
    }
}
