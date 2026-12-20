use super::input::{
    AffixButton, InputState, Metrics, Options, Variation, input_affixes, input_options, text_field,
};
use crate::core::numbers::{self, Parsed, Separators};
use crate::icon_name::IconName;
use crate::strings::{ActiveStrings, Language, Strings};
use crate::text::Text;
use gpui::{
    Action, App, Context, Div, ElementId, Entity, IntoElement, RenderOnce, SharedString, Task,
    Window, prelude::*,
};
use gpui_base::input::{MoveDown, MoveEnd, MoveHome, MovePageDown, MovePageUp, MoveUp};
use std::rc::Rc;
use std::time::Duration;

/// How a number field reads, writes and moves its value.
#[derive(Clone, Copy, Debug, PartialEq)]
pub(crate) struct NumberRules {
    pub language: Language,
    pub max: Option<f64>,
    pub min: Option<f64>,
    pub precision: Option<usize>,
    pub step: f64,
}

impl Default for NumberRules {
    fn default() -> Self {
        Self {
            language: Language::En,
            max: None,
            min: None,
            precision: None,
            step: 1.0,
        }
    }
}

impl NumberRules {
    fn separators(&self) -> Separators {
        match self.language {
            Language::En => Separators {
                decimal: '.',
                group: ',',
            },
            Language::PtBr => Separators {
                decimal: ',',
                group: '.',
            },
        }
    }

    /// Returns the decimals kept when snapping: the precision, or the decimals of the step.
    fn digits(&self) -> usize {
        self.precision
            .unwrap_or_else(|| numbers::decimals(self.step))
    }

    pub fn parse(&self, text: &str) -> Parsed {
        numbers::parse(text, self.separators())
    }

    pub fn format(&self, value: f64) -> String {
        let max = self.precision.unwrap_or_else(|| self.digits().max(10));

        numbers::format(value, self.separators(), self.precision.unwrap_or(0), max)
    }

    pub fn clamp(&self, value: f64) -> f64 {
        value
            .max(self.min.unwrap_or(f64::NEG_INFINITY))
            .min(self.max.unwrap_or(f64::INFINITY))
    }

    /// Rounds away the noise of floating point sums, such as 0.1 + 0.2.
    pub fn snap(&self, value: f64) -> f64 {
        let scale = 10f64.powi(self.digits() as i32);

        (value * scale).round() / scale
    }
}

/// A field for quantities and amounts, with buttons and arrow keys that step the value.
/// The value is [`InputState::number`]: `None` while the field is empty.
#[derive(IntoElement)]
pub struct InputNumber {
    id: ElementId,
    state: Entity<InputState>,
    decrease_label: Option<SharedString>,
    increase_label: Option<SharedString>,
    language: Option<Language>,
    max: Option<f64>,
    min: Option<f64>,
    options: Options,
    precision: Option<usize>,
    step: f64,
}

impl InputNumber {
    pub fn new(id: impl Into<ElementId>, state: &Entity<InputState>) -> Self {
        Self {
            id: id.into(),
            state: state.clone(),
            decrease_label: None,
            increase_label: None,
            language: None,
            max: None,
            min: None,
            options: Options::default(),
            precision: None,
            step: 1.0,
        }
    }

    /// Sets the name of the decrease button for screen readers.
    pub fn decrease_label(mut self, label: impl Into<SharedString>) -> Self {
        self.decrease_label = Some(label.into());
        self
    }

    /// Sets the name of the increase button for screen readers.
    pub fn increase_label(mut self, label: impl Into<SharedString>) -> Self {
        self.increase_label = Some(label.into());
        self
    }

    /// Sets the separators used to read and write the number. Defaults to the language of the app.
    pub fn locale(mut self, language: Language) -> Self {
        self.language = Some(language);
        self
    }

    pub fn max(mut self, max: f64) -> Self {
        self.max = Some(max);
        self
    }

    pub fn min(mut self, min: f64) -> Self {
        self.min = Some(min);
        self
    }

    /// Sets a fixed number of decimal places. Defaults to the decimals of the step.
    pub fn precision(mut self, precision: usize) -> Self {
        self.precision = Some(precision);
        self
    }

    /// Sets how much the buttons and the arrow keys move the value. Default 1.
    pub fn step(mut self, step: f64) -> Self {
        self.step = step;
        self
    }

    input_options!();
    input_affixes!();
}

impl RenderOnce for InputNumber {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let rules = NumberRules {
            language: self
                .language
                .unwrap_or_else(|| cx.global::<Strings>().language()),
            max: self.max,
            min: self.min,
            precision: self.precision,
            step: if self.step == 0.0 { 1.0 } else { self.step },
        };

        self.state
            .update(cx, |state, cx| state.sync_number(rules, window, cx));

