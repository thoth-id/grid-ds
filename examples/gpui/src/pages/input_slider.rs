use super::{column, matrix, still};
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Field, InputSlider};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        volume: 64.0,
        budget: 1800.0,
        opacity: 20.0,
    })
    .into()
}

fn brl(value: f32) -> String {
    let digits = format!("{}", value.round() as i64);
    let mut grouped = String::new();

    for (index, digit) in digits.chars().enumerate() {
        if index > 0 && (digits.len() - index) % 3 == 0 {
            grouped.push('.');
        }
        grouped.push(digit);
    }

    format!("R$ {grouped}")
}

struct Page {
    volume: f32,
    budget: f32,
    opacity: f32,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let (volume, budget, opacity) = (page.clone(), page.clone(), page);

        column()
            .w(px(420.0))
            .gap(px(20.0))
            .child(
                InputSlider::new("volume")
                    .label("Volume")
                    .value(self.volume)
                    .on_value_change(move |value, _, cx| {
                        volume.update(cx, |page, cx| {
                            page.volume = value;
                            cx.notify();
                        })
                    }),
            )
            .child(
                InputSlider::new("budget")
                    .label("Budget")
                    .max(5000.0)
                    .step(100.0)
                    .value(self.budget)
                    .format(|value| brl(value).into())
                    .on_value_change(move |value, _, cx| {
                        budget.update(cx, |page, cx| {
                            page.budget = value;
                            cx.notify();
                        })
                    }),
            )
            .child(
                Field::new().hint("Set by your plan.").child(
                    InputSlider::new("quota")
                        .label("Quota")
                        .value(40.0)
                        .locked(true),
                ),
            )
            .child(
                InputSlider::new("brightness")
                    .label("Brightness")
                    .value(70.0)
                    .disabled(true),
            )
            .child(
                Field::new().error("Keep it above 30.").child(
                    InputSlider::new("opacity")
                        .label("Opacity")
                        .value(self.opacity)
                        .on_value_change(move |value, _, cx| {
                            opacity.update(cx, |page, cx| {
                                page.opacity = value;
                                cx.notify();
                            })
                        }),
                ),
            )
    }
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["0", "50", "100"], &["default", "error", "locked", "disabled"], cx, |state, column| {
                let slider = InputSlider::new(("state", state * 3 + column))
                    .value([0.0, 50.0, 100.0][column])
                    .locked(state == 2)
                    .disabled(state == 3);

                div()
                    .w(px(200.0))
                    .child(
                        Field::new()
                            .when(state == 1, |field| field.error("Something is wrong."))
                            .child(slider),
                    )
                    .into_any_element()
            })
        },
        cx,
    )
}
