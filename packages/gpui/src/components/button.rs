use super::icon::Icon;
use super::spinner::Spinner;
use super::{ActionTone, Size};
use crate::icon_name::IconName;
use crate::shared::{focus_ring, raised_ring};
use crate::theme::ActiveTheme;
use crate::tokens::{self, Colors};
use gpui::{
    App, ClickEvent, CursorStyle, ElementId, FocusHandle, FontWeight, Hsla, IntoElement,
    MouseButton, RenderOnce, Role, SharedString, Window, div, prelude::*, px, transparent_black,
};
use gpui_base::A11yDisabledExt;

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum ButtonVariant {
    /// The main action, one per view.
    Primary,
    #[default]
    Secondary,
    /// Toolbars and tertiary actions.
    Ghost,
}

type ClickHandler = Box<dyn Fn(&ClickEvent, &mut Window, &mut App)>;

/// Triggers an action. Label it with a verb.
#[derive(IntoElement)]
pub struct Button {
    id: ElementId,
    label: SharedString,
    block: bool,
    disabled: bool,
    focus: Option<FocusHandle>,
    icon: Option<IconName>,
    icon_only: bool,
    loading: bool,
    on_click: Option<ClickHandler>,
    size: Size,
    tone: ActionTone,
    trailing_icon: Option<IconName>,
    variant: ButtonVariant,
}

impl Button {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            block: false,
            disabled: false,
            focus: None,
            icon: None,
            icon_only: false,
            loading: false,
            on_click: None,
            size: Size::default(),
            tone: ActionTone::default(),
            trailing_icon: None,
            variant: ButtonVariant::default(),
        }
    }

    /// Fills the width of the container, for stacked actions.
    pub fn block(mut self, block: bool) -> Self {
        self.block = block;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Uses this focus handle, for an app that moves focus to the button itself.
    pub fn focus_handle(mut self, focus: &FocusHandle) -> Self {
        self.focus = Some(focus.clone());
        self
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Draws only the icon in a square. The label still names the button for screen readers.
    pub fn icon_only(mut self, icon_only: bool) -> Self {
        self.icon_only = icon_only;
        self
    }

    /// Shows the spinner and blocks clicks. Change the label to the ongoing verb, such as "Saving".
    pub fn loading(mut self, loading: bool) -> Self {
        self.loading = loading;
        self
    }

    /// Runs on click, and on Enter or Space when the button has focus.
    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_click = Some(Box::new(handler));
        self
    }

    /// `Md` follows the density. Set another size only to match a neighbour.
    pub fn size(mut self, size: Size) -> Self {
        self.size = size;
        self
    }

    pub fn tone(mut self, tone: ActionTone) -> Self {
        self.tone = tone;
        self
    }

    /// Sets an icon after the label, such as the caret of a menu button.
    pub fn trailing_icon(mut self, icon: IconName) -> Self {
        self.trailing_icon = Some(icon);
        self
    }

    pub fn variant(mut self, variant: ButtonVariant) -> Self {
        self.variant = variant;
        self
    }
}

impl RenderOnce for Button {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let keyed = window
            .use_keyed_state(self.id.clone(), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let focus = self.focus.clone().unwrap_or(keyed);
        let theme = cx.theme();
        let density = theme.density;
        let (height, padding, text_size) = match self.size {
            Size::Sm => (tokens::CONTROL_SM, px(10.0), px(13.0)),
            Size::Md => (
                density.control_height(),
                density.control_padding(),
                density.text_size(),
            ),
            Size::Lg => (tokens::CONTROL_LG, px(16.0), density.text_size()),
        };
        let paint = ButtonPaint::new(self.variant, self.tone, &theme.colors);
        let is_enabled = !self.disabled && !self.loading;
        let shows_focus =
            is_enabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);

