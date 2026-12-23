use super::{caption, column, matrix, still};
use gpui::{
    AnyView, App, AppContext, Context, Div, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{Knob, KnobLayout, KnobSize};
use std::collections::HashMap;

/// A page whose controls keep their numbers by name, so each one only needs a key.
pub struct Bench {
    numbers: HashMap<String, f32>,
    body: fn(&Bench, &Entity<Bench>, &mut Window, &mut App) -> Div,
}

impl Bench {
    pub fn number(&self, key: &str, initial: f32) -> f32 {
        self.numbers.get(key).copied().unwrap_or(initial)
    }

    /// A flag is kept as 0 or 1.
    pub fn flag(&self, key: &str, initial: bool) -> bool {
        self.number(key, f32::from(u8::from(initial))) > 0.5
    }

    /// Returns a change handler that stores the flag under `key` and redraws the page.
    pub fn store_flag(
        page: &Entity<Self>,
        key: &str,
    ) -> impl Fn(bool, &mut Window, &mut App) + 'static {
        let store = Self::store(page, key);

        move |on, window, cx| store(f32::from(u8::from(on)), window, cx)
    }

    /// Returns a change handler that stores the number under `key` and redraws the page.
    pub fn store(
        page: &Entity<Self>,
        key: &str,
    ) -> impl Fn(f32, &mut Window, &mut App) + 'static {
        let page = page.clone();
        let key = key.to_string();

        move |value, _, cx| {
            page.update(cx, |page, cx| {
                page.numbers.insert(key.clone(), value);
                cx.notify();
            })
        }
    }
}

impl Render for Bench {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();

        (self.body)(self, &page, window, cx)
    }
}

pub fn bench(body: fn(&Bench, &Entity<Bench>, &mut Window, &mut App) -> Div, cx: &mut App) -> AnyView {
    cx.new(|_| Bench {
        numbers: HashMap::new(),
        body,
    })
    .into()
}

fn percent(value: f32) -> SharedString {
    format!("{value}%").into()
}

fn pan(value: f32) -> SharedString {
    match value as i32 {
        0 => "C".into(),
        side if side < 0 => format!("L{}", -side).into(),
        side => format!("R{side}").into(),
    }
}

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Sizes", view: sizes },
    super::Tab { label: "States", view: states },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    bench(
        |page, handle, _, cx| {
            let inline = |label, key, initial| {
                Knob::new(key)
                    .layout(KnobLayout::Inline)
                    .size(KnobSize::Sm)
                    .when_some(label, |knob, label: &'static str| knob.label(label))
                    .aria_label(key)
                    .value(page.number(key, initial))
                    .format(percent)
                    .on_value_change(Bench::store(handle, key))
            };

            div()
                .flex()
                .flex_wrap()
                .items_start()
                .gap(px(40.0))
                .child(
                    Knob::new("gain")
                        .label("Gain")
                        .value(page.number("gain", 40.0))
                        .default_value(40.0)
                        .format(percent)
                        .on_value_change(Bench::store(handle, "gain")),
                )
                .child(
                    Knob::new("pan")
                        .label("Pan")
                        .bipolar(true)
                        .min(-100.0)
                        .max(100.0)
                        .value(page.number("pan", -25.0))
                        .format(pan)
                        .on_value_change(Bench::store(handle, "pan")),
                )
                .child(
                    Knob::new("threshold")
                        .label("Threshold")
                        .size(KnobSize::Lg)
                        .min(-60.0)
                        .max(0.0)
                        .step(0.5)
                        .default_value(-18.0)
                        .value(page.number("threshold", -18.0))
                        .format(|value| format!("{value:.1} dB").into())
                        .on_value_change(Bench::store(handle, "threshold")),
                )
                .child(
                    Knob::new("mix")
                        .label("Mix")
                        .size(KnobSize::Sm)
                        .value(page.number("mix", 75.0))
                        .format(percent)
                        .on_value_change(Bench::store(handle, "mix")),
                )
                .child(
                    Knob::new("reverb")
                        .label("Reverb")
                        .value(30.0)
                        .format(percent)
                        .disabled(true),
                )
                .child(
                    column()
                        .gap(px(12.0))
                        .child(inline(Some("Chat"), "chat", 60.0))
                        .child(inline(None, "stream", 35.0)),
                )
                .child(
                    div()
                        .w_full()
                        .child(caption(
                            "Drag up or down (Shift for fine), scroll, use the arrow keys, or double-click to reset.",
                            cx,
                        )),
                )
        },
        cx,
    )
}

fn size(index: usize) -> KnobSize {
    [KnobSize::Sm, KnobSize::Md, KnobSize::Lg][index]
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["sm", "md", "lg"], &["stack", "inline"], cx, |row, column| {
                Knob::new(("size", row * 3 + column))
                    .label("Gain")
                    .size(size(column))
                    .layout(if row == 0 { KnobLayout::Stack } else { KnobLayout::Inline })
                    .value(40.0)
                    .format(percent)
                    .into_any_element()
            })
        },
        cx,
    )
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["default", "bipolar", "no value", "disabled"], &["sm", "md", "lg"], cx, |row, state| {
                let knob = Knob::new(("state", row * 4 + state)).size(size(row));

                match state {
                    1 => knob
                        .label("Pan")
                        .bipolar(true)
                        .min(-100.0)
                        .max(100.0)
                        .value(-30.0)
                        .format(pan),
                    2 => knob.label("Gain").value(40.0).format(percent).show_value(false),
                    3 => knob.label("Gain").value(40.0).format(percent).disabled(true),
                    _ => knob.label("Gain").value(40.0).format(percent),
                }
                .into_any_element()
            })
        },
        cx,
    )
}
