use super::progress::emphasized;
use super::sortable::follow;
use crate::core::layout::{PanelLimits, resizable_init, resizable_range, resizable_split};
use crate::shared::{FAST, focus_ring, mix};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use gpui::{
    Animation, AnimationExt, AnyElement, App, Bounds, CursorStyle, ElementId, Hsla, IntoElement,
    KeyDownEvent, MouseButton, MouseDownEvent, ParentElement, Pixels, RenderOnce, Role,
    SharedString, Window, canvas, deferred, div, prelude::*, px,
};
use std::cell::Cell;
use std::collections::HashMap;
use std::rc::Rc;

/// The colour a handle line is changing to, and the one it came from.
#[derive(Clone, Copy)]
struct Line {
    changes: usize,
    from: Hsla,
    to: Hsla,
}

type LayoutHandler = Rc<dyn Fn(&[f32], &mut Window, &mut App)>;

/// How the panels of a [`Resizable`] are placed.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum ResizableDirection {
    /// Side by side.
    #[default]
    Horizontal,
    /// Stacked.
    Vertical,
}

/// One panel of a [`Resizable`]. Put other elements in it, a nested `Resizable` too.
#[derive(IntoElement)]
pub struct ResizablePanel {
    children: Vec<AnyElement>,
    default_size: Option<f32>,
    label: Option<SharedString>,
    max_size: f32,
    min_size: f32,
}

impl ResizablePanel {
    pub fn new() -> Self {
        Self {
            children: Vec::new(),
            default_size: None,
            label: None,
            max_size: 100.0,
            min_size: 10.0,
        }
    }

    /// Sets the starting size in percent. Panels without one share what is left.
    pub fn default_size(mut self, default_size: f32) -> Self {
        self.default_size = Some(default_size);
        self
    }

    /// Names the handle after this panel for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Sets the largest size in percent. Default 100.
    pub fn max_size(mut self, max_size: f32) -> Self {
        self.max_size = max_size;
        self
    }

    /// Sets the smallest size in percent. Default 10.
    pub fn min_size(mut self, min_size: f32) -> Self {
        self.min_size = min_size;
        self
    }
}

impl Default for ResizablePanel {
    fn default() -> Self {
        Self::new()
    }
}

impl ParentElement for ResizablePanel {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for ResizablePanel {
    fn render(self, _window: &mut Window, _cx: &mut App) -> impl IntoElement {
        div().children(self.children)
    }
}

#[derive(Clone)]
struct Drag {
    available: f32,
    base: Vec<f32>,
    from: Pixels,
    index: usize,
}

#[derive(Default)]
struct State {
    drag: Option<Drag>,
    /// The handle whose hit area is under the pointer, wider than the 1px line itself.
    hovered: Option<usize>,
    extent: Rc<Cell<Pixels>>,
    /// The line colour of each handle, to fade between its states.
    lines: HashMap<usize, Line>,
    sizes: Option<Vec<f32>>,
}

/// Panels split by 1px lines that can be dragged to change their sizes, such as for editors, file
/// browsers and inspectors. Give it a height, or a parent that has one.
///
/// Each line is a separator with a 9px hit area. Focus it and press the arrow keys to move it by
/// `step` percent, Home and End to take the panel before it to its smallest and largest size.
#[derive(IntoElement)]
pub struct Resizable {
    id: ElementId,
    bordered: bool,
    default_sizes: Option<Vec<f32>>,
    direction: ResizableDirection,
    on_layout: Option<LayoutHandler>,
    panels: Vec<ResizablePanel>,
    sizes: Option<Vec<f32>>,
    step: f32,
}

impl Resizable {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            bordered: true,
            default_sizes: None,
            direction: ResizableDirection::Horizontal,
            on_layout: None,
            panels: Vec::new(),
            sizes: None,
            step: 5.0,
        }
    }

    /// Turn it off for a `Resizable` inside a panel, which has the border already.
    pub fn bordered(mut self, bordered: bool) -> Self {
        self.bordered = bordered;
        self
    }

    /// Sets the starting sizes of all panels in percent, instead of `default_size` on each.
    pub fn default_sizes(mut self, default_sizes: impl IntoIterator<Item = f32>) -> Self {
        self.default_sizes = Some(default_sizes.into_iter().collect());
        self
    }

    pub fn direction(mut self, direction: ResizableDirection) -> Self {
        self.direction = direction;
        self
    }

    /// Gets the sizes in percent each time they change.
    pub fn on_layout(mut self, handler: impl Fn(&[f32], &mut Window, &mut App) + 'static) -> Self {
        self.on_layout = Some(Rc::new(handler));
        self
    }

    pub fn panel(mut self, panel: ResizablePanel) -> Self {
        self.panels.push(panel);
        self
    }

    /// Sets the sizes in percent, when the app owns them. Pair it with `on_layout`.
    pub fn sizes(mut self, sizes: impl IntoIterator<Item = f32>) -> Self {
        self.sizes = Some(sizes.into_iter().collect());
        self
    }

    /// The percent one arrow key press moves a line by. Default 5.
    pub fn step(mut self, step: f32) -> Self {
        self.step = step;
        self
    }
}

