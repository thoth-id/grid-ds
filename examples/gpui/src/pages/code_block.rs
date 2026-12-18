use super::column;
use gpui::{AnyView, App, Div, Window, prelude::*, px};
use grid_gpui::CodeBlock;

const REQUEST: &str = "curl -X POST https://api.acme.com.br/v1/pedidos \\\n  -H \"Authorization: Bearer $ACME_TOKEN\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"cliente\": \"Marina Souza\", \"itens\": 3, \"total\": \"1280.00\", \"observacao\": \"Entrega agendada para sábado, depois das 14h\"}'";

const SCRIPT: &str = "// Cria o pedido e devolve o número\nasync function criarPedido(cliente, itens) {\n  const resposta = await fetch('/v1/pedidos', {\n    method: 'POST',\n    body: JSON.stringify({ cliente, itens }),\n  });\n  if (!resposta.ok) throw new Error('Falha ao criar o pedido');\n  return (await resposta.json()).numero;\n}";

const REPLY: &str = "{\"pedido\": 4821, \"cliente\": \"Marina Souza\", \"status\": \"agendado\", \"observacao\": \"Entrega agendada para sábado, depois das 14h, na portaria do bloco B\", \"itens\": [{\"sku\": \"CAD-210\", \"qtd\": 2}, {\"sku\": \"MES-044\", \"qtd\": 1}], \"total\": \"1280.00\"}";

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(render, cx)
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    column().max_w(px(620.0)).gap(px(16.0)).children([
        CodeBlock::new("request", REQUEST).title("criar-pedido.sh"),
        CodeBlock::new("script", SCRIPT).title("pedidos.js").line_numbers(true),
        CodeBlock::new("reply", REPLY)
            .title("resposta.json")
            .wrap(true)
            .line_numbers(true)
            .max_height(px(96.0)),
        CodeBlock::new("install", "pnpm add @acme/sdk"),
    ])
}
