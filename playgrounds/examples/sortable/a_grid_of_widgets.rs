use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Sortable, SortableLayout, StyledExt, tokens};

#[derive(Clone)]
struct Widget {
    id: &'static str,
    label: &'static str,
    value: &'static str,
}

struct AGridOfWidgets {
    widgets: Vec<Widget>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let widgets = [
        ("revenue", "Revenue", "R$ 48.2k"),
        ("customers", "Customers", "1,284"),
        ("churn", "Churn", "2.1%"),
        ("tickets", "Open tickets", "37"),
    ]
    .map(|(id, label, value)| Widget { id, label, value })
    .to_vec();

    cx.new(|_| AGridOfWidgets { widgets }).into()
}

impl Render for AGridOfWidgets {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let muted = cx.theme().colors.ink_muted;
        let grid = Sortable::new("widgets", |widget: &Widget| widget.id.into())
            .label("Dashboard widgets")
            .layout(SortableLayout::Grid)
            .min_width(px(150.0))
            .items(self.widgets.clone())
            .item_label(|widget| widget.label.into())
            .render_item(move |widget, _, _| {
                div()
                    .flex()
                    .flex_col()
                    .child(div().text_color(muted).child(widget.label))
                    .child(div().text_style(tokens::TEXT_H2).child(widget.value))
                    .into_any_element()
            })
            .on_items_change(move |widgets, _, cx| {
                view.update(cx, |view, cx| {
                    view.widgets = widgets;
                    cx.notify();
                })
            });

        div().w_full().max_w(px(560.0)).child(grid)
    }
}
