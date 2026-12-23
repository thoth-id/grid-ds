use super::{caption, column};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{CodeBlock, tokens};

const REQUEST: &str = "curl -X POST https://api.acme.com/v1/orders \\\n  -H \"Authorization: Bearer $ACME_TOKEN\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"customer\": \"Marina Souza\", \"items\": 3, \"total\": \"1280.00\", \"note\": \"Delivery scheduled for Saturday, after 2 pm\"}'";

const SCRIPT: &str = "// Creates the order and returns its number\nasync function createOrder(customer, items) {\n  const response = await fetch('/v1/orders', {\n    method: 'POST',\n    body: JSON.stringify({ customer, items }),\n  });\n  if (!response.ok) throw new Error('Failed to create the order');\n  return (await response.json()).number;\n}";

const REPLY: &str = "{\"order\": 4821, \"customer\": \"Marina Souza\", \"status\": \"scheduled\", \"note\": \"Delivery scheduled for Saturday, after 2 pm, at the lobby of block B\", \"items\": [{\"sku\": \"CAD-210\", \"qty\": 2}, {\"sku\": \"MES-044\", \"qty\": 1}], \"total\": \"1280.00\"}";

const INSTALL: &str = "pnpm add @acme/sdk";

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Header", view: header },
    super::Tab { label: "Lines", view: lines },
];

fn block(text: &'static str, code: CodeBlock, cx: &App) -> Div {
    div().w(px(560.0)).child(caption(text, cx)).child(code)
}

fn header(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(
        |_, cx| {
            column().gap(tokens::SPACE_6).children([
                block("Title and copy", CodeBlock::new("both", INSTALL).title("create-order.sh"), cx),
                block(
                    "Title only",
                    CodeBlock::new("title", INSTALL).title("create-order.sh").copy(false),
                    cx,
                ),
                block("Copy only", CodeBlock::new("copy", INSTALL), cx),
                block("None", CodeBlock::new("none", INSTALL).copy(false), cx),
            ])
        },
        cx,
    )
}

fn lines(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(
        |_, cx| {
            column().gap(tokens::SPACE_6).children([
                block("Scrolls sideways", CodeBlock::new("scroll", REQUEST).title("create-order.sh"), cx),
                block(
                    "Wraps",
                    CodeBlock::new("wrap", REQUEST).title("create-order.sh").wrap(true),
                    cx,
                ),
                block(
                    "Line numbers",
                    CodeBlock::new("numbers", SCRIPT).title("orders.js").line_numbers(true),
                    cx,
                ),
                block(
                    "Max height 96",
                    CodeBlock::new("height", REPLY)
                        .title("response.json")
                        .wrap(true)
                        .line_numbers(true)
                        .max_height(px(96.0)),
                    cx,
                ),
            ])
        },
        cx,
    )
}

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
