use super::Size;
use super::button::ButtonVariant;
use super::icon_button::IconButton;
use super::modal::{self, Modal, Placement};
use super::motion::Enter;
use super::open::{OpenProps, open_api};
use crate::icon_name::IconName;
use crate::shared::floating;
use crate::shared::focus_ring;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, DispatchPhase, ElementId, Entity, FocusHandle, FontWeight, IntoElement,
    MouseButton, MouseMoveEvent, MouseUpEvent, ParentElement, Pixels, RenderOnce, Role,
    SharedString, Window, canvas, div, prelude::*, px,
};
use std::rc::Rc;
use std::time::Instant;

type SnapChange = Rc<dyn Fn(usize, &mut Window, &mut App)>;

/// How tall a [`BottomSheet`] is at one of its snap points.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Snap {
    /// A share of the window height, from 0 to 100.
    Percent(f32),
    Px(f32),
    /// As tall as its content. Use it alone.
    Auto,
}

/// Pixels per millisecond a release must carry to count as a flick, and how far ahead of the
/// finger the sheet is assumed to travel.
const SETTLE_MS: f32 = 120.0;
const MAX_VELOCITY: f32 = 3.0;
const DRAG_SLOP: f32 = 4.0;

struct Drag {
    last_time: Instant,
    last_y: Pixels,
    moved: bool,
    snap_heights: Vec<Pixels>,
    start_height: Pixels,
    start_y: Pixels,
    velocity: f32,
}

#[derive(Default)]
struct SheetState {
    index: usize,
    drag: Option<Drag>,
    drag_height: Option<Pixels>,
    drag_end: Option<Instant>,
    measured: Pixels,
    /// Height of the element the sheet is contained in.
    container: Pixels,
}

/// What the pointer closures of one frame need.
#[derive(Clone)]
struct Sheet {
    state: Entity<SheetState>,
    layer: super::open::Layer,
    snaps: Rc<Vec<Snap>>,
    viewport: Pixels,
    controlled: Option<usize>,
    on_change: Option<SnapChange>,
}

fn snap_px(snap: Snap, viewport: Pixels, auto: Pixels) -> Pixels {
    let height = match snap {
        Snap::Percent(share) => viewport * (share / 100.0),
        Snap::Px(height) => px(height),
        Snap::Auto => auto,
    };

    height.clamp(px(0.0), viewport)
}

impl Sheet {
    fn index(&self, cx: &App) -> usize {
        self.controlled
            .unwrap_or(self.state.read(cx).index)
            .min(self.snaps.len() - 1)
    }

    fn set_snap(&self, next: usize, window: &mut Window, cx: &mut App) {
        if self.controlled.is_none() {
            self.state.update(cx, |state, cx| {
                state.index = next;
                cx.notify();
            });
        }

        if let Some(on_change) = &self.on_change {
            on_change(next, window, cx);
        }
    }

    fn step(&self, direction: isize, window: &mut Window, cx: &mut App) {
        let index = self.index(cx);
        let next = index
            .saturating_add_signed(direction)
            .min(self.snaps.len() - 1);

        if next != index {
            self.set_snap(next, window, cx);
        }
    }

    fn cycle(&self, window: &mut Window, cx: &mut App) {
        let recent = self.state.read(cx).drag_end.is_some_and(|end| {
            cx.background_executor()
                .now()
                .saturating_duration_since(end)
                .as_millis()
                < 100
        });

        if !recent {
            let next = (self.index(cx) + 1) % self.snaps.len();

            self.set_snap(next, window, cx);
        }
    }

    fn press(&self, y: Pixels, cx: &mut App) {
        let now = cx.background_executor().now();
        let snap_heights = self.heights(cx);

        self.state.update(cx, |state, cx| {
            cx.notify();
            state.drag = Some(Drag {
                last_time: now,
                last_y: y,
                moved: false,
                snap_heights,
                start_height: state.measured,
                start_y: y,
                velocity: 0.0,
            });
        });
    }

    fn heights(&self, cx: &App) -> Vec<Pixels> {
        let measured = self.state.read(cx).measured;

        self.snaps
            .iter()
            .map(|snap| snap_px(*snap, self.viewport, measured))
            .collect()
    }

