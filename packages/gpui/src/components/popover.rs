use super::anchor::Anchor;
use super::open::{OpenProps, open_api};
use crate::shared::floating;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, IntoElement, ParentElement, Pixels, RenderOnce, SharedString,
    Window, prelude::*, px,
};

/// Which edge of the trigger a layer lines up with.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Align {
    #[default]
    Start,
    Center,
    End,
}

impl Align {
    pub(crate) fn below(self) -> gpui::Anchor {
        match self {
            Self::Start => gpui::Anchor::TopLeft,
            Self::Center => gpui::Anchor::TopCenter,
            Self::End => gpui::Anchor::TopRight,
        }
    }
}

/// A floating panel under a trigger, for small forms and details. Opening it moves focus into
/// the panel; Esc, a click outside or Tab out of it closes it and focus returns to the trigger.
#[derive(IntoElement)]
pub struct Popover {
    id: ElementId,
    trigger: Option<AnyElement>,
    children: Vec<AnyElement>,
    align: Align,
    label: Option<SharedString>,
    open: OpenProps,
    width: Pixels,
}

impl Popover {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            trigger: None,
            children: Vec::new(),
            align: Align::default(),
            label: None,
            open: OpenProps::default(),
            width: px(260.0),
        }
    }

    /// The element that opens the panel. Without one, the panel opens only through `open` or its
    /// handle, below where the component sits.
    pub fn trigger(mut self, trigger: impl IntoElement) -> Self {
        self.trigger = Some(trigger.into_any_element());
        self
    }

    pub fn align(mut self, align: Align) -> Self {
        self.align = align;
        self
    }

    /// Names the panel for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Default 260px.
    pub fn width(mut self, width: Pixels) -> Self {
        self.width = width;
        self
    }

    open_api!(open);
}

impl ParentElement for Popover {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Popover {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let density = cx.theme().density;

        Anchor::new(self.id)
            .align(self.align)
            .open_props(self.open)
            .when_some(self.trigger, |anchor, trigger| anchor.trigger(trigger))
            .when_some(self.label, |anchor, label| anchor.label(label))
            .child(
                floating(cx)
                    .min_w(px(200.0))
                    .w(self.width)
                    .p(tokens::SPACE_4)
                    .text_size(density.text_size())
                    .line_height(density.line_height())
                    .children(self.children),
            )
    }
}
