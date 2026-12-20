use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputNumber, InputState, Language, Size, tokens};

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page::new(window, cx)).into()
}

struct Page {
    quantity: Entity<InputState>,
    price: Entity<InputState>,
    discount: Entity<InputState>,
    seats: Entity<InputState>,
    minimum: Entity<InputState>,
}

fn number(value: f64, window: &mut Window, cx: &mut Context<Page>) -> Entity<InputState> {
    cx.new(|cx| {
        let mut state = InputState::new(window, cx);

        state.set_number(Some(value), window, cx);

        state
    })
}

impl Page {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            quantity: number(3.0, window, cx),
            price: number(1234.5, window, cx),
            discount: number(15.0, window, cx),
            seats: number(12.0, window, cx),
            minimum: number(5.0, window, cx),
        }
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .w(px(320.0))
            .gap(tokens::SPACE_4)
            .child(
                InputNumber::new("quantity", &self.quantity)
                    .label("Quantity")
                    .min(1.0)
                    .max(99.0)
                    .hint("Between 1 and 99."),
            )
            .child(
                InputNumber::new("price", &self.price)
                    .label("Unit price")
                    .step(0.5)
                    .precision(2)
                    .locale(Language::PtBr)
                    .prefix("R$"),
            )
            .child(
                InputNumber::new("discount", &self.discount)
                    .label("Discount")
                    .min(0.0)
                    .max(100.0)
                    .suffix("%")
                    .error("Discount cannot exceed the plan limit."),
            )
            .child(
                InputNumber::new("seats", &self.seats)
                    .label("Seats")
                    .locked(true)
                    .hint("Managed by your plan."),
            )
            .child(
                InputNumber::new("minimum", &self.minimum)
                    .label("Minimum order")
                    .size(Size::Sm)
                    .min(1.0),
            )
    }
}
