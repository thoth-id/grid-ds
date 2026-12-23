use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Button, Group, Tree, TreeNode, tokens};

struct OpenAndCloseFromOutside {
    expanded: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| OpenAndCloseFromOutside {
        expanded: vec!["clients".into()],
    })
    .into()
}

impl Render for OpenAndCloseFromOutside {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let line = cx.theme().colors.line;
        let open = Button::new("open-all", "Open all").on_click(cx.listener(|page, _, _, cx| {
            page.expanded = vec!["clients".into(), "invoices".into()];
            cx.notify();
        }));
        let close = Button::new("close-all", "Close all").on_click(cx.listener(|page, _, _, cx| {
            page.expanded.clear();
            cx.notify();
        }));
        let tree = Tree::new("records")
            .expanded(self.expanded.clone())
            .items(vec![
                TreeNode::new("clients", "Clients").children([
                    TreeNode::new("clients/acme", "Acme Inc"),
                    TreeNode::new("clients/north", "North Studio"),
                ]),
                TreeNode::new("invoices", "Invoices")
                    .children([TreeNode::new("invoices/0042", "0042")]),
            ])
            .label("Records")
            .on_expanded_change(move |expanded, _, cx| {
                let expanded = expanded.to_vec();

                view.update(cx, |page, cx| {
                    page.expanded = expanded;
                    cx.notify();
                })
            });

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_3)
            .w_full()
            .max_w(px(320.0))
            .child(Group::new("folders").label("Folders").child(open).child(close))
            .child(div().border_1().border_color(line).child(tree))
    }
}
