use gpui::{
    AnyView, App, AppContext, Context, FontWeight, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{ActiveTheme, IconName, Tree, TreeNode};
use std::rc::Rc;

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        files: Rc::from(files()),
        large: Rc::from(large()),
        selected: "app/routes/invoices.tsx".into(),
    })
    .into()
}

fn code(id: &'static str, label: &'static str) -> TreeNode {
    TreeNode::new(id, label).icon(IconName::Code)
}

fn files() -> Vec<TreeNode> {
    vec![
        TreeNode::new("app", "app").children([
            TreeNode::new("app/routes", "routes").children([
                code("app/routes/invoices.tsx", "invoices.tsx"),
                code("app/routes/customers.tsx", "customers.tsx"),
                code("app/routes/settings.tsx", "settings.tsx"),
            ]),
            TreeNode::new("app/lib", "lib").children([
                code("app/lib/currency.ts", "currency.ts"),
                code("app/lib/nfe.ts", "nfe.ts"),
            ]),
            code("app/root.tsx", "root.tsx"),
        ]),
        TreeNode::new("public", "public").children([]),
        TreeNode::new("docs", "docs").children([
            TreeNode::new("docs/api.md", "api.md"),
            TreeNode::new("docs/deploy.md", "deploy.md").disabled(true),
        ]),
        TreeNode::new(".env.example", ".env.example"),
        TreeNode::new("package.json", "package.json"),
    ]
}

fn large() -> Vec<TreeNode> {
    (0..100)
        .map(|folder| {
            TreeNode::new(format!("pkg-{folder}"), format!("package {folder}")).children(
                (0..100).map(move |file| {
                    TreeNode::new(format!("pkg-{folder}/{file}"), format!("module-{file}.ts"))
                        .icon(IconName::Code)
                }),
            )
        })
        .collect()
}

struct Page {
    files: Rc<[TreeNode]>,
    large: Rc<[TreeNode]>,
    selected: SharedString,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let colors = &cx.theme().colors;

        div()
            .flex()
            .items_start()
            .gap(px(16.0))
            .child(
                div()
                    .flex_none()
                    .w(px(280.0))
                    .border_1()
                    .border_color(colors.line)
                    .child(
                        Tree::new("files")
                            .label("Project files")
                            .items(self.files.clone())
                            .default_expanded(["app", "app/routes"])
                            .selected(Some(self.selected.clone()))
                            .on_select(move |id, _, cx| {
                                page.update(cx, |page, cx| {
                                    page.selected = id.clone();
                                    cx.notify();
                                })
                            }),
                    ),
            )
            .child(
                div()
                    .flex()
                    .flex_col()
                    .line_height(px(20.0))
                    .text_color(colors.ink_muted)
                    .child(div().text_color(colors.ink).font_weight(FontWeight::MEDIUM).child("Selected"))
                    .child(self.selected.clone())
                    .child(
                        div()
                            .mt(px(20.0))
                            .child("Up and Down move, Right opens or enters a folder,")
                            .child("Left closes or goes to the parent, type a letter to jump."),
                    )
                    .child(
                        div()
                            .mt(px(16.0))
                            .w(px(280.0))
                            .border_1()
                            .border_color(colors.line)
                            .child(
                                Tree::new("large")
                                    .label("10,000 files")
                                    .items(self.large.clone())
                                    .default_expanded((0..100).map(|folder| format!("pkg-{folder}")))
                                    .max_height(px(180.0)),
                            ),
                    ),
            )
    }
}
