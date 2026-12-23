//! The builder methods that the text and picker fields share.

use super::{ApiRow, api};

pub const ARIA_LABEL: ApiRow = api(
    "aria_label",
    &["impl Into<SharedString>"],
    None,
    "Names the field when it has no visible label.",
);

pub const DISABLED: ApiRow = api(
    "disabled",
    &["bool"],
    Some("false"),
    "Faded, not focusable and not editable.",
);

pub const ERROR: ApiRow = api(
    "error",
    &["impl Into<SharedString>"],
    None,
    "Replaces the hint and turns the border danger.",
);

pub const HINT: ApiRow = api(
    "hint",
    &["impl Into<SharedString>"],
    None,
    "Help text under the field.",
);

pub const OPTION_DESCRIPTION: ApiRow = api(
    "description",
    &["impl Into<SharedString>"],
    None,
    "A second line in muted ink. It is also searched.",
);

pub const OPTION_GROUP: ApiRow = api(
    "group",
    &["impl Into<SharedString>"],
    None,
    "Options with the same group are listed together under it.",
);

pub const OPTION_ICON: ApiRow = api(
    "icon",
    &["IconName", "IconSource"],
    None,
    "Before the label, in the list and in the box. IconSource::node takes your own element.",
);

pub const OPTION_KEYWORDS: ApiRow = api(
    "keywords",
    &["IntoIterator<Item = impl Into<SharedString>>"],
    None,
    "Extra words the search matches, never shown.",
);

pub const RENDER_OPTION: ApiRow = api(
    "render_option",
    &["Fn(&InputOption, &mut App) -> impl IntoElement"],
    None,
    "Draws an option, such as a masked name. Screen readers still get its label and description.",
);

pub const RENDER_VALUE: ApiRow = api(
    "render_value",
    &["Fn(&InputOption, &mut App) -> impl IntoElement"],
    None,
    "Draws the chosen value in the closed field. Screen readers still get its label.",
);

pub const LABEL: ApiRow = api(
    "label",
    &["impl Into<SharedString>"],
    None,
    "Label above the field.",
);

pub const LOCKED: ApiRow = api(
    "locked",
    &["bool"],
    Some("false"),
    "The value cannot change, but the field keeps focus.",
);

pub const PLACEHOLDER: ApiRow = api(
    "placeholder",
    &["impl Into<SharedString>"],
    None,
    "Shown while the field is empty.",
);

pub const PREFIX: ApiRow = api(
    "prefix",
    &["impl Into<SharedString>"],
    None,
    "Text joined to the left of the box.",
);

pub const REQUIRED: ApiRow = api(
    "required",
    &["bool"],
    Some("false"),
    "Marks the field as required.",
);

pub const SIZE: ApiRow = api(
    "size",
    &["Size"],
    Some("Size::Md"),
    "Height and text size. The density changes what Md means.",
);

pub const SUFFIX: ApiRow = api(
    "suffix",
    &["impl Into<SharedString>"],
    None,
    "Text joined to the right of the box.",
);

pub const DEFAULT_OPEN: ApiRow = api(
    "default_open",
    &["bool"],
    Some("false"),
    "Starts it open.",
);

pub const HANDLE: ApiRow = api(
    "handle",
    &["&OpenHandle"],
    None,
    "Opens and closes it from code.",
);

pub const ON_CLOSE: ApiRow = api(
    "on_close",
    &["Fn(&mut Window, &mut App)"],
    None,
    "Runs when the user asks to close it.",
);

pub const ON_OPEN: ApiRow = api(
    "on_open",
    &["Fn(&mut Window, &mut App)"],
    None,
    "Runs when the user asks to open it.",
);

pub const OPEN: ApiRow = api(
    "open",
    &["bool"],
    None,
    "Controlled state. It asks to change through on_open and on_close.",
);
