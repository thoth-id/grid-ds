use crate::icon_name::IconName;
use gpui::{
    AnyElement, App, FontWeight, IntoElement, Pixels, RenderOnce, Window, div, prelude::*, px,
};
use std::fmt;
use std::rc::Rc;

/// A Material Symbols Sharp glyph in the text colour of its parent.
/// Put a label on the control around it.
#[derive(IntoElement)]
pub struct Icon {
    name: IconName,
    size: Pixels,
}

impl Icon {
    /// The family name inside the static font file, which differs from the one the CSS uses.
    pub const FONT: &str = "Material Symbols Sharp Filled 20pt";

    pub fn new(name: IconName) -> Self {
        Self {
            name,
            size: px(16.0),
        }
    }

    /// Default 16px, for icons inside controls. Use 20px in navigation.
    pub fn size(mut self, size: Pixels) -> Self {
        self.size = size;
        self
    }
}

impl RenderOnce for Icon {
    fn render(self, _window: &mut Window, _cx: &mut App) -> impl IntoElement {
        div()
            .flex_none()
            .size(self.size)
            .overflow_hidden()
            .font_family(Self::FONT)
            .font_weight(FontWeight::NORMAL)
            .text_size(self.size)
            .line_height(self.size)
            .child(self.name.ligature())
    }
}

/// What an `icon` takes: a Material Symbols glyph, or your own element, such as a logo.
#[derive(Clone)]
pub enum IconSource {
    Name(IconName),
    Node(Rc<dyn Fn(&mut App) -> AnyElement>),
}

impl IconSource {
    /// Your own element, drawn each time the component is. Screen readers skip it.
    pub fn node<E: IntoElement>(render: impl Fn(&mut App) -> E + 'static) -> Self {
        Self::Node(Rc::new(move |cx| render(cx).into_any_element()))
    }

    /// `size` applies to a glyph; your own element keeps its size, centred in at least that width.
    pub(crate) fn render(&self, size: Pixels, cx: &mut App) -> AnyElement {
        match self {
            Self::Name(name) => Icon::new(*name).size(size).into_any_element(),
            Self::Node(render) => div()
                .flex()
                .flex_none()
                .items_center()
                .justify_center()
                .min_w(size)
                .child(render(cx))
                .into_any_element(),
        }
    }
}

impl From<IconName> for IconSource {
    fn from(name: IconName) -> Self {
        Self::Name(name)
    }
}

impl fmt::Debug for IconSource {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Name(name) => f.debug_tuple("Name").field(name).finish(),
            Self::Node(_) => f.write_str("Node"),
        }
    }
}

impl PartialEq for IconSource {
    fn eq(&self, other: &Self) -> bool {
        match (self, other) {
            (Self::Name(name), Self::Name(other)) => name == other,
            (Self::Node(render), Self::Node(other)) => Rc::ptr_eq(render, other),
            _ => false,
        }
    }
}

impl Eq for IconSource {}
