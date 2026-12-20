use super::Size;
use super::icon::Icon;
use crate::core::audio::time_text;
use crate::icon_name::IconName;
use crate::shared::{focus_ring, raised, raised_ring};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, CursorStyle, ElementId, IntoElement, Pixels, RenderOnce, Role, SharedString, Window,
    accesskit, div, prelude::*, px,
};
use gpui_base::A11yDisabledExt;
use std::rc::Rc;

type Handler = Rc<dyn Fn(&mut Window, &mut App)>;
type FlagHandler = Rc<dyn Fn(bool, &mut Window, &mut App)>;

/// The optional buttons of a [`Transport`]. Play and Stop are always there.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum TransportControl {
    Back,
    Forward,
    Loop,
    Record,
}

const ALL_CONTROLS: [TransportControl; 4] = [
    TransportControl::Back,
    TransportControl::Record,
    TransportControl::Forward,
    TransportControl::Loop,
];

/// Joined play, stop, record, loop, back and forward buttons with an optional time readout.
///
/// Record is the only control that uses `danger`, and only while recording. Its mark stays a
/// round dot on purpose: it is the conventional record symbol and a square already means Stop.
#[derive(IntoElement)]
pub struct Transport {
    id: ElementId,
    controls: Vec<TransportControl>,
    disabled: bool,
    duration: Option<f32>,
    label: Option<SharedString>,
    looping: bool,
    on_back: Option<Handler>,
    on_forward: Option<Handler>,
    on_loop_change: Option<FlagHandler>,
    on_playing_change: Option<FlagHandler>,
    on_recording_change: Option<FlagHandler>,
    on_stop: Option<Handler>,
    playing: bool,
    recording: bool,
    size: Size,
    time: Option<f32>,
}

