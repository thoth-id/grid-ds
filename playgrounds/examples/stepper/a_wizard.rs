use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Button, ButtonVariant, Stepper, StepperStep, tokens};

struct AWizard {
    current: usize,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| AWizard { current: 1 }).into()
}

impl Render for AWizard {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let go = |step: usize| {
            let view = view.clone();

            move |_: &gpui::ClickEvent, _: &mut Window, cx: &mut App| {
                view.update(cx, |page, cx| {
                    page.current = step;
                    cx.notify();
                })
            }
        };
        let current = self.current;
        let stepper = Stepper::new("checkout")
            .label("Checkout")
            .current(current)
            .steps([
                StepperStep::new("Account").description("Name and email"),
                StepperStep::new("Plan").description("Pick a tier"),
                StepperStep::new("Payment").description("Card or Pix"),
            ])
            .on_step_click({
                let view = view.clone();

                move |step, _, cx| {
                    view.update(cx, |page, cx| {
                        page.current = step;
                        cx.notify();
                    })
                }
            });
        let back = Button::new("back", "Back")
            .disabled(current == 0)
            .on_click(go(current.saturating_sub(1)));
        let next = Button::new("next", if current == 2 { "Place order" } else { "Next" })
            .variant(ButtonVariant::Primary)
            .on_click(go((current + 1).min(2)));

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .max_w(px(640.0))
            .child(stepper)
            .child(div().flex().justify_between().child(back).child(next))
    }
}
