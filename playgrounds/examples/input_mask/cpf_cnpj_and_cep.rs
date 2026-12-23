use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputMask, InputState, MaskDefinition, tokens};

struct CpfCnpjAndCep {
    cpf: Entity<InputState>,
    cnpj: Entity<InputState>,
    cep: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| CpfCnpjAndCep {
        cpf: cx.new(|cx| InputState::new(window, cx).with_value("52998224725", window, cx)),
        cnpj: cx.new(|cx| InputState::new(window, cx)),
        cep: cx.new(|cx| InputState::new(window, cx)),
    })
    .into()
}

impl Render for CpfCnpjAndCep {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(InputMask::new("cpf", &self.cpf, MaskDefinition::cpf()).label("CPF"))
            .child(InputMask::new("cnpj", &self.cnpj, MaskDefinition::cnpj()).label("CNPJ"))
            .child(
                InputMask::new("cep", &self.cep, MaskDefinition::cep())
                    .label("CEP")
                    .hint("The digits of the postal code."),
            )
    }
}