    fn drag_to(&self, y: Pixels, cx: &mut App) {
        let now = cx.background_executor().now();

        self.state.update(cx, |state, cx| {
            let Some(drag) = state.drag.as_mut() else {
                return;
            };
            let delta = y - drag.start_y;

            if f32::from(delta.abs()) >= DRAG_SLOP {
                drag.moved = true;
            }

            if !drag.moved {
                return;
            }

            let elapsed = now.saturating_duration_since(drag.last_time).as_secs_f32() * 1000.0;
            let tallest = drag.snap_heights.iter().copied().fold(px(0.0), Pixels::max);

            drag.velocity =
                (f32::from(y - drag.last_y) / elapsed.max(1.0)).clamp(-MAX_VELOCITY, MAX_VELOCITY);
            drag.last_y = y;
            drag.last_time = now;
            state.drag_height = Some((drag.start_height - delta).clamp(px(0.0), tallest));
            cx.notify();
        });
    }

    fn release(&self, y: Pixels, window: &mut Window, cx: &mut App) {
        let now = cx.background_executor().now();
        let Some(drag) = self.state.update(cx, |state, cx| {
            state.drag_height = None;
            cx.notify();

            state.drag.take()
        }) else {
            return;
        };

        if !drag.moved {
            return;
        }

        self.state.update(cx, |state, _| state.drag_end = Some(now));

        let tallest = drag.snap_heights.iter().copied().fold(px(0.0), Pixels::max);
        let current = (drag.start_height - (y - drag.start_y)).clamp(px(0.0), tallest);
        let settled = f32::from(current) - drag.velocity * SETTLE_MS;
        let mut best = None;
        let mut best_distance = settled.abs();

        for (position, height) in drag.snap_heights.iter().enumerate() {
            let distance = (settled - f32::from(*height)).abs();

            if distance < best_distance {
                best_distance = distance;
                best = Some(position);
            }
        }

        match best {
            None => self.layer.set(false, window, cx),
            Some(position) if position != self.index(cx) => self.set_snap(position, window, cx),
            Some(_) => {}
        }
    }
}

/// A panel that rises from the bottom edge over a scrim, for choices and short tasks on a phone.
/// Esc and a click on the scrim close it, and the close button in its bar too. Put the
/// content in as children and the buttons in `footer`.
#[derive(IntoElement)]
pub struct BottomSheet {
    id: ElementId,
    bar_border: bool,
    children: Vec<AnyElement>,
    contained: bool,
    footer: Vec<AnyElement>,
    initial_focus: Option<FocusHandle>,
    open: OpenProps,
    on_snap_change: Option<SnapChange>,
    padded: bool,
    show_close: bool,
    snap: Option<usize>,
    snap_points: Vec<Snap>,
    default_snap: usize,
    title: SharedString,
    trigger: Option<AnyElement>,
}

impl BottomSheet {
    pub fn new(id: impl Into<ElementId>, title: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            bar_border: true,
            children: Vec::new(),
            contained: false,
            footer: Vec::new(),
            initial_focus: None,
            open: OpenProps::default(),
            on_snap_change: None,
            padded: true,
            show_close: true,
            snap: None,
            snap_points: vec![Snap::Percent(50.0)],
            default_snap: 0,
            title: title.into(),
            trigger: None,
        }
    }

    pub(crate) fn bar_border(mut self, bar_border: bool) -> Self {
        self.bar_border = bar_border;
        self
    }

    pub(crate) fn initial_focus(mut self, focus: Option<FocusHandle>) -> Self {
        self.initial_focus = focus;
        self
    }

    pub(crate) fn open_props(mut self, open: OpenProps) -> Self {
        self.open = open;
        self
    }

    /// Draws the scrim and the sheet inside its parent element instead of over the window, for a
    /// phone frame or a preview. Snap heights are then a share of the parent's height, and the
    /// parent clips the sheet. Put the sheet as a direct child of a frame with a fixed size, and
    /// open it with a handle: `trigger` would sit at the frame's top left corner. Default false.
    pub fn contained(mut self, contained: bool) -> Self {
        self.contained = contained;
        self
    }

    /// Buttons stacked at the bottom, one per row.
    pub fn footer(mut self, footer: impl IntoElement) -> Self {
        self.footer.push(footer.into_any_element());
        self
    }

    /// The snap point it starts at, as an index into the snap points. Default 0.
    pub fn default_snap(mut self, index: usize) -> Self {
        self.default_snap = index;
        self
    }

    /// Runs with the new index when the user moves it to another snap point.
    pub fn on_snap_change(
        mut self,
        handler: impl Fn(usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_snap_change = Some(Rc::new(handler));
        self
    }

    /// Default true. Turn it off for a list that runs edge to edge.
    pub fn padded(mut self, padded: bool) -> Self {
        self.padded = padded;
        self
    }

    /// Sets the close button in the bar. Default true.
    pub fn show_close(mut self, show_close: bool) -> Self {
        self.show_close = show_close;
        self
    }

    /// The snap point that is shown, as an index. The sheet only reports changes through
    /// `on_snap_change`, so keep it up to date.
    pub fn snap(mut self, index: usize) -> Self {
        self.snap = Some(index);
        self
    }

    /// Heights it can rest at. Dragging the handle goes to the nearest one, and below the lowest
    /// closes it. Default one point at 50% of the window.
    pub fn snap_points(mut self, points: impl IntoIterator<Item = Snap>) -> Self {
        self.snap_points = points.into_iter().collect();
        self
    }

    /// An element that opens it on a click.
    pub fn trigger(mut self, trigger: impl IntoElement) -> Self {
        self.trigger = Some(trigger.into_any_element());
        self
    }

    open_api!(open);
}

