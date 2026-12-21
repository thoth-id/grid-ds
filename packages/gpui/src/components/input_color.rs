use super::icon::Icon;
use super::input::{
    InputEvent, InputState, Options, Variation, input_affixes, input_options, text_field,
};
use super::open::{OpenProps, open_api};
use super::picker::{Face, OPEN_KEYS, Panel, Picker, anchorage, panel_box};
use crate::core::color::{self, Hsv};
use crate::density::Density;
use crate::icon_name::IconName;
use crate::shared::{focus_frame, focus_ring, raised_ring};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens::{self, SPACE_2, SPACE_3};
use gpui::{
    AnyElement, App, AppContext, Bounds, Context, CursorStyle, DispatchPhase, ElementId, Entity,
    FocusHandle, Focusable, Hsla, InteractiveElement, IntoElement, MouseButton, MouseMoveEvent,
    MouseUpEvent, ParentElement, Pixels, Point, RenderOnce, Role, SharedString,
    StatefulInteractiveElement, Styled, Subscription, Window, accesskit::Toggled, canvas, div,
    linear_color_stop, linear_gradient, prelude::*, px, relative, rgb, white,
};
use std::cell::Cell;
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;

/// Returns the sizes of the panel for a density: its width, the colour area height, the hue bar
/// height and the swatch in the field.
fn sizes(density: Density) -> (Pixels, Pixels, Pixels, Pixels) {
    match density {
        Density::Comfortable => (px(320.0), px(200.0), px(20.0), px(24.0)),
        Density::Default | Density::Compact => (px(232.0), px(160.0), px(12.0), px(16.0)),
    }
}

fn paint(hex: &str) -> Hsla {
    let [red, green, blue] = color::rgb(hex).unwrap_or([0, 0, 0]);

    rgb((u32::from(red) << 16) | (u32::from(green) << 8) | u32::from(blue)).into()
}

#[derive(Clone, Copy, Eq, PartialEq)]
enum Drag {
    Area,
    Hue,
}

/// The colour being picked, which keeps hue and saturation that a hex string cannot hold.
struct Model {
    drag: Option<Drag>,
    hsv: Hsv,
    input: Entity<InputState>,
    on_change: Option<ChangeHandler>,
    seen: Option<SharedString>,
    _subscription: Subscription,
}

impl Model {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let input = cx.new(|cx| InputState::new(window, cx));
        let subscription = cx.subscribe_in(
            &input,
            window,
            |model: &mut Self, _, event, window, cx| match event {
                InputEvent::Change => model.typed(window, cx),
                InputEvent::Blur => model.write_hex(window, cx),
                _ => {}
            },
        );

