use gpui::{
    AnyView, App, AppContext, Context, Div, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    InputMask, InputState, MaskDefinition, MaskMessage, Tokens, tokens,
};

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
            .gap(px(24.0))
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
