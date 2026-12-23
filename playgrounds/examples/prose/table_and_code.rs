use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{CodeBlock, Prose, ProseTable};

const CONFIG: &str = "[billing]\nclose_day = 1\ncurrency = \"BRL\"";

pub fn example() -> impl IntoElement {
    let stores = ProseTable::new(["Store", "Orders", "Revenue"])
        .row(["São Paulo", "1.284", "R$ 182.400,00"])
        .row(["Curitiba", "642", "R$ 74.950,00"]);

    div().w_full().max_w(px(520.0)).child(
        Prose::new("stores")
            .h3("Orders by store")
            .table(stores)
            .rule()
            .p("A code block keeps its own look inside the text.")
            .child(CodeBlock::new("config", CONFIG).title("config.toml")),
    )
}
