use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputState, InputTime, Size, Time};

const LABEL: &str = "Start";
const FIRST: Time = Time { hour: 9, minute: 0 };
const LAST: Time = Time {
    hour: 18,
    minute: 0,
};
const START: Time = Time {
    hour: 9,
    minute: 30,
};

const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];
const STEPS: &[(&str, u8)] = &[("5", 5), ("15", 15), ("30", 30)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    limits: bool,
    locked: bool,
    size: Size,
    step: u8,
}

const INITIAL: Values = Values {
    disabled: false,
    limits: false,
    locked: false,
    size: Size::Md,
    step: 15,
};

#[derive(Default)]
struct Texts {
    label: String,
    placeholder: String,
}

struct Playground {
    label: Entity<InputState>,
    placeholder: Entity<InputState>,
    time: Option<Time>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        placeholder: playground::text_state("", window, cx),
        time: Some(START),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a time field with these values, without the ones that are the default.
fn code(values: &Values, texts: &Texts) -> String {
    let mut names = vec!["InputTime"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    if texts.label.is_empty() {
        call(format!(".aria_label({LABEL:?})"));
    }

    for (name, text) in [("label", &texts.label), ("placeholder", &texts.placeholder)] {
        if !text.is_empty() {
            call(format!(".{name}({text:?})"));
        }
    }

    if values.size != Size::default() {
        names.push("Size");
        call(format!(".size(Size::{:?})", values.size));
    }

    if values.step != INITIAL.step {
        call(format!(".step({})", values.step));
    }

    if values.limits {
        names.push("Time");

        for (name, time) in [("min", FIRST), ("max", LAST)] {
            call(format!(
                ".{name}(Time {{ hour: {}, minute: {} }})",
                time.hour, time.minute
            ));
        }
    }

    if values.locked {
        call(".locked(true)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\n// `time` is an Option<Time> of your view.\nInputTime::new(\"time\")\n    .value(time){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let texts = Texts {
            label: self.label.read(cx).value().to_string(),
            placeholder: self.placeholder.read(cx).value().to_string(),
        };
        let mut field = InputTime::new("playground-time")
            .value(self.time)
            .size(values.size)
            .step(values.step)
            .locked(values.locked)
            .disabled(values.disabled)
            .on_value_change(cx.listener(|view, value: &Option<Time>, _, cx| {
                view.time = *value;
                cx.notify();
            }));

        field = if texts.label.is_empty() {
            field.aria_label(LABEL)
        } else {
            field.label(texts.label.clone())
        };

        if !texts.placeholder.is_empty() {
            field = field.placeholder(texts.placeholder.clone());
        }

        if values.limits {
            field = field.min(FIRST).max(LAST);
        }

        let props = vec![
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
            playground::segmented(
                "step",
                STEPS,
                values.step,
                |view: &mut Self, value| view.values.step = value,
                cx,
            ),
            playground::switch(
                "limits",
                values.limits,
                false,
                |view: &mut Self, value| view.values.limits = value,
                cx,
            ),
            playground::switch(
                "locked",
                values.locked,
                false,
                |view: &mut Self, value| view.values.locked = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
        ];
        let content = vec![
            playground::text("label", &self.label, cx),
            playground::text("placeholder", &self.placeholder, cx),
        ];
        let is_changed = values != INITIAL
            || self.time != Some(START)
            || texts.label != LABEL
            || !texts.placeholder.is_empty();

        playground::frame(
            "input-time-playground",
            div().w(px(200.0)).child(field),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.time = Some(START);

                for (state, text) in [(&view.label, LABEL), (&view.placeholder, "")] {
                    state.update(cx, |state, cx| state.set_value(text, window, cx));
                }
            },
            code(&values, &texts),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let texts = Texts {
            label: LABEL.to_string(),
            ..Texts::default()
        };

        let code = code(&INITIAL, &texts);

        assert!(code.starts_with("use grid_gpui::InputTime;"));
        assert!(code.ends_with(".value(time)\n    .label(\"Start\")"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            limits: true,
            step: 30,
            ..INITIAL
        };

        let code = code(&values, &Texts::default());

        assert!(code.starts_with("use grid_gpui::{InputTime, Time};"));
        assert!(code.contains(".aria_label(\"Start\")"));
        assert!(code.contains(".step(30)"));
        assert!(code.contains(".min(Time { hour: 9, minute: 0 })"));
    }
}
