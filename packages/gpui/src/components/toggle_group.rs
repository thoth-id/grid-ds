use super::Size;
use super::toggle::Toggle;
use crate::icon_name::IconName;
use gpui::{
    App, Axis, ElementId, IntoElement, RenderOnce, Role, SharedString, Window, div, prelude::*,
};
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&[SharedString], &mut Window, &mut App)>;

#[derive(Clone, Debug)]
pub struct ToggleGroupItem {
    disabled: bool,
    icon: Option<IconName>,
    icon_only: bool,
    label: SharedString,
    value: SharedString,
}

impl ToggleGroupItem {
    /// `label` is the text of the item, and the name of an icon-only one.
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            disabled: false,
            icon: None,
            icon_only: false,
            label: label.into(),
            value: value.into(),
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Draws a square item with the icon only. The label stays its name for screen readers.
    pub fn icon_only(mut self, icon_only: bool) -> Self {
        self.icon_only = icon_only;
        self
    }
}

/// Joined toggles. Several can be on, as in filters, or with `multiple(false)` just one.
#[derive(IntoElement)]
pub struct ToggleGroup {
    id: ElementId,
    items: Vec<ToggleGroupItem>,
    label: Option<SharedString>,
    multiple: bool,
    on_value_change: Option<ChangeHandler>,
    size: Size,
    value: Vec<SharedString>,
}

impl ToggleGroup {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            items: Vec::new(),
            label: None,
            multiple: true,
            on_value_change: None,
            size: Size::default(),
            value: Vec::new(),
        }
    }

    pub fn items(mut self, items: impl IntoIterator<Item = ToggleGroupItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Names the group for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Default true. With `false`, a press on the item that is on turns it off, and at most one is
    /// on.
    pub fn multiple(mut self, multiple: bool) -> Self {
        self.multiple = multiple;
        self
    }

    /// Gets every value that is on, in the order they were turned on.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&[SharedString], &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    pub fn size(mut self, size: Size) -> Self {
        self.size = size;
        self
    }

    /// The values that are on.
    pub fn value(mut self, value: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.value = value.into_iter().map(Into::into).collect();
        self
    }
}

impl RenderOnce for ToggleGroup {
    fn render(self, _window: &mut Window, _cx: &mut App) -> impl IntoElement {
        let values: Vec<_> = self.items.iter().map(|item| item.value.clone()).collect();
        let toggles: Vec<_> = self
            .items
            .into_iter()
            .enumerate()
            .map(|(index, item)| {
                let is_on = self.value.contains(&item.value);
                let follows_on = index > 0 && self.value.contains(&values[index - 1]);
                let on_change = self.on_value_change.clone();
                let (current, multiple, value) = (self.value.clone(), self.multiple, item.value);

                Toggle::new((self.id.clone(), index.to_string()), item.label)
                    .pressed(is_on)
                    .disabled(item.disabled)
                    .icon_only(item.icon_only)
                    .size(self.size)
                    .joined(index > 0)
                    .when(follows_on, |toggle| toggle.divided(Axis::Horizontal))
                    .when_some(item.icon, |toggle, icon| toggle.icon(icon))
                    .on_pressed_change(move |pressed, window, cx| {
                        let mut values = if multiple {
                            current.clone()
                        } else {
                            Vec::new()
                        };

                        if pressed {
                            values.push(value.clone());
                        } else {
                            values.retain(|item| item != &value);
                        }

                        if let Some(handler) = &on_change {
                            handler(&values, window, cx);
                        }
                    })
            })
            .collect();

        div()
            .id(self.id)
            .role(Role::Group)
            .when_some(self.label, |group, label| group.aria_label(label))
            .flex()
            .flex_none()
            .children(toggles)
    }
}
