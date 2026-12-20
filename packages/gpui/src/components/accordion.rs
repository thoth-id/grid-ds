use super::progress::emphasized;
use crate::shared::caret;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    Animation, AnimationExt, AnyElement, App, Bounds, CursorStyle, ElementId, FontWeight, Hsla,
    IntoElement, PathBuilder, Pixels, RenderOnce, SharedString, Window, canvas, div, point,
    prelude::*, px,
};
use gpui_base::{AccordionHeader, AccordionItem as Section, AccordionPanel, AccordionTrigger};
use std::cell::Cell;
use std::f32::consts::PI;
use std::rc::Rc;
use std::time::Duration;

/// `--gds-fast`; the easing is `--gds-ease`, `cubic-bezier(.2, 0, 0, 1)`.
const FAST: Duration = Duration::from_millis(120);

/// What one section remembers between frames: whether it was open, how many times that changed
/// (a new count starts a new animation) and the height of its content.
struct Motion {
    changes: usize,
    height: Rc<Cell<f32>>,
    open: bool,
}

type ChangeHandler = Rc<dyn Fn(&[SharedString], &mut Window, &mut App)>;

pub struct AccordionItem {
    content: AnyElement,
    disabled: bool,
    title: SharedString,
    value: SharedString,
}

impl AccordionItem {
    pub fn new(
        value: impl Into<SharedString>,
        title: impl Into<SharedString>,
        content: impl IntoElement,
    ) -> Self {
        Self {
            content: content.into_any_element(),
            disabled: false,
            title: title.into(),
            value: value.into(),
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// A stack of sections that open and close, split by lines. One section can also stand alone.
/// Do not hide what most people need.
#[derive(IntoElement)]
pub struct Accordion {
    id: ElementId,
    items: Vec<AccordionItem>,
    multiple: bool,
    on_value_change: Option<ChangeHandler>,
    value: Vec<SharedString>,
}

impl Accordion {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            items: Vec::new(),
            multiple: false,
            on_value_change: None,
            value: Vec::new(),
        }
    }

    pub fn items(mut self, items: impl IntoIterator<Item = AccordionItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Lets several sections stay open. By default opening one closes the others.
    pub fn multiple(mut self, multiple: bool) -> Self {
        self.multiple = multiple;
        self
    }

    /// Gets every section that is open, in the order they were opened.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&[SharedString], &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// The sections that are open.
    pub fn value(mut self, value: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.value = value.into_iter().map(Into::into).collect();
        self
    }
}

impl RenderOnce for Accordion {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let sections: Vec<_> = self
            .items
            .into_iter()
            .enumerate()
            .map(|(index, item)| {
                let id = (self.id.clone(), index.to_string());
                let focus = window
                    .use_keyed_state(id.clone(), cx, |_, cx| cx.focus_handle())
                    .read(cx)
                    .clone();
                let is_open = self.value.contains(&item.value);
                let motion = window.use_keyed_state(
                    (self.id.clone(), format!("motion-{index}")),
                    cx,
                    |_, _| Motion {
                        changes: 0,
                        height: Rc::new(Cell::new(0.0)),
                        open: is_open,
                    },
                );
                let (changes, height) = motion.update(cx, |motion, _| {
                    if motion.open != is_open {
                        motion.open = is_open;
                        motion.changes += 1;
                    }

                    (motion.changes, motion.height.clone())
                });
                let animates = changes > 0 && !cx.reduce_motion();
                let theme = cx.theme();
                let (colors, density) = (&theme.colors, theme.density);
                let shows_focus = !item.disabled
                    && focus.is_focused(window)
                    && crate::shared::keyboard_focus(window, cx);
                let on_change = self.on_value_change.clone();
                let (current, multiple, value) = (self.value.clone(), self.multiple, item.value);
                let hover = colors.surface_hover;

                let trigger = AccordionTrigger::new(id.clone())
                    .open(is_open)
                    .disabled(item.disabled)
                    .when(!item.disabled, |trigger| {
                        trigger.track_focus(&focus.tab_stop(true))
                    })
                    .on_change(move |open, _, window, cx| {
                        let mut values = if multiple {
                            current.clone()
                        } else {
                            Vec::new()
                        };

                        if open {
                            values.push(value.clone());
                        } else {
                            values.retain(|item| item != &value);
                        }

                        if let Some(handler) = &on_change {
                            handler(&values, window, cx);
                        }
                    })
                    .relative()
                    .flex()
                    .items_center()
                    .justify_between()
                    .gap(tokens::SPACE_3)
                    .w_full()
                    .min_h(density.control_height())
                    .px(tokens::SPACE_4)
                    .py(tokens::SPACE_3)
                    .bg(colors.bg)
                    .text_color(colors.ink)
                    .font_family(tokens::FONT_SANS)
                    .font_weight(FontWeight::MEDIUM)
                    .text_size(density.text_size())
                    .line_height(density.line_height())
                    .when(!item.disabled, |trigger| {
                        trigger.cursor_pointer().hover(move |style| style.bg(hover))
                    })
                    .when(item.disabled, |trigger| {
                        trigger
                            .opacity(0.45)
                            .cursor(CursorStyle::OperationNotAllowed)
                    })
                    .child(item.title)
                    .child(if animates {
                        turning_caret(is_open, changes, colors.ink_muted)
                    } else {
                        caret(is_open, colors.ink_muted).into_any_element()
                    })
                    .when(shows_focus, |trigger| {
                        trigger.child(
                            div()
                                .absolute()
                                .inset_0()
                                .border_2()
                                .border_color(colors.focus),
                        )
                    });

                Section::new()
                    .open(is_open)
                    .disabled(item.disabled)
                    .when(index > 0, |section| {
                        section.border_t_1().border_color(colors.line)
                    })
                    .header(AccordionHeader::new(trigger))
                    .child(reveal(
                        (self.id.clone(), format!("reveal-{index}-{changes}")).into(),
                        is_open,
                        animates,
                        height,
                        AccordionPanel::new()
                            .open(is_open)
                            .keep_mounted(true)
                            .id((self.id.clone(), format!("panel-{index}")))
                            .px(tokens::SPACE_4)
                            .pb(tokens::SPACE_4)
                            .text_color(colors.ink_muted)
                            .font_family(tokens::FONT_SANS)
                            .text_size(density.text_size())
                            .line_height(density.line_height())
                            .child(item.content),
                    ))
            })
            .collect();

        gpui_base::Accordion::new(self.id)
            .border_1()
            .border_color(cx.theme().colors.line)
            .children(sections)
    }
}

/// Clips the panel and grows or shrinks its height like `grid-template-rows: 0fr` to `1fr`.
/// The panel stays laid out while closed, so its height is known when it opens.
fn reveal(
    id: ElementId,
    is_open: bool,
    animates: bool,
    height: Rc<Cell<f32>>,
    panel: AccordionPanel,
) -> AnyElement {
    let measure = {
        let height = height.clone();

        canvas(
            move |bounds: Bounds<Pixels>, _, _| height.set(f32::from(bounds.size.height)),
            |_, _, _, _| {},
        )
        .absolute()
        .inset_0()
    };
    let clip = div()
        .overflow_hidden()
        .child(div().relative().child(panel).child(measure));

    if !animates {
        return clip
            .when(!is_open, |clip| clip.h(px(0.0)))
            .into_any_element();
    }

    clip.with_animation(
        id,
        Animation::new(FAST).with_easing(emphasized),
        move |clip, time| {
            let full = height.get();

            if time < 1.0 && full > 0.0 {
                clip.h(px(full * if is_open { time } else { 1.0 - time }))
            } else {
                clip.when(!is_open, |clip| clip.h(px(0.0)))
            }
        },
    )
    .into_any_element()
}

/// Returns the caret turned half a circle over `FAST`, like `rotate(180deg)` on the React icon.
fn turning_caret(is_open: bool, changes: usize, color: Hsla) -> AnyElement {
    div()
        .flex_none()
        .size(px(16.0))
        .with_animation(
            ("turn", changes),
            Animation::new(FAST).with_easing(emphasized),
            move |holder, time| {
                let turn = if is_open { time } else { 1.0 - time };

                holder.child(caret_at(turn, color))
            },
        )
        .into_any_element()
}

/// Returns the caret of `shared::caret`, pointing down at 0 and up at 1.
fn caret_at(turn: f32, color: Hsla) -> impl IntoElement {
    canvas(
        |_, _, _| {},
        move |bounds: Bounds<Pixels>, _, window, _| {
            let (sin, cos) = (turn * PI).sin_cos();
            let at = |x: f32, y: f32| {
                let (dx, dy) = (x - 8.0, y - 8.0);

                bounds.origin + point(px(8.0 + dx * cos - dy * sin), px(8.0 + dx * sin + dy * cos))
            };
            let mut triangle = PathBuilder::fill();

            triangle.move_to(at(4.667, 6.667));
            triangle.line_to(at(8.0, 10.0));
            triangle.line_to(at(11.333, 6.667));
            triangle.close();

            if let Ok(path) = triangle.build() {
                window.paint_path(path, color);
            }
        },
    )
    .size(px(16.0))
}
