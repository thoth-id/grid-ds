//! [`ChannelStrip`], a mixer channel.

use super::fader::Fader;
use super::knob::{Knob, KnobSize};
use super::meter::MeterValue;
use super::pan::PanNames;
use crate::shared::{focus_ring, raised, raised_ring};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, CursorStyle, ElementId, FontWeight, IntoElement, RenderOnce, Role, SharedString, Window,
    div, prelude::*, px,
};
use std::rc::Rc;

type FlagHandler = Rc<dyn Fn(bool, &mut Window, &mut App)>;
type NumberHandler = Rc<dyn Fn(f32, &mut Window, &mut App)>;

/// A mixer channel: its name, a pan knob, a fader with a meter, and mute and solo toggles.
/// Strips next to each other share their border when all but the first are `joined`.
#[derive(IntoElement)]
pub struct ChannelStrip {
    id: ElementId,
    disabled: bool,
    is_joined: bool,
    label: SharedString,
    length: f32,
    level: Option<MeterValue>,
    muted: bool,
    on_muted_change: Option<FlagHandler>,
    on_pan_change: Option<NumberHandler>,
    on_solo_change: Option<FlagHandler>,
    on_volume_change: Option<NumberHandler>,
    pan: f32,
    solo: bool,
    volume: f32,
}

impl ChannelStrip {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            disabled: false,
            is_joined: false,
            label: label.into(),
            length: 160.0,
            level: None,
            muted: false,
            on_muted_change: None,
            on_pan_change: None,
            on_solo_change: None,
            on_volume_change: None,
            pan: 0.0,
            solo: false,
            volume: 0.0,
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Shares its left border with the strip before it.
    pub fn joined(mut self, joined: bool) -> Self {
        self.is_joined = joined;
        self
    }

    /// Sets the length of the fader in px. Default 160.
    pub fn length(mut self, length: f32) -> Self {
        self.length = length;
        self
    }

    /// The level that the meter beside the fader shows, in dB.
    pub fn level(mut self, level: impl Into<MeterValue>) -> Self {
        self.level = Some(level.into());
        self
    }

    pub fn muted(mut self, muted: bool) -> Self {
        self.muted = muted;
        self
    }

