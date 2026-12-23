use super::matrix;
use gpui::{
    AnyView, App, AppContext, Context, Div, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputNumber, InputState, Language, Size, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Sizes", view: sizes },
    super::Tab { label: "States", view: states },
];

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

fn inputs(values: Vec<Option<f64>>, window: &mut Window, cx: &mut Context<Specimen>) -> Vec<Entity<InputState>> {
    values
        .into_iter()
        .map(|value| {
            cx.new(|cx| {
                let mut state = InputState::new(window, cx);

                state.set_number(value, window, cx);
                state
            })
        })
        .collect()
}

fn sizes(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Specimen {
        inputs: inputs(vec![Some(12.0); 9], window, cx),
        draw: |inputs, cx| {
            matrix(&["sm", "md", "lg"], &["plain", "prefix", "suffix"], cx, |affix, size| {
                div()
                    .w(px(200.0))
                    .child(
                        InputNumber::new(("size", affix * 3 + size), &inputs[affix * 3 + size])
                            .size([Size::Sm, Size::Md, Size::Lg][size])
                            .when(affix == 1, |input| input.prefix("R$"))
                            .when(affix == 2, |input| input.suffix("%")),
                    )
                    .into_any_element()
            })
        },
    })
    .into()
}

fn states(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Specimen {
        inputs: inputs([None, Some(12.0)].repeat(4), window, cx),
        draw: |inputs, cx| {
            matrix(&FILLED, &["default", "error", "locked", "disabled"], cx, |state, fill| {
                div()
                    .w(px(200.0))
                    .child(
                        InputNumber::new(("state", state * 2 + fill), &inputs[state * 2 + fill])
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