        Self {
            drag: None,
            hsv: Hsv {
                h: 0.0,
                s: 0.0,
                v: 0.07,
            },
            input,
            on_change: None,
            seen: None,
            _subscription: subscription,
        }
    }

    fn hex(&self) -> String {
        color::hex(self.hsv)
    }

    fn write_hex(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let hex = self.hex();

        self.input
            .update(cx, |input, cx| input.set_value(hex, window, cx));
    }

    fn report(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let hex: SharedString = self.hex().into();

        self.seen = Some(hex.clone());

        if let Some(on_change) = self.on_change.clone() {
            on_change(&hex, window, cx);
        }
    }

    fn set(&mut self, hsv: Hsv, window: &mut Window, cx: &mut Context<Self>) {
        self.hsv = hsv;
        self.write_hex(window, cx);
        self.report(window, cx);
        cx.notify();
    }

    fn typed(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let text = self.input.read(cx).value();

        if let Some(hsv) = color::normalize(&text).and_then(|hex| color::hsv(&hex)) {
            self.hsv = hsv;
            self.report(window, cx);
            cx.notify();
        }
    }

    fn drag_to(
        &mut self,
        bounds: Bounds<Pixels>,
        position: Point<Pixels>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let across = ((position.x - bounds.left()) / bounds.size.width).clamp(0.0, 1.0);
        let down = ((position.y - bounds.top()) / bounds.size.height).clamp(0.0, 1.0);

        match self.drag {
            Some(Drag::Area) => self.set(
                Hsv {
                    s: across,
                    v: 1.0 - down,
                    ..self.hsv
                },
                window,
                cx,
            ),
            Some(Drag::Hue) => self.set(
                Hsv {
                    h: across * 360.0,
                    ..self.hsv
                },
                window,
                cx,
            ),
            None => {}
        }
    }

    fn nudge(
        &mut self,
        key: &str,
        shift: bool,
        drag: Drag,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> bool {
        let Hsv { h, s, v } = self.hsv;
        let next = match drag {
            Drag::Area => {
                let amount = if shift { 0.1 } else { 0.01 };

                match key {
                    "left" => Hsv {
                        s: (s - amount).clamp(0.0, 1.0),
                        h,
                        v,
                    },
                    "right" => Hsv {
                        s: (s + amount).clamp(0.0, 1.0),
                        h,
                        v,
                    },
                    "up" => Hsv {
                        v: (v + amount).clamp(0.0, 1.0),
                        h,
                        s,
                    },
                    "down" => Hsv {
                        v: (v - amount).clamp(0.0, 1.0),
                        h,
                        s,
                    },
                    _ => return false,
                }
            }
            Drag::Hue => {
                let amount = if shift { 10.0 } else { 1.0 };

                match key {
                    "left" | "down" => Hsv {
                        h: (h - amount + 360.0) % 360.0,
                        s,
                        v,
                    },
                    "right" | "up" => Hsv {
                        h: (h + amount) % 360.0,
                        s,
                        v,
                    },
                    _ => return false,
                }
            }
        };

        self.set(next, window, cx);

        true
    }
}

/// A colour field. The field shows a swatch and the hex; it opens a saturation and brightness
/// area, a hue bar, preset swatches and a hex input that accepts values with or without `#`.
/// Down opens; the arrows move the thumb of the area or the hue bar, a bigger step with Shift.
/// The value is `#rrggbb` in lower case and defaults to `#111111`.
#[derive(IntoElement)]
pub struct InputColor {
    id: ElementId,
    on_value_change: Option<ChangeHandler>,
    open: OpenProps,
    pub(crate) options: Options,
    presets: Vec<SharedString>,
    value: SharedString,
}

impl InputColor {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            on_value_change: None,
            open: OpenProps::default(),
            options: Options::default(),
            presets: color::PRESETS
                .iter()
                .map(|hex| SharedString::from(*hex))
                .collect(),
            value: color::DEFAULT.into(),
        }
    }

    /// Runs with the lower case hex while dragging, typing or picking a swatch.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&SharedString, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// Sets the swatches under the hue bar, as `#rrggbb`. Eight fit one row.
    pub fn presets(mut self, presets: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.presets = presets.into_iter().map(Into::into).collect();
        self
    }

    /// Sets the colour as `#rrggbb`. One that is not valid shows as the default.
    pub fn value(mut self, value: impl Into<SharedString>) -> Self {
        self.value = value.into();
        self
    }

    input_options!();
    input_affixes!();
    open_api!(open);
}

/// A thumb filled with `fill`, outlined in white with a thin dark ring so that it shows on any
/// colour, centred on a point given as fractions of its parent.
fn thumb(width: Pixels, height: Pixels, left: f32, top: f32, fill: Hsla) -> gpui::Div {
    let (outer_width, outer_height) = (width + px(2.0), height + px(2.0));

    div()
        .absolute()
        .w(outer_width)
        .h(outer_height)
        .left(relative(left))
        .top(relative(top))
        .ml(-outer_width / 2.0)
        .mt(-outer_height / 2.0)
        .border_1()
        .border_color(gpui::hsla(0.0, 0.0, 0.0, 0.6))
        .child(div().size_full().border_2().border_color(white()).bg(fill))
}

