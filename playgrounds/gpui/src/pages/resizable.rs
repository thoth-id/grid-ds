use gpui::{
    AnyView, App, AppContext, Context, FontWeight, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, IconName, Resizable, ResizableDirection, ResizablePanel, Tree, TreeNode, tokens,
};
use std::rc::Rc;

const LINES: [&str; 5] = [
    "import { Button } from \"./components/Button\";",
    "",
    "export function App() {",
    "  return <Button variant=\"primary\">Save</Button>;",
    "}",
];

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
];

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(
        |_, cx| {
            let muted = cx.theme().colors.ink_muted;

            super::matrix(&["preview"], &["horizontal", "vertical", "three panels"], cx, |row, _| {
                let sizes: &[f32] = if row == 2 { &[25.0, 50.0, 25.0] } else { &[50.0, 50.0] };
                let direction = if row == 1 {
                    ResizableDirection::Vertical
                } else {
                    ResizableDirection::Horizontal
                };

                div()
                    .w(px(480.0))
                    .h(px(160.0))
                    .child(sizes.iter().enumerate().fold(
                        Resizable::new(("layouts", row)).direction(direction),
                        |resizable, (index, size)| {
                            resizable.panel(
                                ResizablePanel::new()
                                    .default_size(*size)
                                    .min_size(15.0)
                                    .label(format!("panel {}", index + 1))
                                    .child(
                                        div()
                                            .p(px(12.0))
                                            .text_color(muted)
                                            .child(format!("Panel {}, {}%", index + 1, size)),
                                    ),
                            )
                        },
                    ))
                    .into_any_element()
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        files: Rc::from(files()),
        sizes: vec![22.0, 78.0],
    })
    .into()
}

fn files() -> Vec<TreeNode> {
    let code = |id: &'static str| TreeNode::new(id, id).icon(IconName::Code);

    vec![
        TreeNode::new("src", "src").children([
            TreeNode::new("components", "components")
                .children([code("Button.tsx"), code("Table.tsx")]),
            code("App.tsx"),
            TreeNode::new("index.css", "index.css"),
        ]),
        TreeNode::new("package.json", "package.json"),
        TreeNode::new("README.md", "README.md"),
    ]
}

struct Page {
    files: Rc<[TreeNode]>,
    sizes: Vec<f32>,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let colors = cx.theme().colors.clone();
        let caption: SharedString = format!(
            "Files {:.0}% / editor {:.0}%. Drag a line or focus it and use the arrow keys.",
            self.sizes[0], self.sizes[1]
        )
        .into();

        let editor = div().py(px(12.0)).font_family(tokens::FONT_MONO).text_size(px(13.0)).line_height(px(20.0)).children(
            LINES.iter().enumerate().map(|(index, line)| {
                div()
                    .flex()
                    .child(
                        div()
                            .w(px(40.0))
                            .pr(px(12.0))
                            .flex_none()
                            .text_right()
                            .text_color(colors.ink_subtle)
                            .child((index + 1).to_string()),
                    )
                    .child(*line)
            }),
        );
        let terminal = div()
            .size_full()
            .px(px(12.0))
            .py(px(8.0))
            .bg(colors.surface)
            .font_family(tokens::FONT_MONO)
            .text_size(px(12.0))
            .line_height(px(18.0))
            .text_color(colors.ink_muted)
            .child("$ pnpm dev")
            .child("ready in 312 ms on http://localhost:5173");

        div()
            .flex()
            .flex_col()
            .gap(px(8.0))
            .max_w(px(900.0))
            .child(
                div().h(px(300.0)).child(
                    Resizable::new("workspace")
                        .direction(ResizableDirection::Horizontal)
                        .on_layout(move |sizes, _, cx| {
                            page.update(cx, |page, cx| {
                                page.sizes = sizes.to_vec();
                                cx.notify();
                            })
                        })
                        .panel(
                            ResizablePanel::new()
                                .default_size(22.0)
                                .min_size(15.0)
                                .max_size(40.0)
                                .label("files")
                                .child(
                                    Tree::new("project")
                                        .label("Project files")
                                        .items(self.files.clone())
                                        .default_expanded(["src"])
                                        .default_selected("App.tsx"),
                                ),
                        )
                        .panel(
                            ResizablePanel::new().default_size(78.0).child(
                                Resizable::new("stack")
                                    .bordered(false)
                                    .direction(ResizableDirection::Vertical)
                                    .panel(
                                        ResizablePanel::new()
                                            .default_size(65.0)
                                            .min_size(20.0)
                                            .label("editor")
                                            .child(editor),
                                    )
                                    .panel(
                                        ResizablePanel::new()
                                            .default_size(35.0)
                                            .min_size(15.0)
                                            .label("terminal")
                                            .child(terminal),
                                    ),
                            ),
                        ),
                ),
            )
            .child(
                div()
                    .text_color(colors.ink_muted)
                    .text_size(px(12.0))
                    .font_weight(FontWeight::NORMAL)
                    .child(caption),
            )
    }
}