    pub fn on_muted_change(
        mut self,
        handler: impl Fn(bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_muted_change = Some(Rc::new(handler));
        self
    }

    pub fn on_pan_change(mut self, handler: impl Fn(f32, &mut Window, &mut App) + 'static) -> Self {
        self.on_pan_change = Some(Rc::new(handler));
        self
    }

    pub fn on_solo_change(
        mut self,
        handler: impl Fn(bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_solo_change = Some(Rc::new(handler));
        self
    }

    pub fn on_volume_change(
        mut self,
        handler: impl Fn(f32, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_volume_change = Some(Rc::new(handler));
        self
    }

    /// From -100 (left) to 100 (right).
    pub fn pan(mut self, pan: f32) -> Self {
        self.pan = pan;
        self
    }

    pub fn solo(mut self, solo: bool) -> Self {
        self.solo = solo;
        self
    }

    /// In dB.
    pub fn volume(mut self, volume: f32) -> Self {
        self.volume = volume;
        self
    }
}

/// One of the two square switches under the fader.
fn switch(
    id: ElementId,
    short: SharedString,
    name: SharedString,
    is_pressed: bool,
    is_disabled: bool,
    is_first: bool,
    on_change: Option<FlagHandler>,
    window: &mut Window,
    cx: &mut App,
) -> impl IntoElement + use<> {
    let focus = window
        .use_keyed_state(id.clone(), cx, |_, cx| cx.focus_handle())
        .read(cx)
        .clone();
    let colors = cx.theme().colors.clone();
    let shows_focus =
        !is_disabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
    let (hover, active) = (colors.surface_hover, colors.surface_pressed);

    gpui_base::Toggle::new(id)
        .pressed(is_pressed)
        .disabled(is_disabled)
        .track_focus(&focus.tab_stop(true))
        .accessibility_label(name)
        .when_some(on_change, |toggle, handler| {
            toggle.on_change(move |pressed, _, window, cx| handler(pressed, window, cx))
        })
        .relative()
        .flex()
        .flex_1()
        .items_center()
        .justify_center()
        .h(tokens::CONTROL_SM)
        .when(!is_first, |toggle| toggle.ml(px(-1.0)))
        .border_1()
        .border_color(colors.line_strong)
        .bg(if is_pressed { active } else { colors.bg })
        .text_color(colors.ink)
        .font_family(tokens::FONT_SANS)
        .font_weight(FontWeight::MEDIUM)
        .text_size(px(13.0))
        .line_height(px(13.0))
        .when(!is_disabled, |toggle| {
            toggle.cursor_pointer().when(!is_pressed, |toggle| {
                toggle
                    .hover(move |style| style.bg(hover))
                    .active(move |style| style.bg(active))
            })
        })
        .when(is_disabled, |toggle| {
            toggle
                .opacity(0.45)
                .cursor(CursorStyle::OperationNotAllowed)
        })
        .child(short)
        .when(is_pressed, |toggle| {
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

impl RenderOnce for ChannelStrip {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let name = self.label.clone();
        let named = |text: Text, cx: &App| cx.text_with(text, &[("name", &name)]);
        let id = self.id.clone();
        let (on_pan, on_volume) = (self.on_pan_change, self.on_volume_change);
        let names = PanNames::new(cx);
        let section = |padding: f32| div().w_full().py(px(padding)).flex().justify_center();
        let mut knob = Knob::new((id.clone(), "pan"))
            .aria_label(named(Text::StripPanOf, cx))
            .label(cx.text(Text::StripPan))
            .bipolar(true)
            .min(-100.0)
            .max(100.0)
            .size(KnobSize::Sm)
            .value(self.pan)
            .format(move |value| names.text(value))
            .disabled(self.disabled);

        if let Some(handler) = on_pan {
            knob = knob.on_value_change(move |value, window, cx| handler(value, window, cx));
        }

        let mut fader = Fader::new((id.clone(), "volume"))
            .label(named(Text::StripVolume, cx))
            .length(self.length)
            .value(self.volume)
            .dimmed(self.muted)
            .disabled(self.disabled);
        let level_label = named(Text::StripLevel, cx);

        if let Some(level) = self.level {
            fader = fader
                .meter(level)
                .meter_options(move |meter| meter.label(level_label.clone()).thickness(8.0));
        }

        if let Some(handler) = on_volume {
            fader = fader.on_value_change(move |value, window, cx| handler(value, window, cx));
        }

        let mute = switch(
            (id.clone(), "mute").into(),
            cx.text(Text::StripMuteShort),
            named(Text::StripMute, cx),
            self.muted,
            self.disabled,
            true,
            self.on_muted_change,
            window,
            cx,
        );
        let solo = switch(
            (id.clone(), "solo").into(),
            cx.text(Text::StripSoloShort),
            named(Text::StripSolo, cx),
            self.solo,
            self.disabled,
            false,
            self.on_solo_change,
            window,
            cx,
        );

        div()
            .id(id.clone())
            .role(Role::Group)
            .aria_label(self.label.clone())
            .flex()
            .flex_col()
            .flex_none()
            .items_center()
            .w(px(136.0))
            .border_1()
            .border_color(colors.line)
            .bg(colors.bg)
            .when(self.is_joined, |strip| strip.ml(px(-1.0)))
            .child(
                div()
                    .w_full()
                    .p(px(8.0))
                    .border_b_1()
                    .border_color(colors.line)
                    .text_color(colors.ink)
                    .font_family(tokens::FONT_SANS)
                    .font_weight(FontWeight::MEDIUM)
                    .text_size(px(13.0))
                    .line_height(px(16.0))
                    .text_center()
                    .whitespace_nowrap()
                    .overflow_hidden()
                    .text_ellipsis()
                    .child(self.label),
            )
            .child(
                section(12.0)
                    .border_b_1()
                    .border_color(colors.line)
                    .child(knob),
            )
            .child(section(12.0).flex_1().child(fader))
            .child(
                div()
                    .id((id, "switches"))
                    .role(Role::Group)
                    .aria_label(named(Text::StripSwitches, cx))
                    .flex()
                    .w_full()
                    .p(px(8.0))
                    .border_t_1()
                    .border_color(colors.line)
                    .child(mute)
                    .child(solo),
            )
    }
}
