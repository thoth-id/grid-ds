use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{HoldButton, HoldButtonVariant, IconName, tokens};

struct Microphones {
    pressed: [bool; 2],
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Microphones {
        pressed: [false, false],
    })
    .into()
}

impl Render for Microphones {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let variants = [
            ("secondary", HoldButtonVariant::Secondary),
            ("ghost", HoldButtonVariant::Ghost),
        ];
        let buttons = variants.into_iter().enumerate().map(|(index, (id, variant))| {
            let view = cx.entity();

            HoldButton::new(id, "Talk")
                .icon(IconName::Mic)
                .icon_only(true)
                .variant(variant)
                .pressed(self.pressed[index])
                .on_pressed_change(move |pressed, _, _, cx| {
                    view.update(cx, |microphones, cx| {
                        microphones.pressed[index] = pressed;
                        cx.notify();
                    })
                })
        });

        div()
            .flex()
            .gap(tokens::SPACE_3)
            .children(buttons)
            .child(
                HoldButton::new("disabled", "Talk")
                    .icon(IconName::Mic)
                    .icon_only(true)
                    .disabled(true),
            )
    }
}