        div()
            .id(self.id)
            .role(Role::Button)
            .aria_label(self.label.clone())
            .relative()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .gap(tokens::SPACE_2)
            .h(height)
            .px(padding)
            .when(self.block, |button| button.w_full())
            .when(self.icon_only, |button| button.w(height).px_0())
            .border_1()
            .border_color(paint.rest.border)
            .bg(paint.rest.background)
            .text_color(paint.rest.text)
            .font_family(tokens::FONT_SANS)
            .font_weight(FontWeight::MEDIUM)
            .text_size(text_size)
            .line_height(text_size)
            .whitespace_nowrap()
            .when(is_enabled, |button| {
                button
                    .track_focus(&focus.tab_stop(true))
                    .cursor_pointer()
                    .hover(|style| {
                        style
                            .border_color(paint.hover.border)
                            .bg(paint.hover.background)
                            .text_color(paint.hover.text)
                    })
                    .active(|style| {
                        style
                            .border_color(paint.pressed.border)
                            .bg(paint.pressed.background)
                            .text_color(paint.pressed.text)
                    })
                    .when_some(self.on_click, |button, handler| button.on_click(handler))
            })
            .when(!is_enabled, |button| {
                button.on_mouse_down(MouseButton::Left, |_, _, cx| cx.stop_propagation())
            })
            .when(self.disabled, |button| {
                button.cursor(CursorStyle::OperationNotAllowed)
            })
            .when(self.disabled && !self.loading, |button| {
                // GPUI fades the fill and the border one by one, so a border the colour of the fill
                // would show as a darker edge where CSS fades the button as one layer.
                button
                    .opacity(0.45)
                    .when(paint.rest.border == paint.rest.background, |button| {
                        button.border_color(transparent_black())
                    })
            })
            .when(self.loading, |button| {
                button.child(
                    Spinner::new("spinner")
                        .decorative()
                        .size(Size::Sm)
                        .color(paint.rest.text),
                )
            })
            .when_some(self.icon.filter(|_| !self.loading), |button, icon| {
                button.child(Icon::new(icon))
            })
            .when(!self.icon_only, |button| button.child(self.label))
            .when_some(self.trailing_icon, |button, icon| {
                button.child(Icon::new(icon))
            })
            .when(shows_focus, |button| {
                button.child(raised_ring(focus_ring(px(1.0), cx)))
            })
            .a11y_disabled(!is_enabled)
    }
}

#[derive(Clone, Copy)]
pub(crate) struct StatePaint {
    pub background: Hsla,
    pub border: Hsla,
    pub text: Hsla,
}

pub(crate) struct ButtonPaint {
    pub rest: StatePaint,
    pub hover: StatePaint,
    pub pressed: StatePaint,
}

impl ButtonPaint {
    pub(crate) fn new(variant: ButtonVariant, tone: ActionTone, colors: &Colors) -> Self {
        match (variant, tone) {
            (ButtonVariant::Primary, ActionTone::Neutral) => {
                Self::solid(colors.primary, colors.primary_hover, colors.on_primary)
            }
            (ButtonVariant::Primary, ActionTone::Danger) => {
                Self::solid(colors.danger, colors.danger_hover, colors.on_danger)
            }
            (ButtonVariant::Secondary, ActionTone::Neutral) => {
                Self::neutral(colors.bg, colors.line_strong, colors)
            }
            (ButtonVariant::Ghost, ActionTone::Neutral) => {
                Self::neutral(transparent_black(), transparent_black(), colors)
            }
            (ButtonVariant::Secondary, ActionTone::Danger) => {
                Self::danger(colors.bg, colors.danger, colors.danger_hover, colors)
            }
            (ButtonVariant::Ghost, ActionTone::Danger) => Self::danger(
                transparent_black(),
                transparent_black(),
                transparent_black(),
                colors,
            ),
        }
    }

    fn solid(fill: Hsla, hover_fill: Hsla, text: Hsla) -> Self {
        let rest = StatePaint {
            background: fill,
            border: fill,
            text,
        };
        let hover = StatePaint {
            background: hover_fill,
            border: hover_fill,
            text,
        };

        Self {
            rest,
            hover,
            pressed: hover,
        }
    }

    fn neutral(background: Hsla, border: Hsla, colors: &Colors) -> Self {
        let rest = StatePaint {
            background,
            border,
            text: colors.ink,
        };

        Self {
            rest,
            hover: StatePaint {
                background: colors.surface_hover,
                ..rest
            },
            pressed: StatePaint {
                background: colors.surface_pressed,
                ..rest
            },
        }
    }

    fn danger(background: Hsla, border: Hsla, hover_border: Hsla, colors: &Colors) -> Self {
        let hover = StatePaint {
            background: colors.danger_bg,
            border: hover_border,
            text: colors.danger_hover,
        };

        Self {
            rest: StatePaint {
                background,
                border,
                text: colors.danger,
            },
            hover,
            pressed: hover,
        }
    }
}
