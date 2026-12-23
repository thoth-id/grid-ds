use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, IconName, Tree, TreeNode};

struct IconsAndDisabledNodes;

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| IconsAndDisabledNodes).into()
}

impl Render for IconsAndDisabledNodes {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let items = vec![
            TreeNode::new("shared", "Shared")
                .icon(IconName::Group)
                .children([
                    TreeNode::new("shared/report", "Report").icon(IconName::Description),
                    TreeNode::new("shared/photo", "Photo").icon(IconName::Image),
                    TreeNode::new("shared/payroll", "Payroll (locked)")
                        .disabled(true)
                        .icon(IconName::Lock),
                ]),
            TreeNode::new("empty", "Empty folder").children([]),
        ];
        let tree = Tree::new("documents")
            .default_expanded(["shared"])
            .default_selected("shared/report")
            .items(items)
            .label("Documents");

        div()
            .w_full()
            .max_w(px(320.0))
            .border_1()
            .border_color(cx.theme().colors.line)
            .child(tree)
    }
}