impl RenderOnce for Resizable {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let state = window.use_keyed_state((self.id.clone(), "state"), cx, |_, _| State::default());
        let count = self.panels.len();
        let vertical = self.direction == ResizableDirection::Vertical;
        let limits: Vec<PanelLimits> = self
            .panels
            .iter()
            .map(|panel| PanelLimits {
                min: panel.min_size,
                max: panel.max_size,
            })
            .collect();
        let initial = || match &self.default_sizes {
            Some(sizes) if sizes.len() == count => {
                resizable_init(&sizes.iter().copied().map(Some).collect::<Vec<_>>())
            }
            _ => resizable_init(
                &self
                    .panels
                    .iter()
                    .map(|panel| panel.default_size)
                    .collect::<Vec<_>>(),
            ),
        };
        let sizes: Vec<f32> = match (&self.sizes, &state.read(cx).sizes) {
            (Some(sizes), _) if sizes.len() == count => sizes.clone(),
            (_, Some(stored)) if stored.len() == count => stored.clone(),
            _ => initial(),
        };
        let extent = state.read(cx).extent.clone();
        let active = state.read(cx).drag.as_ref().map(|drag| drag.index);
        let controlled = self.sizes.is_some();
        let colors = cx.theme().colors.clone();

        let commit: Rc<dyn Fn(Vec<f32>, &mut Window, &mut App)> = {
            let (state, on_layout) = (state.clone(), self.on_layout.clone());

            Rc::new(move |next, window, cx| {
                if let Some(handler) = &on_layout {
                    let rounded: Vec<f32> = next
                        .iter()
                        .map(|size| (size * 100.0).round() / 100.0)
                        .collect();

                    handler(&rounded, window, cx);
                }

                if !controlled {
                    state.update(cx, |state, cx| {
                        state.sizes = Some(next);
                        cx.notify();
                    });
                }
            })
        };

        let tracker = {
            let (moving, releasing) = (state.clone(), state.clone());
            let (commit, limits) = (commit.clone(), limits.clone());

            follow(
                active.is_some(),
                move |at, window, cx| {
                    let Some(drag) = moving.read(cx).drag.clone() else {
                        return;
                    };
                    let position = if vertical { at.y } else { at.x };
                    let delta = f32::from(position - drag.from) / drag.available * 100.0;
                    let next = resizable_split(
                        &drag.base,
                        &limits,
                        drag.index,
                        drag.base[drag.index] + delta,
                    );

                    commit(next, window, cx);
                },
                move |_, _, cx| {
                    releasing.update(cx, |state, cx| {
                        state.drag = None;
                        cx.notify();
                    });
                },
                None,
            )
        };

        let measure = canvas(
            move |bounds: Bounds<Pixels>, _, _| {
                extent.set(if vertical {
                    bounds.size.height
                } else {
                    bounds.size.width
                });
            },
            |_, _, _, _| (),
        )
        .absolute()
        .top_0()
        .left_0()
        .size_full();

        let step = self.step;
        let labels: Vec<Option<SharedString>> = self
            .panels
            .iter()
            .map(|panel| panel.label.clone())
            .collect();
        let mut nodes: Vec<AnyElement> = Vec::new();

