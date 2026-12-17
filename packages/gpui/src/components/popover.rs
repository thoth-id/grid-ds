use super::open::{OpenProps, open_api};
use crate::shared::dismissable;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    Anchor, AnyElement, App, ElementId, IntoElement, ParentElement, Pixels,
    RenderOnce, Role, SharedString, Window, prelude::*, px,
};
use gpui_base::Popup;

/// Which edge of the trigger a layer lines up with.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Align {
    #[default]
    Start,
    End,
}

impl Align {
    pub(crate) fn below(self) -> Anchor {
        match self {
            Self::Start => Anchor::TopLeft,
            Self::End => Anchor::TopRight,
        }
    }
}

/// A floating panel under a trigger, for small forms and details. Opening it moves focus into
/// the panel; Esc, a click outside or Tab out of it closes it and focus returns to the trigger.
#[derive(IntoElement)]
pub struct Popover {
    id: ElementId,
    trigger: AnyElement,
    children: Vec<AnyElement>,
    align: Align,
    label: Option<SharedString>,
    open: OpenProps,
    width: Pixels,
}

impl Popover {
    pub fn new(id: impl Into<ElementId>, trigger: impl IntoElement) -> Self {
        Self {
            id: id.into(),
            trigger: trigger.into_any_element(),
            children: Vec::new(),
            align: Align::default(),
            label: None,
            open: OpenProps::default(),
            width: px(260.0),
        }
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
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let is_open = layer.is_open(cx);
        let theme = cx.theme();
        let density = theme.density;

        let note = layer.clone();
        let press = layer.clone();
        let keys = layer.clone();
        let keys_focus = focus.clone();
        let popup = Popup::new(self.id.clone(), self.trigger)
            .anchor(self.align.below())
            .offset(px(4.0))
            .capture_any_mouse_down(move |_, _, cx| note.note_press(cx))
            .on_click(move |_, window, cx| press.click_trigger(window, cx))
            .on_key_down(move |event, window, cx| {
                let key = event.keystroke.key.as_str();
                let from_content = keys_focus.contains_focused(window, cx);

                if key == "escape" && keys.is_open(cx) {
                    keys.set(false, window, cx);
                    cx.stop_propagation();
                } else if matches!(key, "enter" | "space") && !from_content {
                    keys.toggle(window, cx);
                }
            });

        if !is_open {
            return popup;
        }

        layer.track_content(&focus, cx);
        layer.focus_into(&focus, window, cx);
        window.use_keyed_state((self.id.clone(), "focus-out"), cx, |window, cx| {
            let layer = layer.clone();

            window.on_focus_out(&focus, cx, move |_, window, cx| layer.set(false, window, cx))
        });

        let outside = layer.clone();

        popup.content(
            dismissable(cx, move |window, cx| outside.set(false, window, cx))
                .id((self.id, "panel"))
                .role(Role::Dialog)
                .when_some(self.label, |panel, label| panel.aria_label(label))
                .track_focus(&focus)
                .tab_group()
                .min_w(px(200.0))
                .w(self.width)
                .p(tokens::SPACE_4)
                .text_size(density.text_size())
                .line_height(density.line_height())
                .children(self.children),
        )
    }
}
