use super::matrix;
use gpui::{AnyView, App, AppContext, Context, Div, Entity, IntoElement, Render, Window, prelude::*};
use grid_gpui::{InputOtp, InputState};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
    super::Tab { label: "States", view: states },
];

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page::new(window, cx)).into()
}

struct Page {
    code: Entity<InputState>,
}

impl Page {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            code: cx.new(|cx| InputState::new(window, cx).with_value("482", window, cx)),
        }
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        InputOtp::new("code", &self.code)
            .label("Verification code")
            .length(6)
            .group_size(3)
            .hint("Sent to (11) 9••••-4417")
    }
}

struct Specimen {
    inputs: Vec<Entity<InputState>>,
    draw: fn(&[Entity<InputState>], &App) -> Div,
}

impl Render for Specimen {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        (self.draw)(&self.inputs, cx)
    }
}

const FILLED: [&str; 2] = ["empty", "filled"];
const CODE: &str = "48291537";

fn inputs(values: Vec<&str>, window: &mut Window, cx: &mut Context<Specimen>) -> Vec<Entity<InputState>> {
    values
        .into_iter()
        .map(|value| cx.new(|cx| InputState::new(window, cx).with_value(value, window, cx)))
        .collect()
}

fn layouts(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        let values = [4, 6, 8].iter().flat_map(|length| ["", &CODE[..*length]]).collect();

        Specimen {
            inputs: inputs(values, window, cx),
            draw: |inputs, cx| {
                matrix(&FILLED, &["4 digits", "6 digits in 3s", "8 digits in 4s"], cx, |row, col| {
                    let length = row * 2 + 4;

                    InputOtp::new(("layout", row * 2 + col), &inputs[row * 2 + col])
                        .length(length)
                        .when(row > 0, |otp| otp.group_size(length / 2))
                        .into_any_element()
                })
            },
        }
    })
    .into()
}

fn states(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Specimen {
        inputs: inputs(vec!["", "482915"].repeat(4), window, cx),
        draw: |inputs, cx| {
            matrix(&FILLED, &["default", "error", "locked", "disabled"], cx, |state, fill| {
                InputOtp::new(("state", state * 2 + fill), &inputs[state * 2 + fill])
                    .length(6)
                    .group_size(3)
                    .when(state == 1, |otp| otp.error("Something is wrong."))
                    .locked(state == 2)
                    .disabled(state == 3)
                    .into_any_element()
            })
        },
    })
    .into()
}
