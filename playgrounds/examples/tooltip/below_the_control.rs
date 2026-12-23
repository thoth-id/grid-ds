use gpui::IntoElement;
use grid_gpui::{Button, Tooltip, TooltipSide};

pub fn example() -> impl IntoElement {
    Tooltip::new("save-tip", Button::new("save", "Save"), "Saved 2 minutes ago")
        .side(TooltipSide::Bottom)
}
