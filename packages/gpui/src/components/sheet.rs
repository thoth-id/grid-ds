use super::dialog::{Dialog, DialogSide};
use gpui::ElementId;

/// A panel that slides in from an edge over a scrim, for filters, details and mobile menus. It
/// is a [`Dialog`] with a side, so it takes the same parts, `trigger`, `handle` and `open`.
/// Right by default; use `.side(DialogSide::Left)` or `.side(DialogSide::Bottom)` for another
/// edge. The content scrolls and the header and footer stay.
pub struct Sheet;

impl Sheet {
    #[allow(clippy::new_ret_no_self)]
    pub fn new(id: impl Into<ElementId>) -> Dialog {
        Dialog::new(id).side(DialogSide::Right)
    }
}
