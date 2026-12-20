use super::icon::Icon;
use super::pointer::bounds_slot;
use crate::icon_name::IconName;
use crate::roving::{Arrows, Roving};
use crate::shared::Fade;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, CursorStyle, ElementId, FocusHandle, FontWeight, IntoElement, MouseButton, RenderOnce,
    Role, SharedString, Window, accesskit, canvas, deferred, div, prelude::*, px, relative,
};
use std::rc::Rc;

type Handler = Rc<dyn Fn(&mut Window, &mut App)>;

/// A trigger tile for soundboards, scene launchers and shortcut grids: a button with a label,
/// an optional key cap and a duration.
///
/// A click, Enter or Space runs `on_trigger`. `on_select` selects the pad without triggering
/// it, on a right click, Shift with a click or Shift with Enter. Without it those gestures just
/// trigger. Put the pads in a [`PadGrid`] to get the shared borders and arrow key movement.
#[derive(IntoElement)]
pub struct Pad {
    id: ElementId,
    active: Option<bool>,
    disabled: bool,
    focus: Option<FocusHandle>,
    icon: Option<IconName>,
    label: SharedString,
    meta: Option<SharedString>,
    on_select: Option<Handler>,
    on_trigger: Option<Handler>,
    progress: f32,
    selected: bool,
    shortcut: Option<SharedString>,
    is_in_grid: bool,
}

impl Pad {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            active: None,
            disabled: false,
            focus: None,
            icon: None,
            label: label.into(),
            meta: None,
            on_select: None,
            on_trigger: None,
            progress: 0.0,
            selected: false,
            shortcut: None,
            is_in_grid: false,
        }
    }

    /// Marks a pad that is playing or running, and shows `progress` along its bottom edge.
    /// Leave it unset for a pad that only fires.
    pub fn active(mut self, active: bool) -> Self {
        self.active = Some(active);
        self
    }

    /// Dims the pad and takes it out of the arrow key order.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Sets a caption in mono, such as a duration like "0:04".
    pub fn meta(mut self, meta: impl Into<SharedString>) -> Self {
        self.meta = Some(meta.into());
        self
    }

    pub fn on_select(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_select = Some(Rc::new(handler));
        self
    }

    pub fn on_trigger(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_trigger = Some(Rc::new(handler));
        self
    }

    /// From 0 to 100.
    pub fn progress(mut self, progress: f32) -> Self {
        self.progress = progress.clamp(0.0, 100.0);
        self
    }

    pub fn selected(mut self, selected: bool) -> Self {
        self.selected = selected;
        self
    }

    /// Drawn as a key cap and announced as the keyboard shortcut. Grid does not bind the key.
    pub fn shortcut(mut self, shortcut: impl Into<SharedString>) -> Self {
        self.shortcut = Some(shortcut.into());
        self
    }

    fn in_grid(mut self, focus: FocusHandle) -> Self {
        self.focus = Some(focus);
        self.is_in_grid = true;

        self
    }
}

impl RenderOnce for Pad {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let focus = match self.focus {
            Some(focus) => focus,
            None => window
                .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
                .read(cx)
                .clone()
                .tab_stop(!self.disabled),
        };
        let fade = Fade::keyed(self.id.clone(), usize::from(self.selected), window, cx);
        let theme = cx.theme();
        let (colors, density) = (theme.colors.clone(), theme.density);
        let is_enabled = !self.disabled;
        let shows_focus =
            is_enabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let (hover, pressed) = (colors.surface_hover, colors.surface_pressed);
        let text_size = density.text_size();
        let on_select = self.on_select.clone();
        let click_trigger = self.on_trigger.clone();
        let (click_select, key_select, menu_select) =
            (on_select.clone(), on_select.clone(), on_select.clone());
        let label = self.label.clone();
        let help = on_select.as_ref().map(|_| cx.text(Text::PadHelp));
        let progress_label = cx.text_with(Text::PadProgress, &[("name", &label)]);
        let bar = self.active.unwrap_or(false);
        let (line, ink) = (colors.line, colors.ink);
        let progress = self.progress;