        let metrics = Metrics::new(self.options.size, cx);
        let number = self.state.read(cx).number();
        let frozen = self.options.locked || self.options.disabled;
        let at_min = number
            .zip(rules.min)
            .is_some_and(|(value, min)| value <= min);
        let at_max = number
            .zip(rules.max)
            .is_some_and(|(value, max)| value >= max);
        let decrease_label = self
            .decrease_label
            .unwrap_or_else(|| cx.text(Text::NumberInputDecrease));
        let increase_label = self
            .increase_label
            .unwrap_or_else(|| cx.text(Text::NumberInputIncrease));
        let mut stepper =
            |name: &'static str, icon, label: SharedString, direction: f64, off: bool| {
                let id: ElementId = (self.id.clone(), name).into();
                let hold = window.use_keyed_state((id.clone(), "hold"), cx, |_, _| Hold::default());
                let state = self.state.clone();
                let release = hold.clone();

                AffixButton {
                    focusable: false,
                    icon,
                    id,
                    label,
                    on_click: None,
                    on_press: Some(Box::new(move |window, cx| {
                        press(&state, &hold, direction, window, cx);
                    })),
                    on_release: Some(Rc::new(move |_, cx| {
                        release.update(cx, |hold, _| hold.task = None);
                    })),
                    pressed: None,
                }
                .render(direction > 0.0, off || frozen, metrics, window, cx)
            };
        let mut variation = Variation {
            centered: true,
            tabular: true,
            ..Variation::default()
        };

        variation.leading.push(stepper(
            "decrease",
            IconName::Remove,
            decrease_label,
            -1.0,
            at_min,
        ));
        variation.trailing.push(stepper(
            "increase",
            IconName::Add,
            increase_label,
            1.0,
            at_max,
        ));

        if !self.options.locked {
            let state = self.state.clone();

            variation.wrap = Some(Box::new(move |wrapper| key_steps(wrapper, &state, rules)));
        }

        text_field(self.id, &self.state, self.options, variation, window, cx)
    }
}

/// How long a stepper is held before it repeats, and how often it repeats after that.
const REPEAT_DELAY: Duration = Duration::from_millis(400);
const REPEAT_INTERVAL: Duration = Duration::from_millis(60);

/// The repeat of a held stepper. Dropping it, when the button is released or goes away, stops it.
#[derive(Default)]
struct Hold {
    task: Option<Task<()>>,
}

/// Steps once, then keeps stepping while the button is held, until the number stops moving.
fn press(
    state: &Entity<InputState>,
    hold: &Entity<Hold>,
    direction: f64,
    window: &mut Window,
    cx: &mut App,
) {
    state.update(cx, |state, cx| {
        state.step_number(direction, window, cx);
        state.focus(window, cx);
    });

    let state = state.clone();
    let task = window.spawn(cx, async move |cx| {
        cx.background_executor().timer(REPEAT_DELAY).await;

        loop {
            let moved = cx
                .update(|window, cx| {
                    window.is_window_active()
                        && state.update(cx, |state, cx| state.step_number(direction, window, cx))
                })
                .unwrap_or(false);

            if !moved {
                break;
            }

            cx.background_executor().timer(REPEAT_INTERVAL).await;
        }
    });

    hold.update(cx, |hold, _| hold.task = Some(task));
}

type KeyStep = dyn Fn(&mut InputState, &mut Window, &mut Context<InputState>) -> bool;

/// Runs `step` before the editor moves the caret. When it returns true the editor does not move it.
fn on_key<A: Action>(
    wrapper: Div,
    state: &Entity<InputState>,
    step: impl Fn(&mut InputState, &mut Window, &mut Context<InputState>) -> bool + 'static,
) -> Div {
    let state = state.clone();
    let step: Box<KeyStep> = Box::new(step);

    wrapper.capture_action(move |_: &A, window, cx| {
        if state.update(cx, |state, cx| step(state, window, cx)) {
            cx.stop_propagation();
        }
    })
}

/// Arrows step by one, Page Up and Page Down by ten, Home and End jump to the bounds.
fn key_steps(wrapper: Div, state: &Entity<InputState>, rules: NumberRules) -> Div {
    let by = |count: f64| {
        move |state: &mut InputState, window: &mut Window, cx: &mut Context<InputState>| {
            state.step_number(count, window, cx);

            true
        }
    };
    let to = |bound: Option<f64>| {
        move |state: &mut InputState, window: &mut Window, cx: &mut Context<InputState>| {
            bound
                .map(|bound| state.jump_number(bound, window, cx))
                .is_some()
        }
    };
    let wrapper = on_key::<MoveUp>(wrapper, state, by(1.0));
    let wrapper = on_key::<MoveDown>(wrapper, state, by(-1.0));
    let wrapper = on_key::<MovePageUp>(wrapper, state, by(10.0));
    let wrapper = on_key::<MovePageDown>(wrapper, state, by(-10.0));
    let wrapper = on_key::<MoveHome>(wrapper, state, to(rules.min));

    on_key::<MoveEnd>(wrapper, state, to(rules.max))
}
