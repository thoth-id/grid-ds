use gpui::{IntoElement, ParentElement};
use grid_gpui::{Group, IconButton, IconName};

pub fn example() -> impl IntoElement {
    Group::new("files")
        .label("File actions")
        .child(IconButton::new("edit", "Edit", IconName::Edit))
        .child(IconButton::new("copy", "Copy", IconName::ContentCopy))
        .child(IconButton::new("download", "Download", IconName::Download))
}
