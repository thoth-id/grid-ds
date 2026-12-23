use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputMask, InputState, MaskDefinition, MaskMessage};

/// The mask of a vehicle plate, defined once by the app.
fn plate() -> MaskDefinition {
    MaskDefinition::new("AAA-0A00")
        .placeholder("ABC-1D23")
        .uppercase(true)
        .validate(|raw| {
            (raw.chars().count() == 7)
                .then_some(())
                .ok_or(MaskMessage::Custom(
                    "Enter all 7 characters of the plate.".into(),
                ))
        })
}

struct AMaskOfTheApp {
    plate: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| AMaskOfTheApp {
        plate: cx.new(|cx| InputState::new(window, cx).with_value("BRA2E19", window, cx)),
    })
    .into()
}

impl Render for AMaskOfTheApp {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .w(px(280.0))
            .child(InputMask::new("plate", &self.plate, plate()).label("Vehicle plate"))
    }
}
