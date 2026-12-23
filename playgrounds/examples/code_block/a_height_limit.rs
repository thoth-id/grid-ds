use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::CodeBlock;

const CODE: &str = r#"async function createOrder(customer) {
  const response = await fetch('/v1/orders', {
    method: 'POST',
    body: JSON.stringify({ customer })
  })

  return response.json()
}"#;

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(480.0)).child(
        CodeBlock::new("limited", CODE)
            .max_height(px(96.0))
            .title("orders.js"),
    )
}
