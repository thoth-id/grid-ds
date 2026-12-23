use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::CodeBlock;

const JSON: &str = concat!(
    r#"{"order": 4821, "customer": "Marina Souza", "status": "scheduled","#,
    r#" "note": "Delivery on Saturday, after 2 pm, at the lobby of block B"}"#,
);

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(480.0)).child(
        CodeBlock::new("response", JSON)
            .line_numbers(true)
            .title("response.json")
            .wrap(true),
    )
}
