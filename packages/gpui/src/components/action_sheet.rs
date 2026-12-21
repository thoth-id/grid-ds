use super::ActionTone;
use super::bottom_sheet::{BottomSheet, Snap};
use super::dialog::close_dialog;
use super::icon::Icon;
use super::open::{OpenProps, open_api};
use crate::icon_name::IconName;
use crate::shared::{Fade, cell_ring, keyboard_focus};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, Edges, ElementId, FontWeight, IntoElement, ParentElement, RenderOnce, Role,
    SharedString, Window, div, prelude::*, px,
};
use gpui_base::A11yDisabledExt;
use std::rc::Rc;

type Select = Rc<dyn Fn(&mut Window, &mut App)>;

/// One row of an [`ActionSheet`].
pub struct SheetAction {
    label: SharedString,
    disabled: bool,
    icon: Option<IconName>,
    on_select: Option<Select>,
    tone: ActionTone,
}

impl SheetAction {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            label: label.into(),
            disabled: false,
            icon: None,
            on_select: None,
            tone: ActionTone::Neutral,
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

    /// Runs after the sheet closes.
    pub fn on_select(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_select = Some(Rc::new(handler));
        self
    }

    /// Use `Danger` for an action that deletes or cannot be undone.
    pub fn tone(mut self, tone: ActionTone) -> Self {
        self.tone = tone;
        self
    }
}

/// A [`BottomSheet`] that lists actions to pick from, with a Cancel row at the end. Focus starts
/// on the first action that is enabled.
#[derive(IntoElement)]
pub struct ActionSheet {
    id: ElementId,
    actions: Vec<SheetAction>,
    cancel_label: Option<SharedString>,
    contained: bool,
    description: Option<SharedString>,
    open: OpenProps,
    title: SharedString,
    trigger: Option<AnyElement>,
}

impl ActionSheet {
    pub fn new(id: impl Into<ElementId>, title: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            actions: Vec::new(),
            cancel_label: None,
            contained: false,
            description: None,
            open: OpenProps::default(),
            title: title.into(),
            trigger: None,
        }
    }

    pub fn actions(mut self, actions: impl IntoIterator<Item = SheetAction>) -> Self {
        self.actions.extend(actions);
        self
    }

    pub fn cancel_label(mut self, label: impl Into<SharedString>) -> Self {
        self.cancel_label = Some(label.into());
        self
    }

    /// Draws it inside its parent element instead of over the window. See
    /// [`BottomSheet::contained`]. Default false.
    pub fn contained(mut self, contained: bool) -> Self {
        self.contained = contained;
        self
    }

    /// Sets a line of muted text under the title.
    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn trigger(mut self, trigger: impl IntoElement) -> Self {
        self.trigger = Some(trigger.into_any_element());
        self
    }

    open_api!(open);
}

impl RenderOnce for ActionSheet {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let cancel_label = self
            .cancel_label
            .unwrap_or_else(|| cx.text(Text::MobileActionCancel));
        let first = self.actions.iter().position(|action| !action.disabled);
        let row = |id: ElementId, label: SharedString, icon: Option<IconName>| {
            div()
                .id(id)
                .role(Role::Button)
                .aria_label(label.clone())
                .flex()
                .items_center()
                .justify_center()
                .gap(tokens::SPACE_2)
                .w_full()
                .min_h(px(52.0))
                .px(tokens::SPACE_4)
                .py(tokens::SPACE_2)
                .relative()
                .bg(colors.bg)
                .text_color(colors.ink)
                .font_weight(FontWeight::MEDIUM)
                .children(icon.map(|icon| Icon::new(icon).size(px(20.0))))
                .child(label)
        };
        let mut initial = None;
        let mut list = div().flex().flex_col();

        for (index, action) in self.actions.into_iter().enumerate() {
            let id: ElementId = (self.id.clone(), format!("action-{index}")).into();
            let focus = window
                .use_keyed_state((id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
                .read(cx)
                .clone();

            if Some(index) == first {
                initial = Some(focus.clone());
            }

            let on_select = action.on_select;
            let tone = if action.tone == ActionTone::Danger {
                colors.danger
            } else {
                colors.ink
            };
            let fade = Fade::new(id.clone(), window, cx);
            let shows_focus = focus.is_focused(window) && keyboard_focus(window, cx);
            // The border sits outside the 52px row, as the divider between the items of a list.
            let item = row(id, action.label.clone(), action.icon)
                .text_color(tone)
                .when(index > 0, |item| {
                    item.min_h(px(53.0)).border_t_1().border_color(colors.line)
                })
                .children(shows_focus.then(|| {
                    cell_ring(
                        Edges {
                            top: true,
                            right: false,
                            bottom: true,
                            left: false,
                        },
                        cx,
                    )
                }));

            let item = if action.disabled {
                item.text_color(colors.ink_subtle)
                    .cursor_default()
                    .a11y_disabled(true)
                    .into_any_element()
            } else {
                fade.track(item.track_focus(&focus.tab_stop(true)))
                    .cursor_pointer()
                    .bg(fade.color([colors.bg, colors.surface_hover, colors.surface_pressed]))
                    .on_click(move |_, window, cx| {
                        close_dialog(window, cx);

                        if let Some(on_select) = &on_select {
                            on_select(window, cx);
                        }
                    })
                    .a11y_disabled(false)
                    .into_any_element()
            };

            list = list.child(item);
        }

        let cancel = {
            let focus = window
                .use_keyed_state((self.id.clone(), "cancel"), cx, |_, cx| cx.focus_handle())
                .read(cx)
                .clone();

            let id: ElementId = (self.id.clone(), "cancel-row").into();
            let fade = Fade::new(id.clone(), window, cx);

            let shows_focus = focus.is_focused(window) && keyboard_focus(window, cx);

            fade.track(
                row(id, cancel_label, None)
                    .track_focus(&focus.tab_stop(true))
                    .font_weight(FontWeight::SEMIBOLD)
                    .border_t_1()
                    .border_color(colors.line)
                    .children(shows_focus.then(|| {
                        cell_ring(
                            Edges {
                                top: true,
                                right: false,
                                bottom: false,
                                left: false,
                            },
                            cx,
                        )
                    })),
            )
            .cursor_pointer()
            .bg(fade.color([colors.surface, colors.surface_hover, colors.surface_pressed]))
            .on_click(|_, window, cx| close_dialog(window, cx))
        };

        let mut sheet = BottomSheet::new(self.id.clone(), self.title)
            .contained(self.contained)
            .open_props(self.open)
            .initial_focus(initial)
            .padded(false)
            .snap_points([Snap::Auto])
            .show_close(false);

        if let Some(trigger) = self.trigger {
            sheet = sheet.trigger(trigger);
        }

        sheet
            .children(self.description.map(|description| {
                div()
                    .px(tokens::SPACE_4)
                    .py(tokens::SPACE_3)
                    .border_b_1()
                    .border_color(colors.line)
                    .text_color(colors.ink_muted)
                    .flex()
                    .justify_center()
                    .child(description)
            }))
            .child(list)
            .child(cancel)
    }
}
