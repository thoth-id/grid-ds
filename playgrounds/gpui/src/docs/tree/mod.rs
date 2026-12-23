#[path = "../../../../examples/tree/files.rs"]
mod files;
#[path = "../../../../examples/tree/icons_and_disabled_nodes.rs"]
mod icons_and_disabled_nodes;
#[path = "../../../../examples/tree/open_and_close_from_outside.rs"]
mod open_and_close_from_outside;
mod playground;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Tree",
            note: "Made with Tree::new(id). Only the rows in view are drawn. It has no border.",
            rows: &[
                api("default_expanded", &["impl IntoIterator<Item = impl Into<SharedString>>"], None, "Folders open at the start."),
                api("default_selected", &["impl Into<SharedString>"], None, "Selected node at the start."),
                api("expanded", &["impl IntoIterator<Item = impl Into<SharedString>>"], None, "Sets the open folders, when the app owns them."),
                api("file_icon", &["IconName"], Some("IconName::Description"), "Icon of files."),
                api("folder_icon", &["IconName"], Some("IconName::Folder"), "Icon of closed folders, and of open ones. Call open_icon after it to change those."),
                api("items", &["impl Into<Rc<[TreeNode]>>"], None, "The top nodes."),
                api("label", &["impl Into<SharedString>"], None, "Accessible name of the tree."),
                api("max_height", &["Pixels"], None, "Scrolls inside this height."),
                api("on_expanded_change", &["Fn(&[SharedString], &mut Window, &mut App)"], None, "A folder was opened or closed."),
                api("on_select", &["Fn(&SharedString, &mut Window, &mut App)"], None, "A node was selected."),
                api("open_icon", &["IconName"], Some("IconName::FolderOpen"), "Icon of open folders."),
                api("render_label", &["Fn(&TreeNode, &mut Window, &mut App) -> AnyElement"], None, "Draws the text of a row. A TreeNode cannot be read yet."),
                api("selected", &["Option<impl Into<SharedString>>"], None, "Sets the selected node, when the app owns it."),
            ],
        },
        ApiPart {
            name: "TreeNode",
            note: "Made with TreeNode::new(id, label).",
            rows: &[
                api("children", &["impl IntoIterator<Item = TreeNode>"], None, "Makes the node a folder, also with none."),
                api("disabled", &["bool"], Some("false"), "Cannot be selected. The caret and the arrow keys still open and close a disabled folder."),
                api("icon", &["IconName"], None, "Replaces the icon of its kind."),
            ],
        },
    ],
    donts: &["Use it for navigation between pages. Use Sidebar."],
    dos: &["Give every node a stable unique id, such as the file path.", "Put it in a bordered box. The tree has no border."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/tree/files.rs"),
            text: "Click a row to select it and to open or close a folder.",
            title: "Files",
            tsx: include_str!("../../../../examples/tree/files.tsx"),
            view: files::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/tree/open_and_close_from_outside.rs"),
            text: "Keep the open folders in your state to drive them from buttons.",
            title: "Open and close from outside",
            tsx: include_str!("../../../../examples/tree/open_and_close_from_outside.tsx"),
            view: open_and_close_from_outside::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/tree/icons_and_disabled_nodes.rs"),
            text: "A node can have its own icon. A disabled one cannot be selected.",
            title: "Icons and disabled nodes",
            tsx: include_str!("../../../../examples/tree/icons_and_disabled_nodes.tsx"),
            view: icons_and_disabled_nodes::example,
        },
    ],
    instead: &[
        ("Sidebar", "Navigation between pages."),
        ("Accordion", "Sections of one page that open."),
        ("List", "Rows without nesting."),
    ],
    keyboard: &[
        key(&["Tab"], "Enters the tree. One row is in the tab order."),
        key(&["Up", "Down"], "Moves to the previous or next row."),
        key(&["Right"], "Opens a folder, or goes into an open one."),
        key(&["Left"], "Closes a folder, or goes to the parent."),
        key(&["Home", "End"], "Goes to the first or last row."),
        key(&["Enter", "Space"], "Selects the row and opens or closes a folder."),
        key(&["*"], "Opens all folders at the same level."),
        key(&["A to Z"], "Jumps to the row that starts with what you type."),
    ],
    mouse: &[],
    name: "tree",
    playground: Some(playground::view),
    summary: "File and folder tree with expand, collapse and one selected node.",
};