impl Transport {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            controls: ALL_CONTROLS.to_vec(),
            disabled: false,
            duration: None,
            label: None,
            looping: false,
            on_back: None,
            on_forward: None,
            on_loop_change: None,
            on_playing_change: None,
            on_recording_change: None,
            on_stop: None,
            playing: false,
            recording: false,
            size: Size::Md,
            time: None,
        }
    }

    /// Sets which optional buttons show. Default all of them. Hide Record when the app cannot
    /// record.
    pub fn controls(mut self, controls: impl IntoIterator<Item = TransportControl>) -> Self {
        self.controls = controls.into_iter().collect();
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// The length of the take, in seconds, so that a long one shows hours in the readout.
    pub fn duration(mut self, duration: f32) -> Self {
        self.duration = Some(duration);
        self
    }

    /// Names the group for screen readers. Default "Transport".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn looping(mut self, looping: bool) -> Self {
        self.looping = looping;
        self
    }

    pub fn on_back(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_back = Some(Rc::new(handler));
        self
    }

    pub fn on_forward(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_forward = Some(Rc::new(handler));
        self
    }

    pub fn on_loop_change(
        mut self,
        handler: impl Fn(bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_loop_change = Some(Rc::new(handler));
        self
    }

    /// Play switches between Play and Pause. Stop reports `false` here too.
    pub fn on_playing_change(
        mut self,
        handler: impl Fn(bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_playing_change = Some(Rc::new(handler));
        self
    }

    /// Stop reports `false` here too.
    pub fn on_recording_change(
        mut self,
        handler: impl Fn(bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_recording_change = Some(Rc::new(handler));
        self
    }

    pub fn on_stop(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_stop = Some(Rc::new(handler));
        self
    }

    pub fn playing(mut self, playing: bool) -> Self {
        self.playing = playing;
        self
    }

    pub fn recording(mut self, recording: bool) -> Self {
        self.recording = recording;
        self
    }

    pub fn size(mut self, size: Size) -> Self {
        self.size = size;
        self
    }

    /// Shows the readout, in seconds.
    pub fn time(mut self, time: f32) -> Self {
        self.time = Some(time);
        self
    }
}

/// What a button of the row does when it is pressed.
enum Action {
    Press(Option<Handler>),
    Switch {
        is_on: bool,
        is_record: bool,
        on_change: Option<FlagHandler>,
    },
}

struct Cell {
    id: ElementId,
    glyph: IconName,
    label: SharedString,
    action: Action,
}

/// The height of the buttons, which is also their width, and the padding of the readout.
fn measures(size: Size, cx: &App) -> (Pixels, Pixels, Pixels) {
    let density = cx.theme().density;

    match size {
        Size::Sm => (tokens::CONTROL_SM, px(10.0), px(13.0)),
        Size::Md => (
            density.control_height(),
            density.control_padding(),
            density.text_size(),
        ),
        Size::Lg => (tokens::CONTROL_LG, px(16.0), density.text_size()),
    }
}

/// One square button of the row. All but the first share the border of the one before.
fn button(
    cell: Cell,
    is_first: bool,
    side: Pixels,
    is_disabled: bool,
    window: &mut Window,
    cx: &mut App,
) -> impl IntoElement + use<> {
    let focus = window
        .use_keyed_state(cell.id.clone(), cx, |_, cx| cx.focus_handle())
        .read(cx)
        .clone();
    let colors = cx.theme().colors.clone();
    let shows_focus =
        !is_disabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
    let (is_on, is_record, is_switch) = match &cell.action {
        Action::Switch {
            is_on, is_record, ..
        } => (*is_on, *is_record, true),
        Action::Press(_) => (false, false, false),
    };
    let is_armed = is_on && is_record;
    let (rest, border, text, hover) = if is_armed {
        (
            colors.danger,
            colors.danger,
            colors.on_danger,
            colors.danger_hover,
        )
    } else if is_on {
        (
            colors.surface_pressed,
            colors.line_strong,
            colors.ink,
            colors.surface_pressed,
        )
    } else {
        (
            colors.bg,
            colors.line_strong,
            colors.ink,
            colors.surface_hover,
        )
    };
    let active = if is_armed {
        colors.danger_hover
    } else {
        colors.surface_pressed
    };
    let ink = colors.ink;
    let on_click: Option<Box<dyn Fn(&mut Window, &mut App)>> = match cell.action {
        Action::Press(handler) => handler.map(|handler| {
            Box::new(move |window: &mut Window, cx: &mut App| handler(window, cx)) as _
        }),
        Action::Switch {
            is_on, on_change, ..
        } => on_change.map(|handler| {
            Box::new(move |window: &mut Window, cx: &mut App| handler(!is_on, window, cx)) as _
        }),
    };

    div()
        .id(cell.id)
        .role(Role::Button)
        .aria_label(cell.label)
        .when(is_switch, |button| {
            button.aria_toggled(if is_on {
                accesskit::Toggled::True
            } else {
                accesskit::Toggled::False
            })
        })
        .track_focus(&focus.tab_stop(!is_disabled))
        .relative()
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .size(side)
        .when(!is_first, |button| button.ml(px(-1.0)))
        .border_1()
        .border_color(border)
        .bg(rest)
        .text_color(text)
        .when(!is_disabled, |button| {
            button
                .cursor_pointer()
                .hover(move |style| {
                    style
                        .bg(hover)
                        .border_color(if is_armed { hover } else { border })
                })
                .active(move |style| style.bg(active))
                .when_some(on_click, |button, handler| {
                    button.on_click(move |_, window, cx| handler(window, cx))
                })
        })
        .when(is_disabled, |button| {
            button
                .opacity(0.45)
                .cursor(CursorStyle::OperationNotAllowed)
        })
        .child(Icon::new(cell.glyph))
        .when(is_on && !is_record, |button| {
            button.child(raised(
                div()
                    .absolute()
                    .inset(px(-1.0))
                    .border_1()
                    .border_color(ink),
            ))
        })
        .when(shows_focus, |button| {
            button.child(raised_ring(focus_ring(px(1.0), cx)))
        })
        .a11y_disabled(is_disabled)
}

impl RenderOnce for Transport {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let (side, padding, text_size) = measures(self.size, cx);
        let has = |control| self.controls.contains(&control);
        let (is_playing, is_recording) = (self.playing, self.recording);
        let record_change = self.on_recording_change.clone();
        let (on_playing, on_recording, on_stop) = (
            self.on_playing_change,
            self.on_recording_change,
            self.on_stop,
        );
        let id = self.id.clone();
        let named = |suffix: &'static str| -> ElementId { (id.clone(), suffix).into() };

        let toggle_play = {
            let on_playing = on_playing.clone();

            Rc::new(move |window: &mut Window, cx: &mut App| {
                if let Some(handler) = &on_playing {
                    handler(!is_playing, window, cx);
                }
            }) as Handler
        };
        let stop = Rc::new(move |window: &mut Window, cx: &mut App| {
            if is_recording && let Some(handler) = &on_recording {
                handler(false, window, cx);
            }

            if is_playing && let Some(handler) = &on_playing {
                handler(false, window, cx);
            }

            if let Some(handler) = &on_stop {
                handler(window, cx);
            }
        }) as Handler;

        let mut cells = Vec::new();
        let (play_text, play_glyph) = if is_playing {
            (Text::TransportPause, IconName::Pause)
        } else {
            (Text::TransportPlay, IconName::PlayArrow)
        };

        if has(TransportControl::Back) {
            cells.push(Cell {
                id: named("back"),
                glyph: IconName::SkipPrevious,
                label: cx.text(Text::TransportBack),
                action: Action::Press(self.on_back),
            });
        }

        cells.push(Cell {
            id: named("play"),
            glyph: play_glyph,
            label: cx.text(play_text),
            action: Action::Press(Some(toggle_play)),
        });
        cells.push(Cell {
            id: named("stop"),
            glyph: IconName::Stop,
            label: cx.text(Text::TransportStop),
            action: Action::Press(Some(stop)),
        });

        if has(TransportControl::Record) {
            cells.push(Cell {
                id: named("record"),
                glyph: IconName::FiberManualRecord,
                label: cx.text(Text::TransportRecord),
                action: Action::Switch {
                    is_on: is_recording,
                    is_record: true,
                    on_change: record_change,
                },
            });
        }

        if has(TransportControl::Forward) {
            cells.push(Cell {
                id: named("forward"),
                glyph: IconName::SkipNext,
                label: cx.text(Text::TransportForward),
                action: Action::Press(self.on_forward),
            });
        }

        if has(TransportControl::Loop) {
            cells.push(Cell {
                id: named("loop"),
                glyph: IconName::Repeat,
                label: cx.text(Text::TransportLoop),
                action: Action::Switch {
                    is_on: self.looping,
                    is_record: false,
                    on_change: self.on_loop_change,
                },
            });
        }

        let buttons: Vec<_> = cells
            .into_iter()
            .enumerate()
            .map(|(index, cell)| button(cell, index == 0, side, self.disabled, window, cx))
            .collect();
        let readout = self.time.map(|time| {
            div()
                .id(named("time"))
                .role(Role::Timer)
                .aria_label(cx.text(Text::TransportPosition))
                .flex()
                .flex_none()
                .items_center()
                .h(side)
                .px(padding)
                .ml(px(-1.0))
                .border_1()
                .border_color(colors.line_strong)
                .bg(colors.bg)
                .text_color(colors.ink)
                .font_family(tokens::FONT_MONO)
                .text_size(text_size)
                .line_height(text_size)
                .whitespace_nowrap()
                .when(self.disabled, |readout| readout.opacity(0.45))
                .child(time_text(time, true, self.duration))
        });

        div()
            .id(self.id)
            .role(Role::Group)
            .aria_label(self.label.unwrap_or_else(|| cx.text(Text::TransportLabel)))
            .flex()
            .flex_none()
            .children(buttons)
            .children(readout)
    }
}