/// Measures the element around it and, while a drag of its `kind` is going, follows the pointer
/// anywhere in the window until it is released.
fn follow(bounds: &Rc<Cell<Bounds<Pixels>>>, model: &Entity<Model>, kind: Drag) -> AnyElement {
    let (cell, model) = (bounds.clone(), model.clone());

    canvas(
        |_, _, _| (),
        move |area, _, window, cx| {
            cell.set(area);

            if model.read(cx).drag != Some(kind) {
                return;
            }

            let (moving, up) = (model.clone(), model.clone());

            window.on_mouse_event(move |event: &MouseMoveEvent, phase, window, cx| {
                if phase == DispatchPhase::Capture {
                    moving.update(cx, |model, cx| {
                        model.drag_to(area, event.position, window, cx)
                    });
                }
            });
            window.on_mouse_event(move |event: &MouseUpEvent, phase, _, cx| {
                if phase == DispatchPhase::Capture && event.button == MouseButton::Left {
                    up.update(cx, |model, _| model.drag = None);
                }
            });
        },
    )
    .absolute()
    .size_full()
    .into_any_element()
}

struct Surface<'a> {
    focus: &'a FocusHandle,
    id: ElementId,
    kind: Drag,
    model: &'a Entity<Model>,
    show_focus: bool,
}

/// Returns a box the pointer drags in and the arrows nudge: the colour area or the hue bar.
fn surface(surface: Surface, cx: &App) -> gpui::Stateful<gpui::Div> {
    let Surface {
        focus,
        id,
        kind,
        model,
        show_focus,
    } = surface;
    let bounds = Rc::new(Cell::new(Bounds::default()));
    let (press, keys) = (model.clone(), model.clone());
    let (press_bounds, press_focus) = (bounds.clone(), focus.clone());

    div()
        .id(id)
        .role(Role::Slider)
        .relative()
        .w_full()
        .cursor(CursorStyle::PointingHand)
        .track_focus(&focus.clone().tab_stop(true))
        .on_mouse_down(MouseButton::Left, move |event, window, cx| {
            press_focus.focus(window, cx);
            press.update(cx, |model, cx| {
                model.drag = Some(kind);
                model.drag_to(press_bounds.get(), event.position, window, cx);
            });
        })
        .on_key_down(move |event, window, cx| {
            let used = keys.update(cx, |model, cx| {
                model.nudge(
                    event.keystroke.key.as_str(),
                    event.keystroke.modifiers.shift,
                    kind,
                    window,
                    cx,
                )
            });

            if used {
                cx.stop_propagation();
            }
        })
        .child(follow(&bounds, model, kind))
        .when(show_focus, |surface| surface.child(focus_ring(px(0.0), cx)))
}

