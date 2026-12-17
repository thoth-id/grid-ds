/// The direction a control, chart, line or group runs in.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Orientation {
    #[default]
    Horizontal,
    Vertical,
}

impl Orientation {
    pub(super) fn is_vertical(self) -> bool {
        self == Self::Vertical
    }
}
