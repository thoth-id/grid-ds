use super::column;
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{
    ActiveTheme, AppBar, AppBarAction, Badge, IconName, List, ListRow, ListTrailing, Tone, tokens,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    let phone = |height: f32| {
        div()
            .w(px(390.0))
            .h(px(height))
            .border_1()
            .border_color(cx.theme().colors.line)
            .overflow_hidden()
    };
    let orders = [
        ("Pedido 4821", "Padaria Central, R$ 48,90", "Entregue"),
        ("Pedido 4807", "Mercado Bom Preço, R$ 212,35", "A caminho"),
        ("Pedido 4790", "Farmácia Vida, R$ 63,10", "Entregue"),
        ("Pedido 4752", "Pizzaria Napoli, R$ 89,00", "Entregue"),
        ("Pedido 4731", "Hortifruti da Ana, R$ 37,80", "Entregue"),
        ("Pedido 4702", "Açougue Silva, R$ 126,40", "Entregue"),
        ("Pedido 4688", "Café do Largo, R$ 21,50", "Entregue"),
        ("Pedido 4651", "Livraria Cultura, R$ 154,00", "Entregue"),
    ];
    let rows = orders.into_iter().enumerate().map(|(index, (title, description, status))| {
        let tone = if status == "A caminho" { Tone::Warning } else { Tone::Success };

        ListRow::new(index, title)
            .description(description)
            .on_click(|_, _, _| {})
            .child(ListTrailing::new().child(Badge::new(status).tone(tone)))
    });

    column()
        .gap(tokens::SPACE_4)
        .child(
            column()
                .child(phone(57.0).child(
                    AppBar::new("home", "Início")
                        .action(AppBarAction::new(IconName::Notifications, "Notificações")),
                ))
                .child(phone(57.0).child(
                    AppBar::new("order", "Pedido 4807 da Mercado Bom Preço com entrega agendada")
                        .on_back(|_, _, _| {})
                        .action(AppBarAction::new(IconName::Share, "Compartilhar"))
                        .action(AppBarAction::new(IconName::MoreVert, "Mais opções")),
                ))
                .child(
                    div()
                        .p(tokens::SPACE_4)
                        .text_color(cx.theme().colors.ink_muted)
                        .child("Com título grande, a barra mostra o título só depois que ele sai da tela."),
                ),
        )
        .child(phone(370.0).child(
            AppBar::new("orders", "Pedidos")
                .large(true)
                .action(AppBarAction::new(IconName::Search, "Buscar"))
                .action(AppBarAction::new(IconName::FilterList, "Filtrar"))
                .child(List::new("recent").label("Pedidos recentes").children(rows)),
        ))
}