impl RenderOnce for InputColor {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let anchorage = anchorage(&self.id, window, cx);
        let theme = cx.theme();
        let colors = theme.colors.clone();
        let (width, area_height, hue_height, swatch) = sizes(theme.density);
        let hex = color::normalize(&self.value).unwrap_or_else(|| color::DEFAULT.to_string());
        let face = Face::Custom(
            div()
                .flex()
                .items_center()
                .gap(SPACE_2)
                .min_w_0()
                .child(
                    div()
                        .flex_none()
                        .size(swatch)
                        .border_1()
                        .border_color(colors.line_strong)
                        .bg(paint(&hex)),
                )
                .child(
                    div()
                        .font_family(tokens::FONT_MONO)
                        .text_color(if self.options.disabled {
                            colors.ink_subtle
                        } else {
                            colors.ink
                        })
                        .child(SharedString::from(hex.clone())),
                )
                .into_any_element(),
        );
        let frozen = self.options.disabled || self.options.locked;
        let panel = (layer.is_open(cx) && !frozen).then(|| {
            let panel_focus = window
                .use_keyed_state((self.id.clone(), "panel-focus"), cx, |_, cx| {
                    cx.focus_handle()
                })
                .read(cx)
                .clone();
            let [area_focus, hue_focus] = ["area", "hue"].map(|name| {
                window
                    .use_keyed_state((self.id.clone(), name), cx, |_, cx| cx.focus_handle())
                    .read(cx)
                    .clone()
            });
            let model = window.use_keyed_state((self.id.clone(), "model"), cx, Model::new);
            let show_focus = crate::shared::keyboard_focus(window, cx);

            model.update(cx, |model, cx| {
                model.on_change = self.on_value_change.clone();

                if model.seen.as_ref() != Some(&self.value) {
                    model.seen = Some(self.value.clone());

                    if let Some(hsv) = color::hsv(&hex) {
                        model.hsv = hsv;
                    }

                    model
                        .input
                        .update(cx, |input, cx| input.set_value(hex.clone(), window, cx));
                }
            });

            let hsv = model.read(cx).hsv;
            let input = model.read(cx).input.clone();
            let hue_color = paint(&color::hex(Hsv {
                h: hsv.h,
                s: 1.0,
                v: 1.0,
            }));
            let area = surface(
                Surface {
                    focus: &area_focus,
                    id: (self.id.clone(), "area").into(),
                    kind: Drag::Area,
                    model: &model,
                    show_focus: show_focus && area_focus.is_focused(window),
                },
                cx,
            )
            .aria_label(cx.text(Text::ColorPickerArea))
            .aria_value(cx.text_with(
                Text::ColorPickerAreaValue,
                &[
                    ("s", &(hsv.s * 100.0).round()),
                    ("v", &(hsv.v * 100.0).round()),
                ],
            ))
            .h(area_height)
            .bg(linear_gradient(
                90.0,
                linear_color_stop(white(), 0.0),
                linear_color_stop(hue_color, 1.0),
            ))
            .child(div().absolute().size_full().bg(linear_gradient(
                180.0,
                linear_color_stop(gpui::hsla(0.0, 0.0, 0.0, 0.0), 0.0),
                linear_color_stop(gpui::black(), 1.0),
            )))
            .child(thumb(px(12.0), px(12.0), hsv.s, 1.0 - hsv.v, paint(&hex)));
            let stops = [
                "ff0000", "ffff00", "00ff00", "00ffff", "0000ff", "ff00ff", "ff0000",
            ]
            .map(|hex| paint(&format!("#{hex}")));
            let bar = surface(
                Surface {
                    focus: &hue_focus,
                    id: (self.id.clone(), "hue").into(),
                    kind: Drag::Hue,
                    model: &model,
                    show_focus: show_focus && hue_focus.is_focused(window),
                },
                cx,
            )
            .aria_label(cx.text(Text::ColorPickerHue))
            .aria_value(SharedString::from(format!("{}", hsv.h.round())))
            .h(hue_height)
            .child(
                div().absolute().size_full().flex().children(
                    stops
                        .windows(2)
                        .map(|pair| {
                            div().flex_1().h_full().bg(linear_gradient(
                                90.0,
                                linear_color_stop(pair[0], 0.0),
                                linear_color_stop(pair[1], 1.0),
                            ))
                        })
                        .collect::<Vec<_>>(),
                ),
            )
            .child(thumb(
                px(8.0),
                hue_height + px(6.0),
                hsv.h / 360.0,
                0.5,
                hue_color,
            ));
            let cell = (width - SPACE_3 * 2.0 - px(2.0) - px(7.0)) / 8.0;
            let swatches = self
                .presets
                .iter()
                .enumerate()
                .map(|(index, preset)| {
                    let handle = window
                        .use_keyed_state(
                            (self.id.clone(), format!("preset-{index}")),
                            cx,
                            |_, cx| cx.focus_handle(),
                        )
                        .read(cx)
                        .clone();
                    let pressed = color::normalize(preset).as_deref() == Some(hex.as_str());
                    let ring = show_focus && handle.is_focused(window);
                    let (click, press) = (model.clone(), model.clone());
                    let target = color::hsv(preset);

                    div()
                        .id((self.id.clone(), format!("preset-{index}")))
                        .role(Role::Button)
                        .aria_label(preset.clone())
                        .aria_toggled(if pressed {
                            Toggled::True
                        } else {
                            Toggled::False
                        })
                        .relative()
                        .flex_1()
                        .h(cell)
                        .cursor_pointer()
                        .bg(paint(preset))
                        .track_focus(&handle.tab_stop(true))
                        .on_click(move |_, window, cx| {
                            if let Some(hsv) = target {
                                click.update(cx, |model, cx| model.set(hsv, window, cx));
                            }
                        })
                        .on_key_down(move |event, window, cx| {
                            if matches!(event.keystroke.key.as_str(), "enter" | "space")
                                && let Some(hsv) = target
                            {
                                press.update(cx, |model, cx| model.set(hsv, window, cx));
                                cx.stop_propagation();
                            }
                        })
                        .child(
                            div()
                                .absolute()
                                .size_full()
                                .border_1()
                                .border_color(cx.theme().colors.line_strong),
                        )
                        .when(pressed, |swatch| {
                            let colors = &cx.theme().colors;

                            swatch.child(
                                div()
                                    .absolute()
                                    .top_1_2()
                                    .left_1_2()
                                    .mt(px(-8.0))
                                    .ml(px(-8.0))
                                    .flex()
                                    .items_center()
                                    .justify_center()
                                    .size(px(16.0))
                                    .bg(colors.primary)
                                    .text_color(colors.on_primary)
                                    .child(Icon::new(IconName::Check).size(px(14.0))),
                            )
                        })
                        .when(ring, |swatch| {
                            swatch.child(raised_ring(focus_frame(px(0.0), cx)))
                        })
                        .into_any_element()
                })
                .collect::<Vec<_>>();
            let mut rows = Vec::new();
            let mut swatches = swatches.into_iter();

            loop {
                let mut cells: Vec<AnyElement> = swatches.by_ref().take(8).collect();

                if cells.is_empty() {
                    break;
                }

                cells.resize_with(8, || {
                    div()
                        .flex_1()
                        .h(cell)
                        .bg(cx.theme().colors.surface)
                        .into_any_element()
                });
                rows.push(div().flex().gap(px(1.0)).children(cells));
            }

            let mut hex_options = Options::default();

            hex_options.aria_label = Some(cx.text(Text::ColorPickerHex));

            let hex_field = text_field(
                (self.id.clone(), "hex").into(),
                &input,
                hex_options,
                Variation::default(),
                window,
                cx,
            );
            let keys_layer = layer.clone();
            let hex_focus = input.read(cx).focus_handle(cx);
            let first_stop = area_focus.clone();
            let element = panel_box(&anchorage, &layer, cx)
                .min_w(px(0.0))
                .id((self.id.clone(), "panel"))
                .role(Role::Dialog)
                .aria_label(cx.text(Text::ColorPickerLabel))
                .track_focus(&panel_focus)
                .flex()
                .flex_col()
                .gap(SPACE_3)
                .w(width)
                .p(SPACE_3)
                .on_key_down(move |event, window, cx| {
                    let leaves = match event.keystroke.key.as_str() {
                        "tab" if event.keystroke.modifiers.shift => first_stop.is_focused(window),
                        "tab" => hex_focus.contains_focused(window, cx),
                        _ => false,
                    };

                    if leaves {
                        keys_layer.set(false, window, cx);
                        cx.stop_propagation();
                    }
                })
                .child(area)
                .child(bar)
                .child(
                    div()
                        .flex()
                        .flex_col()
                        .gap(px(1.0))
                        .border_1()
                        .border_color(cx.theme().colors.line)
                        .bg(cx.theme().colors.line)
                        .children(rows),
                )
                .child(hex_field)
                .into_any_element();

            Panel {
                element,
                focus: Some(panel_focus),
                start: Some(area_focus),
            }
        });

        Picker {
            anchorage,
            aria_label: self
                .options
                .label
                .clone()
                .or(self.options.aria_label.clone())
                .unwrap_or_else(|| cx.text(Text::ColorPickerLabel)),
            clear: None,
            face,
            focus,
            icon: IconName::ArrowDropDown,
            id: self.id,
            layer,
            open_keys: OPEN_KEYS,
            options: self.options,
            panel,
        }
        .render(window, cx)
    }
}
