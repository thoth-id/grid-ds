use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputMask, InputState, MaskDefinition, format_cpf, tokens};

struct TheRawValue {
    cpf: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        let cpf = cx.new(|cx| InputState::new(window, cx).with_value("52998224725", window, cx));

        cx.observe(&cpf, |_, _, cx| cx.notify()).detach();

        TheRawValue { cpf }
    })
    .into()
}

impl Render for TheRawValue {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let raw = self.cpf.read(cx).value();
        let (shown, formatted) = if raw.is_empty() {
            ("empty".to_string(), "empty".to_string())
        } else {
            (raw.to_string(), format_cpf(&raw))
        };

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(InputMask::new("cpf", &self.cpf, MaskDefinition::cpf()).label("CPF"))
            .child(format!("Raw value: {shown}"))
            .child(format!("Formatted: {formatted}"))
    }
}
