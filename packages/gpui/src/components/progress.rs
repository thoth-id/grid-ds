use super::Tone;
use crate::shared::changed;
use crate::theme::ActiveTheme;
use gpui::{
    Animation, AnimationExt, App, Context, ElementId, IntoElement, RenderOnce, Role, SharedString,
    Task, Window, div, ease_in_out, prelude::*, px, relative,
};
use std::time::{Duration, Instant};

/// The fill of a determinate bar changes width over 200ms in the React CSS.
const FILL: Duration = Duration::from_millis(200);
const SLIDE: Duration = Duration::from_millis(1200);
const PULSE: Duration = Duration::from_millis(2400);
const PULSE_TICK: Duration = Duration::from_millis(50);
const PULSE_LOW: f32 = 0.35;

/// How far a task is: a value from 0 to 100, or a moving bar when the value is unknown.
#[derive(IntoElement)]
pub struct Progress {
    id: ElementId,
    label: Option<SharedString>,
    tone: Tone,
    value: Option<f32>,
}

impl Progress {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            label: None,
            tone: Tone::default(),
            value: None,
        }
    }

    /// Sets what is in progress, such as "Upload". Screen readers announce it.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// `Success`, `Warning` and `Danger` colour the bar. Any other tone keeps it `primary`.
    pub fn tone(mut self, tone: Tone) -> Self {
        self.tone = tone;
        self
    }

    /// Percent from 0 to 100, clamped. Without a value the bar is indeterminate.
    pub fn value(mut self, value: f32) -> Self {
        self.value = Some(if value.is_nan() { 0.0 } else { value });
        self
    }
}

impl RenderOnce for Progress {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let fill = match self.tone {
            Tone::Success => colors.success,
            Tone::Warning => colors.warning,
            Tone::Danger => colors.danger,
            Tone::Neutral | Tone::Info => colors.primary,
        };
        let bar = div().absolute().top_0().bottom_0().bg(fill);
        let bar = match self.value {
            Some(value) => {
                let share = value.clamp(0.0, 100.0) / 100.0;
                let (previous, changes) = changed(window, cx, (self.id.clone(), "fill"), share);
                let bar = bar.left_0();

                if changes == 0 || cx.reduce_motion() {
                    bar.w(relative(share)).into_any_element()
                } else {
                    bar.with_animation(
                        ("fill", changes),
                        Animation::new(FILL).with_easing(emphasized),
                        move |bar, time| bar.w(relative(previous + (share - previous) * time)),
                    )
                    .into_any_element()
                }
            }
            None if cx.reduce_motion() => {
                let clock =
                    window.use_keyed_state(self.id.clone(), cx, |_, cx| PulseClock::new(cx));
                let opacity = pulse(clock.read(cx).started.elapsed());

                bar.left_0().w_full().opacity(opacity).into_any_element()
            }
            None => bar
                .w(relative(0.3))
                .with_animation(
                    "slide",
                    Animation::new(SLIDE).repeat().with_easing(emphasized),
                    |bar, time| bar.left(relative(-0.3 + 1.32 * time)),
                )
                .into_any_element(),
        };

        div()
            .id(self.id)
            .role(Role::ProgressIndicator)
            .relative()
            .h(px(4.0))
            .overflow_hidden()
            .bg(colors.surface_pressed)
            .aria_min_numeric_value(0.0)
            .aria_max_numeric_value(100.0)
            .when_some(self.value, |track, value| {
                track.aria_numeric_value(f64::from(value.clamp(0.0, 100.0)))
            })
            .when_some(self.label, |track, label| track.aria_label(label))
            .child(bar)
    }
}

/// Reduced motion: the bar fills the track and fades in and out in place.
struct PulseClock {
    started: Instant,
    _ticks: Task<()>,
}

impl PulseClock {
    fn new(cx: &mut Context<Self>) -> Self {
        let ticks = cx.spawn(async move |this, cx| {
            loop {
                cx.background_executor().timer(PULSE_TICK).await;

                if this.update(cx, |_, cx| cx.notify()).is_err() {
                    break;
                }
            }
        });

        Self {
            started: Instant::now(),
            _ticks: ticks,
        }
    }
}

/// Opacity `elapsed` into the pulse: low at the start, full halfway, low again at the end.
fn pulse(elapsed: Duration) -> f32 {
    let time = (elapsed.as_secs_f32() / PULSE.as_secs_f32()).rem_euclid(1.0);
    let half = if time < 0.5 {
        time * 2.0
    } else {
        2.0 - time * 2.0
    };

    PULSE_LOW + (1.0 - PULSE_LOW) * ease_in_out(half)
}

/// The curve `cubic-bezier(.2, 0, 0, 1)` of the React CSS, which starts fast and settles slowly.
pub(crate) fn emphasized(time: f32) -> f32 {
    const X1: f32 = 0.2;
    const X2: f32 = 0.0;
    const Y2: f32 = 1.0;

    let axis = |s: f32, p1: f32, p2: f32| {
        3.0 * (1.0 - s).powi(2) * s * p1 + 3.0 * (1.0 - s) * s * s * p2 + s.powi(3)
    };
    let (mut low, mut high) = (0.0_f32, 1.0_f32);

    for _ in 0..24 {
        let middle = (low + high) / 2.0;

        if axis(middle, X1, X2) < time {
            low = middle;
        } else {
            high = middle;
        }
    }

    axis((low + high) / 2.0, 0.0, Y2)
}

#[cfg(test)]
mod tests {
    use super::{PULSE_LOW, emphasized, pulse};
    use std::time::Duration;

    #[test]
    fn emphasized_curve_runs_from_zero_to_one_and_settles_early() {
        assert!(emphasized(0.0).abs() < 1e-3);
        assert!((emphasized(1.0) - 1.0).abs() < 1e-3);
        assert!(emphasized(0.5) > 0.8);
    }

    #[test]
    fn pulse_is_full_halfway_and_low_at_the_ends() {
        assert_eq!(pulse(Duration::ZERO), PULSE_LOW);
        assert_eq!(pulse(Duration::from_millis(1200)), 1.0);
        assert!((pulse(Duration::from_millis(2400)) - PULSE_LOW).abs() < 1e-3);
    }
}
