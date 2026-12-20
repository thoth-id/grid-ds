use super::fader::{Fader, FaderUnit};
use super::icon::Icon;
use super::knob::{Knob, KnobLayout, KnobSize};
use super::meter::{Meter, MeterValue};
use super::orientation::Orientation;
use super::pointer::bounds_slot;
use crate::core::audio::{db_text, send_meter};
use crate::icon_name::IconName;
use crate::shared::{focus_ring, raised, raised_ring};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, Bounds, Canvas, CursorStyle, ElementId, FontWeight, IntoElement, Pixels,
    RenderOnce, Role, SharedString, Window, accesskit, canvas, div, prelude::*, px,
};
use std::cell::Cell;
use std::collections::HashMap;
use std::rc::Rc;

/// Refreshes the page when the width of its box changes, so a fader can fill it.
pub(super) fn width_probe(slot: Rc<Cell<Bounds<Pixels>>>) -> Canvas<()> {
    canvas(
        move |bounds, window, _| {
            if (bounds.size.width - slot.get().size.width).abs() > px(0.5) {
                window.refresh();
            }

            slot.set(bounds);
        },
        |_, _, _, _| {},
    )
    .absolute()
    .top_0()
    .left_0()
    .size_full()
}

type CellHandler = Rc<dyn Fn(&str, &str, SendCell, &mut Window, &mut App)>;
type HiddenHandler = Rc<dyn Fn(&str, bool, &mut Window, &mut App)>;
type MasterHandler = Rc<dyn Fn(&str, f32, &mut Window, &mut App)>;
type RowActions = Box<dyn Fn(&str, &mut Window, &mut App) -> AnyElement>;

/// What a compact horizontal fader takes besides its track: 7px each side, an 8px gap and the
/// 60px readout.
const FADER_CHROME: f32 = 82.0;
const HIDDEN_WIDTH: f32 = 80.0;
const KNOB_WIDTH: f32 = 168.0;
const FADER_WIDTH: f32 = 216.0;
const ROW_HEAD_MIN: f32 = 208.0;
const ROW_HEAD_MAX: f32 = 240.0;

/// A source channel: one row of the matrix.
#[derive(Clone)]
pub struct SendRow {
    id: SharedString,
    description: Option<SharedString>,
    icon: Option<IconName>,
    label: SharedString,
    level: Option<MeterValue>,
    muted: bool,
}

impl SendRow {
    pub fn new(id: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            description: None,
            icon: None,
            label: label.into(),
            level: None,
            muted: false,
        }
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Sets the level of the source in dB. It draws a thin meter under the label and, with faders,
    /// a post-send meter in each cell.
    pub fn level(mut self, level: impl Into<MeterValue>) -> Self {
        self.level = Some(level.into());
        self
    }

    /// Dims the cells of the row and turns their controls off.
    pub fn muted(mut self, muted: bool) -> Self {
        self.muted = muted;
        self
    }
}

/// A mix: one column of the matrix.
#[derive(Clone)]
pub struct SendColumn {
    id: SharedString,
    description: Option<SharedString>,
    hidden: bool,
    icon: Option<IconName>,
    label: SharedString,
}

impl SendColumn {
    pub fn new(id: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            description: None,
            hidden: false,
            icon: None,
            label: label.into(),
        }
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    /// Collapses the column to a narrow strip. The app owns it: update it in
    /// [`SendMatrix::on_hidden_change`].
    pub fn hidden(mut self, hidden: bool) -> Self {
        self.hidden = hidden;
        self
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }
}

/// One send: its level, in the unit of the matrix, and whether it is on.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct SendCell {
    pub level: f32,
    pub on: bool,
}

/// The sends by row and column. A cell that is not set is off at level 0.
#[derive(Clone, Debug, Default)]
pub struct SendValues(HashMap<(SharedString, SharedString), SendCell>);

impl SendValues {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn get(&self, row: &str, column: &str) -> SendCell {
        self.0
            .get(&(row.to_string().into(), column.to_string().into()))
            .copied()
            .unwrap_or_default()
    }

    pub fn set(
        &mut self,
        row: impl Into<SharedString>,
        column: impl Into<SharedString>,
        cell: SendCell,
    ) {
        self.0.insert((row.into(), column.into()), cell);
    }
}

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum SendControl {
    /// A horizontal fader with its meter.
    #[default]
    Fader,
    /// An inline knob, more compact.
    Knob,
}

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum SendUnit {
    /// 0 to 100.
    #[default]
    Percent,
    /// -60 to 6 dB.
    Db,
}