        let key_cap = self.shortcut.clone().map(|shortcut| {
            div()
                .flex_none()
                .min_w(px(f32::from(text_size) + 6.0))
                .px(px(5.0))
                .py(px(3.0))
                .border_1()
                .border_b_2()
                .border_color(colors.line_strong)
                .bg(colors.bg)
                .text_color(colors.ink)
                .font_family(tokens::FONT_MONO)
                .font_weight(FontWeight::MEDIUM)
                .text_size(px(f32::from(text_size) - 2.0).max(px(12.0)))
                .line_height(relative(1.0))
                .text_center()
                .child(shortcut)
        });

        let button = div()
            .id(self.id.clone())
            .role(Role::Button)
            .aria_label(label.clone())
            .when_some(self.active, |button, active| {
                button.aria_toggled(if active {
                    accesskit::Toggled::True
                } else {
                    accesskit::Toggled::False
                })
            })
            .when_some(self.shortcut.clone(), |button, shortcut| {
                button.aria_keyshortcuts(shortcut)
            })
            .when_some(help, |button, help| button.aria_description(help))
            .track_focus(&focus)
            .relative()
            .flex()
            .flex_1()
            .flex_col()
            .justify_between()
            .gap(tokens::SPACE_4)
            .min_w_0()
            .min_h(px(88.0))
            .px(tokens::SPACE_4)
            .py(tokens::SPACE_3)
            .bg(if self.selected {
                pressed
            } else {
                gpui::transparent_black()
            })
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(text_size)
            .line_height(px(20.0))
            .when(is_enabled, |button| {
                fade.track(button)
                    .cursor(CursorStyle::PointingHand)
                    .bg(fade.color(if self.selected {
                        [pressed; 3]
                    } else {
                        [gpui::transparent_black(), hover, pressed]
                    }))
                    .on_mouse_down(MouseButton::Left, {
                        let focus = focus.clone();

                        move |_, window, cx| window.focus(&focus, cx)
                    })
                    .on_click(move |event, window, cx| {
                        let select = event.modifiers().shift;

                        match (&click_select, &click_trigger) {
                            (Some(handler), _) if select => handler(window, cx),
                            (_, Some(handler)) => handler(window, cx),
                            _ => {}
                        }
                    })
                    .on_mouse_down(MouseButton::Right, move |_, window, cx| {
                        if let Some(handler) = &menu_select {
                            handler(window, cx);
                        }
                    })
                    .on_key_down(move |event, window, cx| {
                        let is_select =
                            event.keystroke.key == "enter" && event.keystroke.modifiers.shift;

                        if let (true, Some(handler)) = (is_select, &key_select) {
                            cx.stop_propagation();
                            handler(window, cx);
                        }
                    })
            })
            .when(!is_enabled, |button| {
                button
                    .opacity(0.45)
                    .cursor(CursorStyle::OperationNotAllowed)
            })
            .child(
                div()
                    .flex()
                    .w_full()
                    .items_center()
                    .justify_between()
                    .gap(tokens::SPACE_2)
                    .min_h(px(22.0))
                    .child(match self.icon {
                        Some(icon) => div().child(Icon::new(icon)),
                        None => div(),
                    })
                    .children(key_cap),
            )
            .child(
                div()
                    .flex()
                    .flex_col()
                    .gap(px(2.0))
                    .min_w_0()
                    .child(
                        div()
                            .overflow_hidden()
                            .text_ellipsis()
                            .whitespace_nowrap()
                            .font_weight(FontWeight::MEDIUM)
                            .child(label),
                    )
                    .children(self.meta.map(|meta| {
                        div()
                            .text_color(colors.ink_muted)
                            .font_family(tokens::FONT_MONO)
                            .text_size(px(12.0))
                            .line_height(px(16.0))
                            .child(meta)
                    })),
            );

