use super::column;
use gpui::{AnyView, App, Div, Window, prelude::*, px};
use grid_gpui::CodeBlock;

const REQUEST: &str = "curl -X POST https://api.acme.com/v1/orders \\\n  -H \"Authorization: Bearer $ACME_TOKEN\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"customer\": \"Marina Souza\", \"items\": 3, \"total\": \"1280.00\", \"note\": \"Delivery scheduled for Saturday, after 2 pm\"}'";

const SCRIPT: &str = "// Creates the order and returns its number\nasync function createOrder(customer, items) {\n  const response = await fetch('/v1/orders', {\n    method: 'POST',\n    body: JSON.stringify({ customer, items }),\n  });\n  if (!response.ok) throw new Error('Failed to create the order');\n  return (await response.json()).number;\n}";

const REPLY: &str = "{\"order\": 4821, \"customer\": \"Marina Souza\", \"status\": \"scheduled\", \"note\": \"Delivery scheduled for Saturday, after 2 pm, at the lobby of block B\", \"items\": [{\"sku\": \"CAD-210\", \"qty\": 2}, {\"sku\": \"MES-044\", \"qty\": 1}], \"total\": \"1280.00\"}";

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(render, cx)
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    column().max_w(px(620.0)).gap(px(16.0)).children([
        CodeBlock::new("request", REQUEST).title("create-order.sh"),
        CodeBlock::new("script", SCRIPT).title("orders.js").line_numbers(true),
        CodeBlock::new("reply", REPLY)
            .title("response.json")
            .wrap(true)
            .line_numbers(true)
            .max_height(px(96.0)),
        CodeBlock::new("install", "pnpm add @acme/sdk"),
    ])
}
