use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputMask, InputState, MaskDefinition, tokens};

struct ErrorLockedAndDisabled {
    cpf: Entity<InputState>,
    cnpj: Entity<InputState>,
    cep: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| ErrorLockedAndDisabled {
        cpf: cx.new(|cx| InputState::new(window, cx)),
        cnpj: cx.new(|cx| InputState::new(window, cx).with_value("11222333000181", window, cx)),
        cep: cx.new(|cx| InputState::new(window, cx).with_value("01310100", window, cx)),
    })
    .into()
}

impl Render for ErrorLockedAndDisabled {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputMask::new("cpf", &self.cpf, MaskDefinition::cpf())
                    .label("CPF")
                    .error("This CPF is already registered."),
            )
            .child(
                InputMask::new("cnpj", &self.cnpj, MaskDefinition::cnpj())
                    .label("CNPJ")
                    .locked(true),
            )
            .child(
                InputMask::new("cep", &self.cep, MaskDefinition::cep())
                    .label("CEP")
                    .disabled(true),
            )
    }
}
