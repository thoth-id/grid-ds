use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, IconName, Tree, TreeNode};

const FILE_ICONS: [(&str, IconName); 2] = [
    ("description", IconName::Description),
    ("code", IconName::Code),
];

const FOLDER_ICONS: [(&str, IconName); 2] = [
    ("folder", IconName::Folder),
    ("inventory_2", IconName::Inventory2),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled_node: bool,
    file_icon: IconName,
    folder_icon: IconName,
}

impl Default for Values {
    fn default() -> Self {
        Self {
            disabled_node: false,
            file_icon: IconName::Description,
            folder_icon: IconName::Folder,
        }
    }
}

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        values: Values::default(),
    })
    .into()
}

/// Returns the code of a tree with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["Tree", "TreeNode"];
    let mut calls = String::from("\n            .default_expanded([\"src\"])");

    if values.file_icon != IconName::Description {
        calls.push_str(&format!(
            "\n            .file_icon(IconName::{:?})",
            values.file_icon
        ));
    }

    if values.folder_icon != IconName::Folder {
        calls.push_str(&format!(
            "\n            .folder_icon(IconName::{:?})",
            values.folder_icon
        ));
    }

    if values.file_icon != IconName::Description || values.folder_icon != IconName::Folder {
        names.insert(0, "IconName");
    }

    let disabled = if values.disabled_node {
        ".disabled(true)"
    } else {
        ""
    };
    names.insert(0, "ActiveTheme");

    let imports = playground::use_grid(&names);

    format!(
        r#"use gpui::{{div, prelude::*}};
{imports}

let items = vec![
    TreeNode::new("src", "src").children([
        TreeNode::new("src/app.ts", "app.ts"),
        TreeNode::new("src/env.ts", "env.ts"){disabled},
    ]),
    TreeNode::new("README.md", "README.md"),
];

div()
    .border_1()
    .border_color(cx.theme().colors.line)
    .child(
        Tree::new("files"){calls}
            .items(items)
            .label("Project files"),
    )"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let items = vec![
            TreeNode::new("src", "src").children([
                TreeNode::new("src/app.ts", "app.ts"),
                TreeNode::new("src/env.ts", "env.ts").disabled(values.disabled_node),
            ]),
            TreeNode::new("README.md", "README.md"),
        ];
        let mut tree = Tree::new("playground-tree")
            .default_expanded(["src"])
            .file_icon(values.file_icon)
            .items(items)
            .label("Project files");

        if values.folder_icon != IconName::Folder {
            tree = tree.folder_icon(values.folder_icon);
        }

        let props = vec![
            playground::segmented(
                "folder_icon",
                &FOLDER_ICONS,
                values.folder_icon,
                |view: &mut Self, value| view.values.folder_icon = value,
                cx,
            ),
            playground::segmented(
                "file_icon",
                &FILE_ICONS,
                values.file_icon,
                |view: &mut Self, value| view.values.file_icon = value,
                cx,
            ),
        ];
        let content = vec![playground::switch(
            "disabled",
            values.disabled_node,
            false,
            |view: &mut Self, value| view.values.disabled_node = value,
            cx,
        )];
        let boxed = div()
            .w_full()
            .max_w(px(320.0))
            .border_1()
            .border_color(cx.theme().colors.line)
            .child(tree);

        playground::frame(
            "tree-playground",
            boxed,
            props,
            content,
            values != Values::default(),
            |view: &mut Self, _, _| view.values = Values::default(),
            code(&values),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&Values::default());

        assert!(code.starts_with("use gpui::{div, prelude::*};\nuse grid_gpui::{ActiveTheme, Tree, TreeNode};"));
        assert!(!code.contains("_icon("));
        assert!(!code.contains(".disabled("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            disabled_node: true,
            file_icon: IconName::Code,
            folder_icon: IconName::Inventory2,
        });

        assert!(code.contains("use grid_gpui::{ActiveTheme, IconName, Tree, TreeNode};"));
        assert!(code.contains(".folder_icon(IconName::Inventory2)"));
        assert!(code.contains(".disabled(true)"));
        assert!(
            code.lines()
                .all(|line| line.starts_with("use ") || line.len() <= 80)
        );
    }
}
