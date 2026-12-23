use super::matrix;
use gpui::{
    AnyView, App, AppContext, Context, Div, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    InputMask, InputState, MaskDefinition, MaskMessage, Tokens, tokens,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Masks", view: masks },
    super::Tab { label: "States", view: states },
];

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page::new(window, cx)).into()
}

struct Page {
    plate: Entity<InputState>,
    mac: Entity<InputState>,
    birth: Entity<InputState>,
    card: Entity<InputState>,
    cpf: Entity<InputState>,
    order: Entity<InputState>,
    protocol: Entity<InputState>,
    document: Entity<InputState>,
}

fn text(value: &str, window: &mut Window, cx: &mut Context<Page>) -> Entity<InputState> {
    cx.new(|cx| InputState::new(window, cx).with_value(value, window, cx))
}

fn plate() -> MaskDefinition {
    MaskDefinition::new("AAA-0A00")
        .uppercase(true)
        .placeholder("ABC-1D23")
        .validate(|raw| {
            if raw.len() == 7 {
                Ok(())
            } else {
                Err(MaskMessage::Custom("Enter all 7 characters of the plate.".into()))
            }
        })
}

fn mac() -> MaskDefinition {
    MaskDefinition::new("HH:HH:HH:HH:HH:HH")
        .tokens(Tokens::new().with('H', |char| char.is_ascii_hexdigit()))
        .uppercase(true)
}

fn order() -> MaskDefinition {
    MaskDefinition::new("AA-000000").uppercase(true)
}

impl Page {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            plate: text("BRA2E19", window, cx),
            mac: text("A1B2C3", window, cx),
            birth: text("", window, cx),
            card: text("4111111111111111", window, cx),
            cpf: text("12345678900", window, cx),
            order: text("PD12", window, cx),
            protocol: text("20240917", window, cx),
            document: text("12345678909", window, cx),
        }
    }
}

fn raw(state: &Entity<InputState>, cx: &App) -> SharedString {
    let value = state.read(cx).value();

    format!("Raw value: {}", if value.is_empty() { "(empty)" } else { &value }).into()
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let column = || -> Div {
            div()
                .flex()
                .flex_col()
                .flex_none()
                .w(px(360.0))
                .gap(tokens::SPACE_4)
        };

        div()
            .flex()
            .gap(px(12.0))
            .child(
                column()
                    .child(
                        InputMask::new("plate", &self.plate, plate())
                            .label("Vehicle plate")
                            .hint(raw(&self.plate, cx)),
                    )
                    .child(
                        InputMask::new("mac", &self.mac, mac())
                            .label("MAC address")
                            .hint(raw(&self.mac, cx)),
                    )
                    .child(
                        InputMask::new("birth", &self.birth, "00/00/0000")
                            .label("Birth date")
                            .placeholder("dd/mm/yyyy")
                            .hint(raw(&self.birth, cx)),
                    )
                    .child(
                        InputMask::new("card", &self.card, "0000 0000 0000 0000")
                            .label("Card")
                            .suffix("Visa")
                            .hint(raw(&self.card, cx)),
                    ),
            )
            .child(
                column()
                    .child(
                        InputMask::new("cpf", &self.cpf, MaskDefinition::cpf())
                            .label("Holder CPF")
                            .hint(raw(&self.cpf, cx)),
                    )
                    .child(
                        InputMask::new("order", &self.order, order())
                            .label("Order code")
                            .error("Use two letters and six digits."),
                    )
                    .child(
                        InputMask::new("protocol", &self.protocol, "0000.0000")
                            .label("Protocol")
                            .disabled(true),
                    )
                    .child(
                        InputMask::new("document", &self.document, MaskDefinition::cpf())
                            .label("Document")
                            .locked(true),
                    ),
            )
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
const MASKS: [(&str, &str); 5] = [
    ("cpf", "12345678909"),
    ("plate", "BRA2E19"),
    ("date", "17092024"),
    ("card", "4111111111111111"),
    ("protocol", "20240917"),
];

fn mask(index: usize) -> MaskDefinition {
    match index {
        0 => MaskDefinition::cpf(),
        1 => MaskDefinition::new("AAA-0A00").uppercase(true),
        2 => MaskDefinition::new("00/00/0000"),
        3 => MaskDefinition::new("0000 0000 0000 0000"),
        _ => MaskDefinition::new("0000.0000"),
    }
}

fn inputs(values: Vec<&str>, window: &mut Window, cx: &mut Context<Specimen>) -> Vec<Entity<InputState>> {
    values
        .into_iter()
        .map(|value| cx.new(|cx| InputState::new(window, cx).with_value(value, window, cx)))
        .collect()
}

fn masks(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        let values = MASKS.iter().flat_map(|(_, value)| ["", *value]).collect();

        Specimen {
            inputs: inputs(values, window, cx),
            draw: |inputs, cx| {
                let names: Vec<&str> = MASKS.iter().map(|(name, _)| *name).collect();

                matrix(&FILLED, &names, cx, |row, col| {
                    div()
                        .w(px(260.0))
                        .child(InputMask::new(("mask", row * 2 + col), &inputs[row * 2 + col], mask(row)))
                        .into_any_element()
                })
            },
        }
    })
    .into()
}

fn states(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Specimen {
        inputs: inputs(vec!["", "12345678909"].repeat(4), window, cx),
        draw: |inputs, cx| {
            matrix(&FILLED, &["default", "error", "locked", "disabled"], cx, |state, fill| {
                div()
                    .w(px(260.0))
                    .child(
                        InputMask::new(("state", state * 2 + fill), &inputs[state * 2 + fill], MaskDefinition::cpf())
                            .when(state == 1, |input| input.error("Something is wrong."))
                            .locked(state == 2)
                            .disabled(state == 3),
                    )
                    .into_any_element()
            })
        },
    })
    .into()
}
