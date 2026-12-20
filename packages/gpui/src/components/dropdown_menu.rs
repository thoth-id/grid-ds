use super::button::{Button, ButtonVariant};
use super::menu::{MenuItem, MenuPanel, Start};
use super::open::{OpenProps, open_api};
use super::popover::Align;
use super::popup::Popup;
use super::{ActionTone, Size};
use crate::icon_name::IconName;
use gpui::{App, ElementId, IntoElement, RenderOnce, SharedString, Window, prelude::*, px};
use std::rc::Rc;

/// A button that opens a list of actions. Enter, Space or Down opens it; arrows, Home, End and
/// typing move the highlight; Enter runs the row; Esc closes it and focus returns to the button.
/// Moving focus to another element closes it without taking the focus back.
#[derive(IntoElement)]
pub struct DropdownMenu {
    id: ElementId,
    align: Align,
    aria_label: Option<SharedString>,
    icon: Option<IconName>,
    items: Vec<MenuItem>,
    label: Option<SharedString>,
    open: OpenProps,
    size: Size,
    tone: ActionTone,
    variant: ButtonVariant,
}

impl DropdownMenu {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            align: Align::default(),
            aria_label: None,
            icon: None,
            items: Vec::new(),
            label: None,
            open: OpenProps::default(),
            size: Size::default(),
            tone: ActionTone::default(),
            variant: ButtonVariant::default(),
        }
    }

    pub fn align(mut self, align: Align) -> Self {
        self.align = align;
        self
    }

    /// Names an icon-only button, which has no `label`.
    pub fn aria_label(mut self, label: impl Into<SharedString>) -> Self {
        self.aria_label = Some(label.into());
        self
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    pub fn items(mut self, items: impl IntoIterator<Item = MenuItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Sets the button text. Without it the button shows only its `icon`.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn size(mut self, size: Size) -> Self {
        self.size = size;
        self
    }

    pub fn tone(mut self, tone: ActionTone) -> Self {
        self.tone = tone;
        self
    }

    pub fn variant(mut self, variant: ButtonVariant) -> Self {
        self.variant = variant;
        self
    }

    open_api!(open);
}

impl RenderOnce for DropdownMenu {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let is_open = layer.is_open(cx);
        let name = self
            .label
            .clone()
            .or(self.aria_label.clone())
            .unwrap_or_default();
        let trigger = Button::new((self.id.clone(), "button"), name)
            .size(self.size)
            .tone(self.tone)
            .variant(self.variant)
            .when_some(self.icon, |button, icon| button.icon(icon))
            .when(self.label.is_some(), |button| {
                button.trailing_icon(IconName::ArrowDropDown)
            })
            .icon_only(self.label.is_none());

        let note = layer.clone();
        let press = layer.clone();
        let keys = layer.clone();
        let keys_focus = focus.clone();
        let popup = Popup::new(self.id.clone(), trigger)
            .anchor(self.align.below())
            .offset(px(4.0))
            .capture_any_mouse_down(move |_, _, cx| note.note_press(cx))
            .on_click(move |_, window, cx| press.click_trigger(window, cx))
            .on_key_down(move |event, window, cx| {
                if keys_focus.contains_focused(window, cx) {
                    return;
                }

                if matches!(event.keystroke.key.as_str(), "down" | "enter" | "space")
                    && !keys.is_open(cx)
                {
                    keys.set(true, window, cx);
                    cx.stop_propagation();
                }
            });

        if !is_open {
            return popup;
        }

        layer.attach(&self.id, &focus, None, window, cx);

        // Like native menus, a menu opened with the mouse marks no item until an arrow key.
        let start = if layer.opened_by_user(cx) && window.last_input_was_keyboard() {
            Start::First
        } else {
            Start::None
        };
        let close = layer.clone();
        let outside = layer.clone();
        let items = Rc::new(self.items);

        popup.content(
            MenuPanel::new((self.id, "menu"), &focus, items, move |window, cx| {
                close.set(false, window, cx)
            })
            .label(self.label.or(self.aria_label))
            .start(start)
            .on_outside(move |window, cx| outside.set(false, window, cx)),
        )
    }
}