/// A routing grid where each row is a source channel, each column a mix, and each cell one send
/// with a level and an on/off switch.
///
/// Keep the switch even at level 0, so a send can be muted without losing its level. Tab moves
/// through the controls row by row, and every control follows the keyboard rules of the
/// [`Fader`] or the [`Knob`]. Use it for up to about eight columns.
#[derive(IntoElement)]
pub struct SendMatrix {
    id: ElementId,
    columns: Vec<SendColumn>,
    control: SendControl,
    label: SharedString,
    master: Option<HashMap<SharedString, f32>>,
    master_label: Option<SharedString>,
    on_cell_change: Option<CellHandler>,
    on_hidden_change: Option<HiddenHandler>,
    on_master_change: Option<MasterHandler>,
    row_actions: Option<RowActions>,
    rows: Vec<SendRow>,
    unit: SendUnit,
    value: SendValues,
}

impl SendMatrix {
    /// `label` names the table for screen readers.
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            columns: Vec::new(),
            control: SendControl::Fader,
            label: label.into(),
            master: None,
            master_label: None,
            on_cell_change: None,
            on_hidden_change: None,
            on_master_change: None,
            row_actions: None,
            rows: Vec::new(),
            unit: SendUnit::Percent,
            value: SendValues::new(),
        }
    }

    pub fn columns(mut self, columns: impl IntoIterator<Item = SendColumn>) -> Self {
        self.columns = columns.into_iter().collect();
        self
    }

    pub fn control(mut self, control: SendControl) -> Self {
        self.control = control;
        self
    }

    /// One level per column, drawn as a last row. Without it the row is left out.
    pub fn master<'a>(mut self, master: impl IntoIterator<Item = (&'a str, f32)>) -> Self {
        self.master = Some(
            master
                .into_iter()
                .map(|(column, level)| (column.to_string().into(), level))
                .collect(),
        );
        self
    }

    /// Default "Master".
    pub fn master_label(mut self, label: impl Into<SharedString>) -> Self {
        self.master_label = Some(label.into());
        self
    }

    /// Gets the row, the column and the new cell.
    pub fn on_cell_change(
        mut self,
        handler: impl Fn(&str, &str, SendCell, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_cell_change = Some(Rc::new(handler));
        self
    }

    /// Gets the column and whether it should now be hidden.
    pub fn on_hidden_change(
        mut self,
        handler: impl Fn(&str, bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_hidden_change = Some(Rc::new(handler));
        self
    }

    /// Gets the column and its new master level.
    pub fn on_master_change(
        mut self,
        handler: impl Fn(&str, f32, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_master_change = Some(Rc::new(handler));
        self
    }

    /// Content at the end of each row header, such as a mute toggle. Gets the id of the row.
    pub fn row_actions(
        mut self,
        actions: impl Fn(&str, &mut Window, &mut App) -> AnyElement + 'static,
    ) -> Self {
        self.row_actions = Some(Box::new(actions));
        self
    }

    pub fn rows(mut self, rows: impl IntoIterator<Item = SendRow>) -> Self {
        self.rows = rows.into_iter().collect();
        self
    }

    pub fn unit(mut self, unit: SendUnit) -> Self {
        self.unit = unit;
        self
    }

    pub fn value(mut self, value: SendValues) -> Self {
        self.value = value;
        self
    }
}

/// Returns a square 28px button with an icon: the eye of a column header, or the switch of a send.
fn icon_button(
    id: ElementId,
    icon: IconName,
    label: SharedString,
    pressed: Option<bool>,
    on_press: Rc<dyn Fn(&mut Window, &mut App)>,
    window: &mut Window,
    cx: &mut App,
) -> impl IntoElement + use<> {
    let focus = window
        .use_keyed_state(id.clone(), cx, |_, cx| cx.focus_handle())
        .read(cx)
        .clone();
    let colors = cx.theme().colors.clone();
    let shows_focus = focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
    let is_on = pressed == Some(true);
    let is_switch = pressed.is_some();
    let (hover, active) = (colors.surface_hover, colors.surface_pressed);

    div()
        .id(id)
        .role(Role::Button)
        .aria_label(label)
        .when(is_switch, |button| {
            button.aria_toggled(if is_on {
                accesskit::Toggled::True
            } else {
                accesskit::Toggled::False
            })
        })
        .track_focus(&focus.tab_stop(true))
        .relative()
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .size(tokens::CONTROL_SM)
        .border_1()
        .border_color(if is_switch {
            colors.line_strong
        } else {
            gpui::transparent_black()
        })
        .bg(if is_on {
            active
        } else if is_switch {
            colors.bg
        } else {
            gpui::transparent_black()
        })
        .text_color(colors.ink)
        .cursor(CursorStyle::PointingHand)
        .hover(move |style| style.bg(hover))
        .active(move |style| style.bg(active))
        .on_click(move |_, window, cx| on_press(window, cx))
        .child(Icon::new(icon))
        .when(is_on, |button| {
            button.child(raised(
                div()
                    .absolute()
                    .inset(px(-1.0))
                    .border_1()
                    .border_color(colors.ink),
            ))
        })
        .when(shows_focus, |button| {
            button.child(raised_ring(focus_ring(px(1.0), cx)))
        })
}

impl RenderOnce for SendMatrix {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let is_percent = self.unit == SendUnit::Percent;
        let is_knob = self.control == SendControl::Knob;
        let (low, high, step) = if is_percent {
            (0.0, 100.0, 1.0)
        } else {
            (-60.0, 6.0, 0.5)
        };
        let column_width = if is_knob { KNOB_WIDTH } else { FADER_WIDTH };
        let min_width = ROW_HEAD_MIN
            + self
                .columns
                .iter()
                .map(|column| {
                    if column.hidden {
                        HIDDEN_WIDTH
                    } else {
                        column_width
                    }
                })
                .sum::<f32>();
        let master_label = self
            .master_label
            .clone()
            .unwrap_or_else(|| cx.text(Text::SmxMaster));
        let format_level = move |level: f32| -> SharedString {
            if is_percent {
                format!("{level}%").into()
            } else {
                db_text(level, low).into()
            }
        };
        let id = self.id.to_string();
        // The unit separator keeps ids that hold dashes from joining into the same name.
        let named = |parts: &[&str]| -> ElementId {
            ElementId::Name(format!("{id}\u{1f}{}", parts.join("\u{1f}")).into())
        };
        let on_cell = self.on_cell_change;
        let on_hidden = self.on_hidden_change;
        let on_master = self.on_master_change;

        let cell_box = |hidden: bool, is_tinted: bool| {
            let cell = div()
                .flex()
                .items_center()
                .gap(tokens::SPACE_2)
                .min_w_0()
                .px(tokens::SPACE_3)
                .py(tokens::SPACE_2)
                .border_r_1()
                .border_b_1()
                .border_color(colors.line)
                .bg(if hidden || is_tinted {
                    colors.surface
                } else {
                    colors.bg
                });
            if hidden {
                cell.w(px(HIDDEN_WIDTH)).flex_none()
            } else {
                cell.flex_1().flex_basis(px(0.0)).min_w(px(column_width))
            }
        };
        let head_box = |is_tinted: bool| {
            div()
                .flex()
                .items_center()
                .gap(tokens::SPACE_2)
                .px(tokens::SPACE_3)
                .py(tokens::SPACE_2)
                .border_r_1()
                .border_b_1()
                .border_color(colors.line)
                .bg(if is_tinted { colors.surface } else { colors.bg })
                .flex_1()
                .flex_basis(px(ROW_HEAD_MAX))
                .min_w(px(ROW_HEAD_MIN))
                .max_w(px(ROW_HEAD_MAX))
        };
        let label_text = |text: SharedString| {
            div()
                .overflow_hidden()
                .text_ellipsis()
                .whitespace_nowrap()
                .text_color(colors.ink)
                .font_family(tokens::FONT_SANS)
                .font_weight(FontWeight::MEDIUM)
                .text_size(px(13.0))
                .line_height(px(16.0))
                .child(text)
        };
        let description_text = |text: SharedString| {
            div()
                .overflow_hidden()
                .text_ellipsis()
                .whitespace_nowrap()
                .text_color(colors.ink_muted)
                .font_family(tokens::FONT_SANS)
                .text_size(px(12.0))
                .line_height(px(16.0))
                .child(text)
        };

        let mut header = div().flex().child(
            head_box(true)
                .text_color(colors.ink_muted)
                .font_family(tokens::FONT_SANS)
                .font_weight(FontWeight::MEDIUM)
                .text_size(px(12.0))
                .line_height(px(16.0))
                .child(cx.text(Text::SmxSource)),
        );

        for column in &self.columns {
            let action = cx.text_with(
                if column.hidden {
                    Text::SmxShow
                } else {
                    Text::SmxHide
                },
                &[("column", &column.label)],
            );
            let (column_id, hidden) = (column.id.clone(), column.hidden);
            let on_hidden = on_hidden.clone();
            let button = icon_button(
                named(&["eye", &column.id]),
                if hidden {
                    IconName::Visibility
                } else {
                    IconName::VisibilityOff
                },
                action,
                None,
                Rc::new(move |window, cx| {
                    if let Some(handler) = &on_hidden {
                        handler(&column_id, !hidden, window, cx);
                    }
                }),
                window,
                cx,
            );
            let head = cell_box(hidden, true);

            header = header.child(if hidden {
                head.justify_center()
                    .px_0()
                    .children(column.icon.map(|icon| {
                        div()
                            .flex_none()
                            .text_color(colors.ink_muted)
                            .child(Icon::new(icon))
                    }))
                    .child(button)
            } else {
                head.children(column.icon.map(|icon| {
                    div()
                        .flex_none()
                        .text_color(colors.ink_muted)
                        .child(Icon::new(icon))
                }))
                .child(
                    div()
                        .flex()
                        .flex_col()
                        .flex_1()
                        .gap(px(2.0))
                        .min_w_0()
                        .child(label_text(column.label.clone()))
                        .children(column.description.clone().map(description_text)),
                )
                .child(div().flex_none().ml_auto().child(button))
            });
        }

        let track_length = |span: &Rc<Cell<Bounds<Pixels>>>| -> f32 {
            let width = f32::from(span.get().size.width);

            if width > 0.0 {
                (width - FADER_CHROME).max(40.0)
            } else {
                70.0
            }
        };
        let control = |label: SharedString,
                       level: f32,
                       is_off: bool,
                       meter: Option<MeterValue>,
                       on_level: Rc<dyn Fn(f32, &mut Window, &mut App)>,
                       length: f32,
                       key: ElementId| {
            if is_knob {
                Knob::new(key)
                    .aria_label(label)
                    .disabled(is_off)
                    .format(format_level)
                    .layout(KnobLayout::Inline)
                    .max(high)
                    .min(low)
                    .size(KnobSize::Sm)
                    .step(step)
                    .value(level)
                    .on_value_change(move |value, window, cx| on_level(value, window, cx))
                    .into_any_element()
            } else {
                Fader::new(key)
                    .compact(true)
                    .disabled(is_off)
                    .label(label)
                    .length(length)
                    .orientation(Orientation::Horizontal)
                    .unit(if is_percent {
                        FaderUnit::Percent
                    } else {
                        FaderUnit::Db
                    })
                    .value(level)
                    .when_some(meter, |fader, meter| {
                        fader.meter(meter).meter_options(|meter: Meter| {
                            meter.peak(false).segments(24).thickness(6.0)
                        })
                    })
                    .on_value_change(move |value, window, cx| on_level(value, window, cx))
                    .into_any_element()
            }
        };

        let mut table = div()
            .id(self.id.clone())
            .role(Role::Table)
            .aria_label(self.label.clone())
            .flex()
            .flex_col()
            .min_w(px(min_width))
            .border_t_1()
            .border_l_1()
            .border_color(colors.line)
            .child(header);

        for row in &self.rows {
            let mut line = div().flex();
            let mut head = head_box(false).children(row.icon.map(|icon| {
                div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .size(px(32.0))
                    .bg(colors.surface_pressed)
                    .text_color(colors.ink)
                    .child(Icon::new(icon))
            }));
            let mut text = div()
                .flex()
                .flex_col()
                .flex_1()
                .gap(px(2.0))
                .min_w_0()
                .child(label_text(row.label.clone()))
                .children(row.description.clone().map(description_text));

            if let Some(level) = row.level {
                let span = bounds_slot(named(&["level-span", &row.id]), window, cx);
                let width = f32::from(span.get().size.width);

                text = text.child(
                    div().relative().mt(px(2.0)).child(width_probe(span)).child(
                        Meter::new(named(&["level", &row.id]))
                            .label(cx.text_with(Text::StripLevel, &[("name", &row.label)]))
                            .orientation(Orientation::Horizontal)
                            .peak(false)
                            .segments(24)
                            .thickness(4.0)
                            .length(if width > 0.0 { width } else { 140.0 })
                            .value(level),
                    ),
                );
            }

            head = head.child(text);

            if let Some(actions) = &self.row_actions {
                head = head.child(div().flex().flex_none().child(actions(&row.id, window, cx)));
            }

            line = line.child(head);

            for column in &self.columns {
                if column.hidden {
                    line = line.child(cell_box(true, true));
                    continue;
                }

                let cell = self.value.get(&row.id, &column.id);
                let label = cx.text_with(
                    Text::SmxSend,
                    &[("row", &row.label), ("column", &column.label)],
                );
                let is_off = !cell.on || row.muted;
                let meter = row.level.filter(|_| !is_knob).map(|level| {
                    if is_off {
                        return MeterValue::Mono(low);
                    }

                    match level {
                        MeterValue::Mono(level) => MeterValue::Mono(
                            send_meter([level, level], cell.level, is_percent, -60.0)[0],
                        ),
                        MeterValue::Stereo(left, right) => {
                            let [left, right] =
                                send_meter([left, right], cell.level, is_percent, -60.0);

                            MeterValue::Stereo(left, right)
                        }
                    }
                });
                let (row_id, column_id) = (row.id.clone(), column.id.clone());
                let (level_handler, switch_handler) = (on_cell.clone(), on_cell.clone());
                let (switch_row, switch_column) = (row_id.clone(), column_id.clone());
                let span = bounds_slot(named(&["span", &row.id, &column.id]), window, cx);
                let level_control = control(
                    label.clone(),
                    cell.level,
                    is_off,
                    meter,
                    Rc::new(move |level, window, cx| {
                        if let Some(handler) = &level_handler {
                            handler(&row_id, &column_id, SendCell { level, ..cell }, window, cx);
                        }
                    }),
                    track_length(&span),
                    named(&["send", &row.id, &column.id]),
                );
                let switch = icon_button(
                    named(&["on", &row.id, &column.id]),
                    if cell.on {
                        IconName::VolumeUp
                    } else {
                        IconName::VolumeOff
                    },
                    label,
                    Some(cell.on),
                    Rc::new(move |window, cx| {
                        if let Some(handler) = &switch_handler {
                            handler(
                                &switch_row,
                                &switch_column,
                                SendCell {
                                    on: !cell.on,
                                    ..cell
                                },
                                window,
                                cx,
                            );
                        }
                    }),
                    window,
                    cx,
                );

                line = line.child(
                    cell_box(false, false)
                        .gap(tokens::SPACE_3)
                        .child(
                            div()
                                .relative()
                                .flex()
                                .flex_1()
                                .items_center()
                                .min_w_0()
                                .child(width_probe(span))
                                .child(level_control),
                        )
                        .child(switch),
                );
            }

            table = table.child(line);
        }

        if let Some(master) = &self.master {
            let mut line = div()
                .flex()
                .child(head_box(true).child(label_text(master_label.clone())));

            for column in &self.columns {
                if column.hidden {
                    line = line.child(cell_box(true, true));
                    continue;
                }

                let level = master.get(&column.id).copied().unwrap_or(0.0);
                let label = cx.text_with(
                    Text::SmxMasterOf,
                    &[("column", &column.label), ("master", &master_label)],
                );
                let (handler, column_id) = (on_master.clone(), column.id.clone());
                let span = bounds_slot(named(&["master-span", &column.id]), window, cx);
                let master_control = control(
                    label,
                    level,
                    false,
                    None,
                    Rc::new(move |level, window, cx| {
                        if let Some(handler) = &handler {
                            handler(&column_id, level, window, cx);
                        }
                    }),
                    track_length(&span),
                    named(&["master", &column.id]),
                );

                line = line.child(
                    cell_box(false, true).gap(tokens::SPACE_3).child(
                        div()
                            .relative()
                            .flex()
                            .flex_1()
                            .items_center()
                            .min_w_0()
                            .child(width_probe(span))
                            .child(master_control),
                    ),
                );
            }

            table = table.child(line);
        }

        div()
            .id((self.id, "scroll"))
            .overflow_x_scroll()
            .max_w_full()
            .child(table)
    }
}
