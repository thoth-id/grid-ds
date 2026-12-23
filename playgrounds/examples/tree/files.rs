use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Tree, TreeNode, tokens};

struct Files {
    opened: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Files {
        opened: "nothing".into(),
    })
    .into()
}

impl Render for Files {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let line = cx.theme().colors.line;
        let items = vec![
            TreeNode::new("src", "src").children([
                TreeNode::new("src/app.ts", "app.ts"),
                TreeNode::new("src/lib", "lib")
                    .children([TreeNode::new("src/lib/date.ts", "date.ts")]),
            ]),
            TreeNode::new("README.md", "README.md"),
            TreeNode::new("package.json", "package.json"),
        ];
        let tree = Tree::new("files")
            .default_expanded(["src"])
            .items(items)
            .label("Project files")
            .on_select(move |id, _, cx| {
                let id = id.clone();

                view.update(cx, |page, cx| {
                    page.opened = id;
                    cx.notify();
                })
            });

        div()
            .w_full()
            .max_w(px(320.0))
            .border_1()
            .border_color(line)
            .child(tree)
            .child(
                div()
                    .p(tokens::SPACE_2)
                    .border_t_1()
                    .border_color(line)
                    .child(format!("Selected: {}", self.opened)),
            )
    }
}