        for (index, panel) in self.panels.into_iter().enumerate() {
            if index > 0 {
                let handle = index - 1;
                let range = resizable_range(&sizes, &limits, handle);
                let focus = window
                    .use_keyed_state((self.id.clone(), format!("focus-{handle}")), cx, |_, cx| {
                        cx.focus_handle()
                    })
                    .read(cx)
                    .clone();
                let shows_focus =
                    focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
                let is_active = active == Some(handle) || state.read(cx).hovered == Some(handle);
                let line = if shows_focus {
                    colors.focus
                } else if is_active {
                    colors.ink_muted
                } else {
                    colors.line
                };
                let animates = !cx.reduce_motion();
                let fade = state.update(cx, |state, _| {
                    let entry = state.lines.entry(handle).or_insert(Line {
                        changes: 0,
                        from: line,
                        to: line,
                    });

                    if entry.to != line {
                        *entry = Line {
                            changes: entry.changes + 1,
                            from: entry.to,
                            to: line,
                        };
                    }

                    *entry
                });
                let key_state = (sizes.clone(), limits.clone(), commit.clone());
                let (down_state, down_sizes, down_extent) =
                    (state.clone(), sizes.clone(), state.read(cx).extent.clone());
                let down_focus = focus.clone();
                let hover_state = state.clone();
                let label = match &labels[handle] {
                    Some(name) => {
                        cx.text_with(Text::ResizableResize, &[("name", &name.to_string())])
                    }
                    None => cx.text(Text::ResizableResizePanels),
                };

                let element = div()
                    .id((self.id.clone(), format!("handle-{handle}")))
                    .relative()
                    .flex_none()
                    .when(vertical, |element| {
                        element.h(px(1.0)).cursor(CursorStyle::ResizeUpDown)
                    })
                    .when(!vertical, |element| {
                        element.w(px(1.0)).cursor(CursorStyle::ResizeLeftRight)
                    })
                    .bg(line)
                    .role(Role::Splitter)
                    .aria_label(label)
                    .aria_numeric_value(f64::from(sizes[handle].round()))
                    .aria_min_numeric_value(f64::from(range.lo.round()))
                    .aria_max_numeric_value(f64::from(range.hi.round()))
                    .aria_orientation(if vertical {
                        gpui::accesskit::Orientation::Horizontal
                    } else {
                        gpui::accesskit::Orientation::Vertical
                    })
                    .track_focus(&focus.tab_stop(true))
                    .on_key_down(move |event: &KeyDownEvent, window, cx| {
                        let (sizes, limits, commit) = &key_state;
                        let range = resizable_range(sizes, limits, handle);
                        let (back, forward) = if vertical {
                            ("up", "down")
                        } else {
                            ("left", "right")
                        };
                        let key = event.keystroke.key.as_str();
                        let target = if key == back {
                            sizes[handle] - step
                        } else if key == forward {
                            sizes[handle] + step
                        } else if key == "home" {
                            range.lo
                        } else if key == "end" {
                            range.hi
                        } else {
                            return;
                        };

                        commit(resizable_split(sizes, limits, handle, target), window, cx);
                        cx.stop_propagation();
                    })
                    .child(
                        deferred(
                            div()
                                .absolute()
                                .when(vertical, |area| {
                                    area.left_0().right_0().top(px(-4.0)).bottom(px(-4.0))
                                })
                                .when(!vertical, |area| {
                                    area.top_0().bottom_0().left(px(-4.0)).right(px(-4.0))
                                })
                                .id((self.id.clone(), format!("handle-area-{handle}")))
                                .when(vertical, |area| area.cursor(CursorStyle::ResizeUpDown))
                                .when(!vertical, |area| area.cursor(CursorStyle::ResizeLeftRight))
                                .on_hover(move |is_over, _, cx| {
                                    hover_state.update(cx, |state, cx| {
                                        let next = if *is_over {
                                            Some(handle)
                                        } else if state.hovered == Some(handle) {
                                            None
                                        } else {
                                            state.hovered
                                        };

                                        if next != state.hovered {
                                            state.hovered = next;
                                            cx.notify();
                                        }
                                    });
                                })
                                .on_mouse_down(
                                    MouseButton::Left,
                                    move |event: &MouseDownEvent, window, cx| {
                                        cx.stop_propagation();
                                        down_focus.focus(window, cx);
                                        down_state.update(cx, |state, cx| {
                                            let total = down_extent.get();

                                            state.drag = Some(Drag {
                                                available: (f32::from(total)
                                                    - 2.0
                                                    - (count as f32 - 1.0))
                                                    .max(1.0),
                                                base: down_sizes.clone(),
                                                from: if vertical {
                                                    event.position.y
                                                } else {
                                                    event.position.x
                                                },
                                                index: handle,
                                            });
                                            cx.notify();
                                        });
                                    },
                                ),
                        )
                        .with_priority(1),
                    )
                    .when(shows_focus, |element| {
                        element.child(focus_ring(
                            if self.bordered { px(1.0) } else { px(0.0) },
                            cx,
                        ))
                    });

                nodes.push(if animates && fade.changes > 0 {
                    element
                        .with_animation(
                            (self.id.clone(), format!("fade-{handle}-{}", fade.changes)),
                            Animation::new(FAST).with_easing(emphasized),
                            move |element, time| element.bg(mix(fade.from, fade.to, time)),
                        )
                        .into_any_element()
                } else {
                    element.into_any_element()
                });
            }

            nodes.push(
                div()
                    .id((self.id.clone(), format!("panel-{index}")))
                    .relative()
                    .flex_grow(sizes[index])
                    .flex_shrink(1.0)
                    .flex_basis(px(0.0))
                    .min_w_0()
                    .min_h_0()
                    .overflow_hidden()
                    .children(panel.children)
                    .into_any_element(),
            );
        }

        div()
            .id(self.id.clone())
            .relative()
            .flex()
            .when(vertical, |element| element.flex_col())
            .w_full()
            .h_full()
            .min_w_0()
            .min_h_0()
            .overflow_hidden()
            .when(self.bordered, |element| {
                element.border_1().border_color(colors.line)
            })
            .bg(colors.bg)
            .child(measure)
            .children(nodes)
            .child(tracker)
    }
}
