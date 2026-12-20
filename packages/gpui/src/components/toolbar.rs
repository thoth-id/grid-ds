use crate::roving::{Arrows, Move};
use crate::theme::ActiveTheme;
use gpui::{
    AnyElement, App, Axis, ElementId, FocusHandle, InteractiveElement, IntoElement, ParentElement,
    RenderOnce, Role, SharedString, Subscription, Window, accesskit, div, prelude::*, px,
};
use std::cell::{Cell, RefCell};
use std::rc::Rc;

enum Part {
    Control(AnyElement),
    Separator,
}

/// A row of related controls that is one tab stop. Put buttons, toggles and toggle groups in it,
/// about ten at most.
///
/// Tab enters on the control that had focus last, and leaves in one press. The arrow keys along
/// the toolbar move between the controls and wrap around, Home and End jump, and disabled controls
/// are skipped. Do not put inputs in it: they keep no arrow keys.
#[derive(IntoElement)]
pub struct Toolbar {
    id: ElementId,
    label: Option<SharedString>,
    orientation: Axis,
    parts: Vec<Part>,
}

impl Toolbar {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            label: None,
            orientation: Axis::Horizontal,
            parts: Vec::new(),
        }
    }

    /// Names the toolbar for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// `Horizontal` by default. A vertical toolbar moves with Up and Down.
    pub fn orientation(mut self, orientation: Axis) -> Self {
        self.orientation = orientation;
        self
    }

    /// Sets a thin line between two groups of controls.
    pub fn separator(mut self) -> Self {
        self.parts.push(Part::Separator);
        self
    }
}

impl ParentElement for Toolbar {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.parts.extend(elements.into_iter().map(Part::Control));
    }
}

/// What the toolbar keeps between frames.
struct Memory {
    container: FocusHandle,
    /// A stop without size before the first control. It marks where the toolbar starts in the
    /// tab order, which Home and End need and the controls cannot tell.
    start: FocusHandle,
    last: Rc<RefCell<Option<FocusHandle>>>,
    axis: Rc<Cell<Axis>>,
    _subscription: Subscription,
}

impl Memory {
    fn new(_: &mut Window, cx: &mut gpui::Context<Self>) -> Self {
        let container = cx.focus_handle();
        let start = cx.focus_handle().tab_stop(true);
        let last: Rc<RefCell<Option<FocusHandle>>> = Rc::default();
        let axis = Rc::new(Cell::new(Axis::Horizontal));

        let keys = cx.intercept_keystrokes({
            let (container, start, axis) = (container.clone(), start.clone(), axis.clone());

            move |event, window, cx| {
                let modifiers = event.keystroke.modifiers;
                let key = event.keystroke.key.as_str();

                if modifiers.control
                    || modifiers.alt
                    || modifiers.platform
                    || !container.contains_focused(window, cx)
                {
                    return;
                }

                if key == "tab" {
                    cx.stop_propagation();
                    leave(&container, !modifiers.shift, window, cx);

                    return;
                }

                let arrows = match axis.get() {
                    Axis::Horizontal => Arrows::Horizontal,
                    Axis::Vertical => Arrows::Vertical,
                };

                if let (Some(movement), false) = (Move::of(key, arrows), modifiers.modified()) {
                    cx.stop_propagation();
                    go(movement, &container, &start, window, cx);
                }
            }
        });

        Self {
            container,
            start,
            last,
            axis,
            _subscription: keys,
        }
    }
}

/// Moves along the tab order until `accept` likes the focused stop. Puts focus back where it was
/// when the walk comes full circle without one.
fn walk(
    forward: bool,
    window: &mut Window,
    cx: &mut App,
    mut accept: impl FnMut(&FocusHandle, &Window, &App) -> bool,
) -> bool {
    let Some(origin) = window.focused(cx) else {
        return false;
    };
    let mut seen = vec![origin.clone()];

    loop {
        if forward {
            window.focus_next(cx);
        } else {
            window.focus_prev(cx);
        }

        let Some(focused) = window.focused(cx) else {
            return false;
        };
        if accept(&focused, window, cx) {
            return true;
        }

        if seen.contains(&focused) {
            window.focus(&origin, cx);

            return false;
        }

        seen.push(focused);
    }
}

fn leave(container: &FocusHandle, forward: bool, window: &mut Window, cx: &mut App) {
    walk(forward, window, cx, |_, window, cx| {
        !container.contains_focused(window, cx)
    });
}

fn go(
    movement: Move,
    container: &FocusHandle,
    start: &FocusHandle,
    window: &mut Window,
    cx: &mut App,
) {
    let is_control = |focused: &FocusHandle, window: &Window, cx: &App| {
        focused != start && container.contains_focused(window, cx)
    };

    match movement {
        Move::Next => {
            walk(true, window, cx, is_control);
        }
        Move::Previous => {
            walk(false, window, cx, is_control);
        }
        Move::First => {
            if walk(false, window, cx, |focused, window, cx| {
                focused == start || !container.contains_focused(window, cx)
            }) {
                walk(true, window, cx, is_control);
            }
        }
        Move::Last => {
            let mut last = window.focused(cx);

            walk(true, window, cx, |focused, window, cx| {
                if is_control(focused, window, cx) {
                    last = Some(focused.clone());

                    return false;
                }

                true
            });

            if let Some(last) = last {
                window.focus(&last, cx);
            }
        }
        Move::Up | Move::Down => {}
    }
}

impl RenderOnce for Toolbar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let memory = window.use_keyed_state((self.id.clone(), "focus"), cx, Memory::new);
        let (container, start, last, axis) = {
            let memory = memory.read(cx);

            (
                memory.container.clone(),
                memory.start.clone(),
                memory.last.clone(),
                memory.axis.clone(),
            )
        };

        axis.set(self.orientation);

        if start.is_focused(window) {
            let last = last.borrow().clone();

            window.defer(cx, move |window, cx| match last {
                Some(last) => window.focus(&last, cx),
                None => window.focus_next(cx),
            });
        } else if container.contains_focused(window, cx)
            && let Some(focused) = window.focused(cx).filter(|focused| focused != &start)
        {
            *last.borrow_mut() = Some(focused);
        }

        let line = cx.theme().colors.line;
        let is_vertical = self.orientation == Axis::Vertical;
        let mut after_separator = true;
        let parts: Vec<_> = self
            .parts
            .into_iter()
            .map(|part| match part {
                Part::Separator => {
                    after_separator = true;

                    div()
                        .flex_none()
                        .bg(line)
                        .when(is_vertical, |rule| rule.h(px(1.0)).mx(px(4.0)).my(px(8.0)))
                        .when(!is_vertical, |rule| rule.w(px(1.0)).mx(px(8.0)).my(px(4.0)))
                        .into_any_element()
                }
                Part::Control(control) => {
                    let is_joined = !after_separator;

                    after_separator = false;

                    div()
                        .flex()
                        .when(is_joined && !is_vertical, |slot| slot.ml(px(-1.0)))
                        .when(is_joined && is_vertical, |slot| slot.mt(px(-1.0)))
                        .child(control)
                        .into_any_element()
                }
            })
            .collect();

        div()
            .id(self.id)
            .role(Role::Toolbar)
            .aria_orientation(if is_vertical {
                accesskit::Orientation::Vertical
            } else {
                accesskit::Orientation::Horizontal
            })
            .when_some(self.label, |toolbar, label| toolbar.aria_label(label))
            .track_focus(&container)
            .flex()
            .flex_none()
            .items_stretch()
            .when(is_vertical, |toolbar| toolbar.flex_col())
            .child(div().size_0().track_focus(&start))
            .children(parts)
    }
}