impl ParentElement for BottomSheet {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for BottomSheet {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let handle_focus = window
            .use_keyed_state((self.id.clone(), "handle-focus"), cx, |_, cx| {
                cx.focus_handle()
            })
            .read(cx)
            .clone();
        let default_snap = self.default_snap;
        let state =
            window.use_keyed_state((self.id.clone(), "sheet"), cx, move |_, _| SheetState {
                index: default_snap,
                ..SheetState::default()
            });
        let colors = cx.theme().colors.clone();
        let density = cx.theme().density;
        let contained = self.contained;
        let (window_size, container) = (window.viewport_size(), state.read(cx).container);
        let viewport = if contained && container > px(0.0) {
            gpui::size(window_size.width, container)
        } else {
            window_size
        };
        let close_label = cx.text(Text::MobileSheetClose);
        let resize_label = cx.text(Text::MobileSheetResize);
        let snaps = if self.snap_points.is_empty() {
            vec![Snap::Percent(50.0)]
        } else {
            self.snap_points
        };
        let multiple = snaps.len() > 1;
        let sheet = Sheet {
            state: state.clone(),
            layer: layer.clone(),
            snaps: Rc::new(snaps),
            viewport: viewport.height,
            controlled: self.snap,
            on_change: self.on_snap_change,
        };
        let index = sheet.index(cx);
        let (drag_height, measured) = {
            let state = state.read(cx);

            (state.drag_height, state.measured)
        };
        let height = match (drag_height, sheet.snaps[index]) {
            (Some(height), _) => Some(height),
            (None, Snap::Auto) => None,
            (None, snap) => Some(snap_px(snap, viewport.height, measured)),
        };

        let close = {
            let layer = layer.clone();

            IconButton::new((self.id.clone(), "close"), close_label, IconName::Close)
                .size(Size::Lg)
                .variant(ButtonVariant::Ghost)
                .on_click(move |_, window, cx| layer.set(false, window, cx))
        };
        let bar = div()
            .flex()
            .flex_none()
            .items_center()
            .justify_between()
            .gap(tokens::SPACE_2)
            .pl(tokens::SPACE_4)
            .pr(tokens::SPACE_2)
            .pb(tokens::SPACE_2)
            .when(self.bar_border, |bar| {
                bar.border_b_1().border_color(colors.line)
            })
            .child(
                div()
                    .flex_1()
                    .min_w_0()
                    .font_weight(FontWeight::SEMIBOLD)
                    .text_size(px(18.0))
                    .line_height(px(24.0))
                    .child(self.title.clone()),
            )
            .when(self.show_close, |bar| bar.child(close));