        div()
            .relative()
            .flex()
            .flex_1()
            .min_w_0()
            .when(!self.is_in_grid, |cell| {
                cell.border_1().border_color(line).bg(colors.bg)
            })
            .child(button)
            .when(shows_focus, |cell| {
                // Outside the cell with a 2px gap, like the React outline, so it never meets the
                // bar.
                cell.child(deferred(
                    div()
                        .absolute()
                        .inset(px(-4.0))
                        .border_2()
                        .border_color(colors.focus),
                ))
            })
            .when(bar, |cell| {
                cell.child(
                    div()
                        .id((self.id, "progress"))
                        .role(Role::ProgressIndicator)
                        .aria_label(progress_label)
                        .aria_numeric_value(f64::from(progress))
                        .aria_min_numeric_value(0.0)
                        .aria_max_numeric_value(100.0)
                        .absolute()
                        .left_0()
                        .right_0()
                        .bottom_0()
                        .h(px(3.0))
                        .bg(line)
                        .child(div().h_full().w(relative(progress / 100.0)).bg(ink)),
                )
            })
    }
}

/// Pads in a grid with shared 1px borders and one tab stop. The arrow keys move focus: Left and
/// Right wrap, Up and Down move by row, and Home and End go to the ends.
#[derive(IntoElement)]
pub struct PadGrid {
    id: ElementId,
    label: SharedString,
    min_width: f32,
    pads: Vec<Pad>,
}

impl PadGrid {
    pub fn new(id: impl Into<ElementId>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            min_width: 190.0,
            pads: Vec::new(),
        }
    }

    /// The least width of a cell in px, which sets how many fit in a row. Default 190.
    pub fn min_width(mut self, min_width: f32) -> Self {
        self.min_width = min_width;
        self
    }

    pub fn pads(mut self, pads: impl IntoIterator<Item = Pad>) -> Self {
        self.pads.extend(pads);
        self
    }
}

impl RenderOnce for PadGrid {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let count = self.pads.len();
        let slot = bounds_slot((self.id.clone(), "bounds"), window, cx);
        let width = f32::from(slot.get().size.width);
        let columns = if width > 0.0 {
            ((width / self.min_width).floor() as usize).clamp(1, count.max(1))
        } else {
            count.max(1)
        };
        let enabled: Vec<bool> = self.pads.iter().map(|pad| !pad.disabled).collect();
        let stop = window.use_keyed_state((self.id.clone(), "stop"), cx, |_, _| None::<usize>);
        let held = *stop.read(cx);
        let selected = held.or_else(|| self.pads.iter().position(|pad| pad.selected));
        let roving = Roving::new((self.id.clone(), "focus"), enabled, selected, window, cx);
        let on_key = roving.on_key_down(Arrows::Grid { columns }, move |index, _, cx| {
            stop.update(cx, |stop, _| *stop = Some(index));
        });
        let measure = slot.clone();
        let min_width = self.min_width;
        let probe = canvas(
            move |bounds, window, _| {
                measure.set(bounds);

                let fits = ((f32::from(bounds.size.width) / min_width).floor() as usize)
                    .clamp(1, count.max(1));

                if fits != columns {
                    window.refresh();
                }
            },
            |_, _, _, _| {},
        )
        .absolute()
        .top_0()
        .left_0()
        .size_full();
        let mut rows = Vec::new();
        let mut cells = Vec::new();

        for (index, pad) in self.pads.into_iter().enumerate() {
            cells.push(
                div()
                    .flex()
                    .w(relative(1.0 / columns as f32))
                    .flex_none()
                    .border_r_1()
                    .border_b_1()
                    .border_color(colors.line)
                    .bg(colors.bg)
                    .child(pad.in_grid(roving.handle(index))),
            );

            if cells.len() == columns {
                rows.push(div().flex().children(std::mem::take(&mut cells)));
            }
        }

        if !cells.is_empty() {
            rows.push(div().flex().children(cells));
        }

        div()
            .id(self.id)
            .role(Role::Group)
            .aria_label(self.label)
            .relative()
            .flex()
            .flex_col()
            .border_t_1()
            .border_l_1()
            .border_color(colors.line)
            .on_key_down(on_key)
            .child(probe)
            .children(rows)
    }
}
