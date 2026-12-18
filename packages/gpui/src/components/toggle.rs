use super::icon::Icon;
use super::Size;
use crate::icon_name::IconName;
use crate::shared::{focus_ring, raised, raised_ring};
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, CursorStyle, ElementId, FontWeight, IntoElement, RenderOnce, SharedString, Window,
    div, prelude::*, px,
};

type ChangeHandler = Box<dyn Fn(bool, &mut Window, &mut App)>;

/// A button that stays pressed or not, for view options in a toolbar.
/// Use [`InputSwitch`](super::input_switch::InputSwitch) for a setting.
#[derive(IntoElement)]
pub struct Toggle {
    id: ElementId,
    disabled: bool,
    icon: Option<IconName>,
    icon_only: bool,
    joined: bool,
    label: SharedString,
    on_pressed_change: Option<ChangeHandler>,
    pressed: bool,
    size: Size,
}

impl Toggle {
    /// `label` is the text of the button, and the name of an icon-only one.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            disabled: false,
            icon: None,
            icon_only: false,
            joined: false,
            label: label.into(),
            on_pressed_change: None,
            pressed: false,
            size: Size::default(),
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

    /// Draws a square button with the icon only. The label stays its name for screen readers.
    pub fn icon_only(mut self, icon_only: bool) -> Self {
        self.icon_only = icon_only;
        self
    }

    /// Shares its left border with the toggle before it.
    pub(super) fn joined(mut self, joined: bool) -> Self {
        self.joined = joined;
        self
    }

    pub fn on_pressed_change(
        mut self,
        handler: impl Fn(bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_pressed_change = Some(Box::new(handler));
        self
    }

    pub fn pressed(mut self, pressed: bool) -> Self {
        self.pressed = pressed;
        self
    }

    /// `Md` follows the density. Set another size only to match a neighbour.
    pub fn size(mut self, size: Size) -> Self {
        self.size = size;
        self
    }
}

impl RenderOnce for Toggle {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let focus = window
            .use_keyed_state(self.id.clone(), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let theme = cx.theme();
        let (colors, density) = (&theme.colors, theme.density);
        let (height, padding, text_size) = match self.size {
            Size::Sm => (tokens::CONTROL_SM, px(10.0), px(13.0)),
            Size::Md => (
                density.control_height(),
                density.control_padding(),
                density.text_size(),
            ),
            Size::Lg => (tokens::CONTROL_LG, px(16.0), density.text_size()),
        };
        let shows_focus =
            !self.disabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let (hover, active) = (colors.surface_hover, colors.surface_pressed);

        gpui_base::Toggle::new(self.id)
            .pressed(self.pressed)
            .disabled(self.disabled)
            .track_focus(&focus.tab_stop(true))
            .accessibility_label(self.label.clone())
            .when_some(self.on_pressed_change, |toggle, handler| {
                toggle.on_change(move |pressed, _, window, cx| handler(pressed, window, cx))
            })
            .relative()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .gap(tokens::SPACE_2)
            .h(height)
            .when(self.icon_only, |toggle| toggle.w(height))
            .when(!self.icon_only, |toggle| toggle.px(padding))
            .when(self.joined, |toggle| toggle.ml(px(-1.0)))
            .border_1()
            .border_color(colors.line_strong)
            .bg(if self.pressed { active } else { colors.bg })
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .font_weight(FontWeight::MEDIUM)
            .text_size(text_size)
            .line_height(text_size)
            .whitespace_nowrap()
            .when(!self.disabled, |toggle| {
                toggle
                    .cursor_pointer()
                    .when(!self.pressed, |toggle| {
                        toggle
                            .hover(move |style| style.bg(hover))
                            .active(move |style| style.bg(active))
                    })
            })
            .when(self.disabled, |toggle| {
                toggle
                    .opacity(0.45)
                    .cursor(CursorStyle::OperationNotAllowed)
            })
            .children(self.icon.map(Icon::new))
            .when(!self.icon_only, |toggle| toggle.child(self.label))
            .when(self.pressed, |toggle| {
                toggle.child(raised(
                    div()
                        .absolute()
                        .inset(px(-1.0))
                        .border_1()
                        .border_color(colors.ink),
                ))
            })
            .when(shows_focus, |toggle| {
                toggle.child(raised_ring(focus_ring(px(1.0), cx)))
            })
    }
}
