use crate::roving::{Arrows, Roving};
use crate::shared::{Fade, Tint, focus_ring, raised, raised_ring};
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, CursorStyle, ElementId, FontWeight, IntoElement, RenderOnce, Role, SharedString, Window,
    div, prelude::*, px,
};
use gpui_base::Radio;
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;

#[derive(Clone, Debug)]
pub struct SegmentedControlItem {
    disabled: bool,
    label: SharedString,
    value: SharedString,
}

impl SegmentedControlItem {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            disabled: false,
            label: label.into(),
            value: value.into(),
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// A joined row of two to five exclusive options that switch a view at once.
/// The arrow keys move between them and choose, Home and End jump, and Tab leaves the row.
#[derive(IntoElement)]
pub struct SegmentedControl {
    id: ElementId,
    items: Vec<SegmentedControlItem>,
    label: Option<SharedString>,
    on_value_change: Option<ChangeHandler>,
    value: Option<SharedString>,
}

impl SegmentedControl {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            items: Vec::new(),
            label: None,
            on_value_change: None,
            value: None,
        }
    }

    pub fn items(mut self, items: impl IntoIterator<Item = SegmentedControlItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Names the control for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn on_value_change(
        mut self,
        handler: impl Fn(&SharedString, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// Sets the chosen item. Without one, the first enabled item is the tab stop.
    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = Some(value.into());
        self
    }
}

impl RenderOnce for SegmentedControl {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let enabled: Vec<bool> = self.items.iter().map(|item| !item.disabled).collect();
        let selected = self
            .items
            .iter()
            .position(|item| Some(&item.value) == self.value.as_ref());
        let roving = Roving::new((self.id.clone(), "focus"), enabled, selected, window, cx);
        let values: Vec<SharedString> = self.items.iter().map(|item| item.value.clone()).collect();
        let on_arrow = self.on_value_change.clone();
        let chosen = self.value.clone();
        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);
        let (hover, muted, ink) = (colors.surface_hover, colors.ink_muted, colors.ink);

        let segments: Vec<_> = self
            .items
            .into_iter()
            .enumerate()
            .map(|(index, item)| {
                let focus = roving.handle(index);
                let is_on = Some(&item.value) == self.value.as_ref();
                let shows_focus = !item.disabled
                    && focus.is_focused(window)
                    && crate::shared::keyboard_focus(window, cx);
                let on_change = self.on_value_change.clone();
                let value = item.value.clone();

                let segment_id = (self.id.clone(), index.to_string());
                let fade = Fade::keyed(segment_id.clone(), usize::from(is_on), window, cx);
                let rest = Tint {
                    background: if is_on { colors.primary } else { colors.bg },
                    border: if is_on {
                        colors.primary
                    } else {
                        colors.line_strong
                    },
                    text: if is_on { colors.on_primary } else { muted },
                };
                let hovered = if is_on {
                    rest
                } else {
                    Tint {
                        background: hover,
                        text: ink,
                        ..rest
                    }
                };
                let shown = fade.shown([rest, hovered, hovered]);

                let segment = Radio::new(segment_id)
                    .checked(is_on)
                    .disabled(item.disabled)
                    .track_focus(&focus)
                    .tab_stop(focus.tab_stop)
                    .accessibility_label(item.label.clone())
                    .set_position(index + 1, values.len())
                    .on_change(move |_, _, window, cx| {
                        if let Some(handler) = &on_change {
                            handler(&value, window, cx);
                        }
                    })
                    .relative()
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .h(density.control_height())
                    .px(density.control_padding())
                    .when(index > 0, |segment| segment.ml(px(-1.0)))
                    .border_1()
                    .font_family(tokens::FONT_SANS)
                    .font_weight(FontWeight::MEDIUM)
                    .text_size(density.text_size())
                    .line_height(density.text_size())
                    .whitespace_nowrap()
                    .when(!item.disabled, |segment| {
                        fade.track(segment).cursor_pointer()
                    })
                    .when(item.disabled, |segment| {
                        segment
                            .opacity(0.45)
                            .cursor(CursorStyle::OperationNotAllowed)
                    })
                    .child(item.label)
                    .when(is_on || shown.border != rest.border, |segment| {
                        segment.child(raised(
                            div()
                                .absolute()
                                .inset(px(-1.0))
                                .border_1()
                                .border_color(shown.border),
                        ))
                    })
                    .when(shows_focus, |segment| {
                        segment.child(raised_ring(focus_ring(px(1.0), cx)))
                    });

                segment
                    .bg(shown.background)
                    .border_color(shown.border)
                    .text_color(shown.text)
            })
            .collect();

        div()
            .id(self.id)
            .role(Role::RadioGroup)
            .when_some(self.label, |group, label| group.aria_label(label))
            .flex()
            .flex_none()
            .on_key_down(roving.on_key_down(Arrows::All, move |index, window, cx| {
                let is_new = chosen.as_ref() != Some(&values[index]);

                if let (Some(handler), true) = (&on_arrow, is_new) {
                    handler(&values[index], window, cx);
                }
            }))
            .children(segments)
    }
}