        let grab_bar = div().w(px(40.0)).h(px(4.0)).bg(colors.line_strong);
        let grab = div()
            .id((self.id.clone(), "grab"))
            .relative()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .w_full()
            .h(px(24.0))
            .child(grab_bar)
            .when(multiple, |grab| {
                let (click, keys) = (sheet.clone(), sheet.clone());
                let shows_focus =
                    handle_focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);

                grab.role(Role::Button)
                    .aria_label(resize_label)
                    .cursor_pointer()
                    .track_focus(&handle_focus.tab_stop(true))
                    .on_click(move |_, window, cx| click.cycle(window, cx))
                    .on_key_down(move |event, window, cx| {
                        match event.keystroke.key.as_str() {
                            "up" => keys.step(1, window, cx),
                            "down" => keys.step(-1, window, cx),
                            "enter" | "space" => keys.cycle(window, cx),
                            _ => return,
                        }

                        cx.stop_propagation();
                    })
                    .when(shows_focus, |grab| grab.child(focus_ring(px(0.0), cx)))
            });
        let head = {
            let down = sheet.clone();

            div()
                .flex()
                .flex_none()
                .flex_col()
                .on_mouse_down(MouseButton::Left, move |event, _, cx| {
                    down.press(event.position.y, cx)
                })
                .child(grab)
                .child(bar)
        };

        let measure_container = contained.then(|| {
            let state = state.clone();

            canvas(
                move |bounds, _, cx| {
                    if state.read(cx).container != bounds.size.height {
                        state.update(cx, |state, cx| {
                            state.container = bounds.size.height;
                            cx.notify();
                        });
                    }
                },
                |_, _, _, _| {},
            )
            .absolute()
            .top_0()
            .left_0()
            .size_full()
        });
        let measure = {
            let state = state.clone();
            let pointer = sheet.clone();

            canvas(
                |_, _, _| (),
                move |bounds, _, window, cx| {
                    state.update(cx, |state, _| state.measured = bounds.size.height + px(1.0));

                    if state.read(cx).drag.is_none() {
                        return;
                    }

                    let (moving, up) = (pointer.clone(), pointer.clone());

                    // The pointer can leave the handle while dragging, so it is followed anywhere
                    // in the window until it is released.
                    window.on_mouse_event(move |event: &MouseMoveEvent, phase, _, cx| {
                        if phase == DispatchPhase::Capture {
                            moving.drag_to(event.position.y, cx);
                        }
                    });
                    window.on_mouse_event(move |event: &MouseUpEvent, phase, window, cx| {
                        if phase == DispatchPhase::Capture && event.button == MouseButton::Left {
                            up.release(event.position.y, window, cx);
                        }
                    });
                },
            )
            .absolute()
            .top_0()
            .left_0()
            .size_full()
        };

        let panel = floating(cx)
            .id((self.id.clone(), "panel"))
            .relative()
            .flex()
            .flex_col()
            .w_full()
            .max_w(px(640.0))
            .max_h(viewport.height - px(16.0))
            .when_some(height, |panel, height| panel.h(height))
            .border_0()
            .border_t_1()
            .border_color(colors.line_strong)
            .text_size(density.text_size())
            .line_height(density.line_height())
            .child(measure)
            .child(head)
            .child(
                div()
                    .id((self.id.clone(), "body"))
                    .flex_1()
                    .min_h_0()
                    .overflow_y_scroll()
                    .when(self.padded, |body| body.p(tokens::SPACE_4))
                    .children(self.children),
            )
            .when(!self.footer.is_empty(), |panel| {
                panel.child(
                    div()
                        .flex()
                        .flex_none()
                        .flex_col()
                        .gap(tokens::SPACE_2)
                        .px(tokens::SPACE_4)
                        .py(tokens::SPACE_3)
                        .border_t_1()
                        .border_color(colors.line)
                        .bg(colors.surface)
                        .children(self.footer),
                )
            });

        let trigger = self
            .trigger
            .map(|trigger| modal::trigger((self.id.clone(), "trigger").into(), &layer, trigger));

        div()
            .when(contained, |root| root.absolute().inset_0())
            .children(measure_container)
            .children(trigger)
            .child(
                Modal::new((self.id, "modal"), &layer, &focus, panel)
                    .contained(contained)
                    .enter(Enter::RISE)
                    .initial_focus(self.initial_focus)
                    .label(Some(self.title))
                    .placement(Placement::Bottom),
            )
    }
}
