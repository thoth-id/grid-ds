use super::button::ButtonVariant;
use super::icon_button::IconButton;
use crate::icon_name::IconName;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use gpui::{
    App, ClickEvent, ElementId, FontWeight, IntoElement, RenderOnce, SharedString, Window, div,
    prelude::*, px,
};
use std::rc::Rc;

type ClickHandler = Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>;

/// A ghost icon button with a square count badge, the trigger of `NotificationCenter`. The badge
/// is `ink`, not a status colour: the count is the signal.
#[derive(IntoElement)]
pub struct NotificationBell {
    id: ElementId,
    count: usize,
    disabled: bool,
    label: Option<SharedString>,
    on_click: Option<ClickHandler>,
}

impl NotificationBell {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            count: 0,
            disabled: false,
            label: None,
            on_click: None,
        }
    }

    /// Sets the unread notifications. Zero hides the badge and above 99 it reads `99+`. Keep it for
    /// unread, not for the total.
    pub fn count(mut self, count: usize) -> Self {
        self.count = count;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Replaces the accessible name. Default "Notifications", or "Notifications, 3 unread" with
    /// the real number, never `99+`.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_click = Some(Rc::new(handler));
        self
    }
}

impl RenderOnce for NotificationBell {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let label = self.label.unwrap_or_else(|| match self.count {
            0 => cx.text(Text::NotifyTitle),
            count => cx.text_count(Text::NotifyBellUnread, count),
        });
        let on_click = self.on_click;
        let button = IconButton::new((self.id.clone(), "button"), label, IconName::Notifications)
            .variant(ButtonVariant::Ghost)
            .disabled(self.disabled)
            .on_click(move |event, window, cx| {
                if let Some(on_click) = &on_click {
                    on_click(event, window, cx);
                }
            });
        let badge = (self.count > 0).then(|| {
            let text: SharedString = if self.count > 99 {
                "99+".into()
            } else {
                self.count.to_string().into()
            };

            // React offsets it 5px from the padding box of the button, 1px inside its border.
            div()
                .absolute()
                .top(px(-4.0))
                .right(px(-4.0))
                .flex()
                .items_center()
                .justify_center()
                .min_w(px(16.0))
                .h(px(16.0))
                .px(px(3.0))
                .border_1()
                .border_color(colors.bg)
                .bg(colors.ink)
                .text_color(colors.bg)
                .font_family(crate::tokens::FONT_MONO)
                .font_weight(FontWeight::SEMIBOLD)
                .text_size(px(10.0))
                .line_height(px(10.0))
                .child(text)
        });

        div()
            .id(self.id)
            .relative()
            .flex_none()
            .child(button)
            .children(badge)
    }
}
