use super::draw::Pen;
use super::icon::Icon;
use super::pointer::{memo, shows_focus};
use crate::core::flow::{curve, marching, neighbour, sample, trace_through};
use crate::icon_name::IconName;
use crate::roving::Roving;
use crate::shared::{Fade, Glow, Tint, focus_ring};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens::{self, Colors};
use gpui::{
    AnyElement, App, Bounds, CursorStyle, ElementId, FocusHandle, FontWeight, Hsla, IntoElement,
    ParentElement, Pixels, RenderOnce, Role, SharedString, Window, accesskit, canvas, div,
    prelude::*, px,
};
use std::cell::RefCell;
use std::collections::HashMap;
use std::rc::Rc;
use std::time::Instant;

type SelectHandler = Rc<dyn Fn(Option<&str>, &mut Window, &mut App)>;

const MARCH_PERIOD: f32 = 20.0;
const MARCH_SECONDS: f32 = 1.2;

/// The colour of a line or a card. It is ink unless a line is a secondary group or a state.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum FlowTone {
    #[default]
    Ink,
    /// For a secondary group of lines.
    Quiet,
    /// For a muted, off or broken link.
    Muted,
    /// Only for a real state.
    Success,
    Warning,
    Danger,
}

/// Tell groups of lines apart with the style and a legend label, not with colour.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum FlowEdgeStyle {
    #[default]
    Solid,
    Dashed,
    Dotted,
    DashDot,
}

impl FlowEdgeStyle {
    fn pattern(self) -> &'static [f32] {
        match self {
            Self::Solid => &[],
            Self::Dashed => &[6.0, 4.0],
            Self::Dotted => &[2.0, 3.0],
            Self::DashDot => &[8.0, 3.0, 2.0, 3.0],
        }
    }
}

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum FlowAlign {
    #[default]
    Center,
    Start,
}

#[derive(Clone)]
pub struct FlowColumn {
    id: SharedString,
    align: FlowAlign,
    icon: Option<IconName>,
    label: SharedString,
}

impl FlowColumn {
    pub fn new(id: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            align: FlowAlign::default(),
            icon: None,
            label: label.into(),
        }
    }

    /// Sets where the cards of the column sit. Default center.
    pub fn align(mut self, align: FlowAlign) -> Self {
        self.align = align;
        self
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }
}

#[derive(Clone)]
pub struct FlowNode {
    id: SharedString,
    column: SharedString,
    icon: Option<IconName>,
    subtitle: Option<SharedString>,
    title: SharedString,
    tone: FlowTone,
}

impl FlowNode {
    /// `column` is the id of the column the card sits in.
    pub fn new(
        id: impl Into<SharedString>,
        column: impl Into<SharedString>,
        title: impl Into<SharedString>,
    ) -> Self {
        Self {
            id: id.into(),
            column: column.into(),
            icon: None,
            subtitle: None,
            title: title.into(),
            tone: FlowTone::default(),
        }
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Sets a short mono status such as "Master 100%".
    pub fn subtitle(mut self, subtitle: impl Into<SharedString>) -> Self {
        self.subtitle = Some(subtitle.into());
        self
    }

    pub fn tone(mut self, tone: FlowTone) -> Self {
        self.tone = tone;
        self
    }
}

#[derive(Clone)]
pub struct FlowEdge {
    from: SharedString,
    to: SharedString,
    animated: bool,
    style: FlowEdgeStyle,
    tone: FlowTone,
}

impl FlowEdge {
    /// Returns a line from the right edge of the card `from` to the left edge of the card `to`.
    pub fn new(from: impl Into<SharedString>, to: impl Into<SharedString>) -> Self {
        Self {
            from: from.into(),
            to: to.into(),
            animated: false,
            style: FlowEdgeStyle::default(),
            tone: FlowTone::default(),
        }
    }

    /// Moves a soft dash along a solid line. It stops under reduced motion.
    pub fn animated(mut self, animated: bool) -> Self {
        self.animated = animated;
        self
    }

    pub fn style(mut self, style: FlowEdgeStyle) -> Self {
        self.style = style;
        self
    }

    pub fn tone(mut self, tone: FlowTone) -> Self {
        self.tone = tone;
        self
    }
}

#[derive(Clone)]
pub struct FlowLegendItem {
    label: SharedString,
    style: FlowEdgeStyle,
    tone: FlowTone,
}

impl FlowLegendItem {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            label: label.into(),
            style: FlowEdgeStyle::default(),
            tone: FlowTone::default(),
        }
    }

    pub fn style(mut self, style: FlowEdgeStyle) -> Self {
        self.style = style;
        self
    }

    pub fn tone(mut self, tone: FlowTone) -> Self {
        self.tone = tone;
        self
    }
}

/// A routing diagram in columns, such as inputs, channels, mixes and outputs. Cards sit in the
/// columns and curved lines join the right edge of a source to the left edge of a target.
///
/// Click a card to keep its whole upstream and downstream path at full strength and dim the
/// rest. Click it again, click empty space or press Escape to clear. The graph is one tab stop:
/// Up and Down move inside a column, Left and Right jump to the nearest card of the next
/// column (a connected one first), Home and End go to the ends, and Enter or Space selects.
/// Below the least width it scrolls sideways. Do not draw more than about 40 edges.
#[derive(IntoElement)]
pub struct FlowGraph {
    id: ElementId,
    actions: Option<AnyElement>,
    columns: Vec<FlowColumn>,
    description: Option<SharedString>,
    edges: Vec<FlowEdge>,
    label: Option<SharedString>,
    legend: Vec<FlowLegendItem>,
    nodes: Vec<FlowNode>,
    on_select: Option<SelectHandler>,
    selected: Option<SharedString>,
    still: bool,
    title: Option<SharedString>,
}

impl FlowGraph {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            actions: None,
            columns: Vec::new(),
            description: None,
            edges: Vec::new(),
            label: None,
            legend: Vec::new(),
            nodes: Vec::new(),
            on_select: None,
            selected: None,
            still: false,
            title: None,
        }
    }

    /// Content at the end of the header, such as a segmented control to switch views.
    pub fn actions(mut self, actions: impl IntoElement) -> Self {
        self.actions = Some(actions.into_any_element());
        self
    }

    pub fn columns(mut self, columns: impl IntoIterator<Item = FlowColumn>) -> Self {
        self.columns = columns.into_iter().collect();
        self
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    pub fn edges(mut self, edges: impl IntoIterator<Item = FlowEdge>) -> Self {
        self.edges = edges.into_iter().collect();
        self
    }

    /// Names the graph for screen readers when there is no title. Default "Flow graph".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Sets a key under the graph that explains the styles of the lines.
    pub fn legend(mut self, legend: impl IntoIterator<Item = FlowLegendItem>) -> Self {
        self.legend = legend.into_iter().collect();
        self
    }

    pub fn nodes(mut self, nodes: impl IntoIterator<Item = FlowNode>) -> Self {
        self.nodes = nodes.into_iter().collect();
        self
    }

    /// Gets the id of the card to select, or `None` to clear the selection.
    pub fn on_select(
        mut self,
        handler: impl Fn(Option<&str>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_select = Some(Rc::new(handler));
        self
    }

    /// Sets the id of the selected card. The app owns it.
    pub fn selected(mut self, selected: Option<impl Into<SharedString>>) -> Self {
        self.selected = selected.map(Into::into);
        self
    }

    /// Freezes the moving dashes of animated edges, for pages that must draw the same picture
    /// every time.
    pub fn still(mut self, still: bool) -> Self {
        self.still = still;
        self
    }

    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }
}

fn tone_color(tone: FlowTone, colors: &Colors) -> Hsla {
    match tone {
        FlowTone::Ink => colors.ink,
        FlowTone::Quiet => colors.ink_muted,
        FlowTone::Muted => colors.ink_subtle,
        FlowTone::Success => colors.success,
        FlowTone::Warning => colors.warning,
        FlowTone::Danger => colors.danger,
    }
}

fn faded(color: Hsla, opacity: f32) -> Hsla {
    Hsla {
        a: color.a * opacity,
        ..color
    }
}

struct Line {
    from: SharedString,
    to: SharedString,
    animated: bool,
    color: Hsla,
    is_dim: bool,
    pattern: &'static [f32],
}

fn key_to_target(
    key: &str,
    index: usize,
    ids: &[Vec<String>],
    centers: &RefCell<HashMap<String, Bounds<Pixels>>>,
    pairs: &[(String, String)],
) -> Option<usize> {
    let mut start = 0;

    for (column, list) in ids.iter().enumerate() {
        if index < start + list.len() {
            let center = |id: &str| {
                centers
                    .borrow()
                    .get(id)
                    .map_or(0.0, |bounds| f32::from(bounds.center().y))
            };
            let linked = |first: &str, second: &str| {
                pairs.iter().any(|(from, to)| {
                    (from == first && to == second) || (from == second && to == first)
                })
            };
            let (target, row) = neighbour(key, column, index - start, ids, center, linked)?;

            return Some(ids[..target].iter().map(Vec::len).sum::<usize>() + row);
        }

        start += list.len();
    }

    None
}

impl RenderOnce for FlowGraph {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme();
        let (colors, density) = (theme.colors.clone(), theme.density);
        let centers =
            memo::<HashMap<String, Bounds<Pixels>>>((self.id.clone(), "bounds"), window, cx);
        let current = memo::<Option<SharedString>>((self.id.clone(), "current"), window, cx);
        let clicked = memo::<bool>((self.id.clone(), "clicked"), window, cx);
        let started = memo::<Option<Instant>>((self.id.clone(), "started"), window, cx);
        let started = *started.borrow_mut().get_or_insert_with(Instant::now);

        let by_column: Vec<Vec<&FlowNode>> = self
            .columns
            .iter()
            .map(|column| {
                self.nodes
                    .iter()
                    .filter(|node| node.column == column.id)
                    .collect()
            })
            .collect();
        let ids: Vec<Vec<String>> = by_column
            .iter()
            .map(|list| list.iter().map(|node| node.id.to_string()).collect())
            .collect();
        let flat: Vec<&FlowNode> = by_column.iter().flatten().copied().collect();
        let position = |id: &SharedString| flat.iter().position(|node| &node.id == id);
        let pairs: Vec<(String, String)> = self
            .edges
            .iter()
            .map(|edge| (edge.from.to_string(), edge.to.to_string()))
            .collect();
        let refs: Vec<(&str, &str)> = pairs
            .iter()
            .map(|(from, to)| (from.as_str(), to.as_str()))
            .collect();
        let selected = self.selected.clone().filter(|id| position(id).is_some());
        let path = selected.as_ref().map(|id| trace_through(&refs, id));
        let stop = current
            .borrow()
            .as_ref()
            .and_then(position)
            .or_else(|| selected.as_ref().and_then(position));
        let roving = Roving::new(
            (self.id.clone(), "focus"),
            vec![true; flat.len()],
            stop,
            window,
            cx,
        );
        let handles: Vec<FocusHandle> = (0..flat.len()).map(|index| roving.handle(index)).collect();
        let on_select = self.on_select.clone();

        let on_key = {
            let (handles, ids, centers, pairs) =
                (handles.clone(), ids.clone(), centers.clone(), pairs.clone());
            let (current, on_select, selected) =
                (current.clone(), on_select.clone(), selected.clone());
            let flat_ids: Vec<SharedString> = flat.iter().map(|node| node.id.clone()).collect();

            move |event: &gpui::KeyDownEvent, window: &mut Window, cx: &mut App| {
                let key = event.keystroke.key.as_str();

                if key == "escape" {
                    if let (Some(_), Some(handler)) = (&selected, &on_select) {
                        cx.stop_propagation();
                        handler(None, window, cx);
                    }

                    return;
                }

                if event.keystroke.modifiers.modified() {
                    return;
                }

                let Some(index) = handles.iter().position(|handle| handle.is_focused(window))
                else {
                    return;
                };
                let Some(target) = key_to_target(key, index, &ids, &centers, &pairs) else {
                    return;
                };

                cx.stop_propagation();
                *current.borrow_mut() = Some(flat_ids[target].clone());
                window.focus(&handles[target], cx);
            }
        };

        let moving = !cx.reduce_motion();
        let lines: Vec<Line> = self
            .edges
            .iter()
            .enumerate()
            .map(|(index, edge)| {
                let is_dim = path
                    .as_ref()
                    .is_some_and(|path| !path.edges.contains(&index));
                let color = tone_color(edge.tone, &colors);

                Line {
                    from: edge.from.clone(),
                    to: edge.to.clone(),
                    animated: edge.animated && edge.style == FlowEdgeStyle::Solid && moving,
                    color,
                    is_dim,
                    pattern: edge.style.pattern(),
                }
            })
            .collect();
        let has_motion = lines.iter().any(|line| line.animated);
        let still = self.still;
        let measured = centers.clone();
        let glows = memo::<HashMap<(SharedString, SharedString), Glow>>(
            (self.id.clone(), "edge-fade"),
            window,
            cx,
        );
        let edge_layer = canvas(
            |_, _, _| {},
            move |bounds, _, window, cx| {
                let mut pen = Pen::new(bounds, window, cx);
                let nodes = measured.borrow();
                let phase = if still {
                    0.0
                } else {
                    started.elapsed().as_secs_f32() / MARCH_SECONDS % 1.0 * MARCH_PERIOD
                };

                let mut glows = glows.borrow_mut();

                glows.retain(|(from, to), _| {
                    lines
                        .iter()
                        .any(|line| &line.from == from && &line.to == to)
                });

                for line in &lines {
                    let glow = glows
                        .entry((line.from.clone(), line.to.clone()))
                        .or_default();
                    let color = glow.colour(
                        line.is_dim,
                        line.color,
                        faded(line.color, 0.15),
                        pen.window,
                        pen.cx,
                    );
                    let (Some(from), Some(to)) =
                        (nodes.get(line.from.as_ref()), nodes.get(line.to.as_ref()))
                    else {
                        continue;
                    };
                    let local = |value: Pixels, origin: Pixels| f32::from(value - origin);
                    let (x1, y1) = (
                        local(from.right(), bounds.origin.x),
                        local(from.center().y, bounds.origin.y),
                    );
                    let (x2, y2) = (
                        local(to.left(), bounds.origin.x),
                        local(to.center().y, bounds.origin.y),
                    );
                    let points = sample(curve(x1, y1, x2, y2), 32);

                    pen.pattern(&points, 1.5, color, line.pattern);

                    if line.animated {
                        for piece in marching(&points, MARCH_PERIOD, 2.0, phase) {
                            pen.pattern(&piece, 3.5, faded(color, 0.5), &[]);
                        }
                    }
                }

                if has_motion && !still {
                    pen.window.request_animation_frame();
                }
            },
        )
        .absolute()
        .top_0()
        .left_0()
        .size_full();

        let mut columns = div().relative().flex().justify_between().gap(px(40.0));

        for (index, column) in self.columns.iter().enumerate() {
            let mut body = div()
                .flex()
                .flex_1()
                .flex_col()
                .gap(tokens::SPACE_2)
                .when(column.align == FlowAlign::Center, |body| {
                    body.justify_center()
                });

            for node in &by_column[index] {
                let flat_index = position(&node.id).unwrap_or(0);
                let focus = handles[flat_index].clone();
                let is_on = selected.as_ref() == Some(&node.id);
                let is_dim = path
                    .as_ref()
                    .is_some_and(|path| !path.nodes.contains(node.id.as_ref()));
                let has_ring = shows_focus(&focus, true, window, cx);
                let feeders: Vec<&str> = self
                    .edges
                    .iter()
                    .filter(|edge| edge.to == node.id)
                    .filter_map(|edge| flat.iter().find(|item| item.id == edge.from))
                    .map(|item| item.title.as_ref())
                    .collect();
                let consumers: Vec<&str> = self
                    .edges
                    .iter()
                    .filter(|edge| edge.from == node.id)
                    .filter_map(|edge| flat.iter().find(|item| item.id == edge.to))
                    .map(|item| item.title.as_ref())
                    .collect();
                let announcement = is_on.then(|| {
                    let heading = cx.text_with(
                        Text::FlowSelectedIn,
                        &[("title", &node.title), ("column", &column.label)],
                    );
                    let fed = if feeders.is_empty() {
                        cx.text(Text::FlowNoInputs)
                    } else {
                        cx.text_with(Text::FlowFedBy, &[("list", &feeders.join(", "))])
                    };
                    let feeds = if consumers.is_empty() {
                        cx.text(Text::FlowNoOutputs)
                    } else {
                        cx.text_with(Text::FlowFeeds, &[("list", &consumers.join(", "))])
                    };

                    SharedString::from(format!("{heading} {fed} {feeds}"))
                });
                let probe = {
                    let (centers, id) = (centers.clone(), node.id.to_string());

                    canvas(
                        move |bounds, _, _| {
                            centers.borrow_mut().insert(id, bounds);
                        },
                        |_, _, _, _| {},
                    )
                    .absolute()
                    .top_0()
                    .left_0()
                    .size_full()
                };
                let (hover, ink, muted) = (colors.surface_hover, colors.ink, colors.ink_muted);
                let node_id_key = (self.id.clone(), node.id.to_string());
                let fade = Fade::keyed(
                    node_id_key.clone(),
                    usize::from(is_on) + 2 * usize::from(is_dim),
                    window,
                    cx,
                );
                let rest = Tint {
                    background: colors.bg,
                    border: if is_on { ink } else { colors.line_strong },
                    text: ink,
                };
                let tint = fade.shown([
                    rest,
                    Tint {
                        background: hover,
                        ..rest
                    },
                    Tint {
                        background: hover,
                        ..rest
                    },
                ]);
                let opacity = fade.opacity([if is_dim { 0.4 } else { 1.0 }; 3]);
                let subtitle_color = match node.tone {
                    FlowTone::Success | FlowTone::Warning | FlowTone::Danger => {
                        tone_color(node.tone, &colors)
                    }
                    _ => colors.ink_muted,
                };
                let (click_current, click_flag, click_handler) =
                    (current.clone(), clicked.clone(), on_select.clone());
                let (node_id, click_focus) = (node.id.clone(), focus.clone());

                body = body.child(
                    fade.track(div().id(node_id_key))
                        .role(Role::Button)
                        .aria_label(node.title.clone())
                        .aria_toggled(if is_on {
                            accesskit::Toggled::True
                        } else {
                            accesskit::Toggled::False
                        })
                        .when_some(announcement, |item, text| item.aria_description(text))
                        .track_focus(&focus)
                        .relative()
                        .flex()
                        .items_center()
                        .gap(tokens::SPACE_2)
                        .w_full()
                        .min_h(px(48.0))
                        .px(tokens::SPACE_3)
                        .py(tokens::SPACE_2)
                        .border_1()
                        .border_color(tint.border)
                        .bg(tint.background)
                        .text_color(tint.text)
                        .font_family(tokens::FONT_SANS)
                        .cursor(CursorStyle::PointingHand)
                        .when(opacity < 1.0, |item| item.opacity(opacity))
                        .on_mouse_down(gpui::MouseButton::Left, move |_, window, cx| {
                            window.focus(&click_focus, cx);
                        })
                        .on_click(move |_, window, cx| {
                            *click_flag.borrow_mut() = true;
                            *click_current.borrow_mut() = Some(node_id.clone());

                            if let Some(handler) = &click_handler {
                                handler((!is_on).then_some(node_id.as_ref()), window, cx);
                            }
                        })
                        .child(probe)
                        .when(is_on, |item| {
                            item.child(div().absolute().inset_0().border_1().border_color(ink))
                        })
                        .children(node.icon.map(|icon| {
                            div()
                                .flex_none()
                                .text_color(muted)
                                .child(Icon::new(icon).size(px(20.0)))
                        }))
                        .child(
                            div()
                                .flex()
                                .flex_col()
                                .min_w_0()
                                .child(
                                    div()
                                        .overflow_hidden()
                                        .text_ellipsis()
                                        .whitespace_nowrap()
                                        .text_color(if node.tone == FlowTone::Muted {
                                            muted
                                        } else {
                                            ink
                                        })
                                        .text_size(px(13.0))
                                        .line_height(px(18.0))
                                        .font_weight(FontWeight::MEDIUM)
                                        .child(node.title.clone()),
                                )
                                .children(node.subtitle.clone().map(|subtitle| {
                                    div()
                                        .overflow_hidden()
                                        .text_ellipsis()
                                        .whitespace_nowrap()
                                        .text_color(subtitle_color)
                                        .font_family(tokens::FONT_MONO)
                                        .text_size(px(12.0))
                                        .line_height(px(16.0))
                                        .child(subtitle)
                                })),
                        )
                        .when(has_ring, |item| item.child(focus_ring(px(1.0), cx))),
                );
            }

            columns = columns.child(
                div()
                    .id((self.id.clone(), format!("column-{index}")))
                    .role(Role::Group)
                    .aria_label(column.label.clone())
                    .flex()
                    .flex_1()
                    .flex_col()
                    .flex_basis(px(0.0))
                    .min_w_0()
                    .max_w(px(240.0))
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .gap(tokens::SPACE_2)
                            .h(px(24.0))
                            .mb(tokens::SPACE_2)
                            .text_color(colors.ink_muted)
                            .text_size(px(12.0))
                            .line_height(px(16.0))
                            .children(column.icon.map(|icon| Icon::new(icon).size(px(16.0))))
                            .child(column.label.clone()),
                    )
                    .child(body),
            );
        }

        let min_width =
            self.columns.len() as f32 * 160.0 + self.columns.len().saturating_sub(1) as f32 * 40.0;
        let (empty_current, empty_handler) = (current.clone(), on_select.clone());
        let inner = div()
            .id((self.id.clone(), "inner"))
            .relative()
            .w_full()
            .min_w(px(min_width))
            .p(tokens::SPACE_4)
            .on_click(move |_, window, cx| {
                if std::mem::take(&mut *clicked.borrow_mut()) || selected.is_none() {
                    return;
                }

                *empty_current.borrow_mut() = None;

                if let Some(handler) = &empty_handler {
                    handler(None, window, cx);
                }
            })
            .child(edge_layer)
            .child(columns);
        let has_header =
            self.title.is_some() || self.description.is_some() || self.actions.is_some();
        let label = self
            .title
            .clone()
            .or(self.label.clone())
            .unwrap_or_else(|| cx.text(Text::FlowLabel));
        let (text_size, line_height) = (density.text_size(), density.line_height());

        div()
            .id(self.id.clone())
            .role(Role::Region)
            .aria_label(label)
            .flex()
            .flex_col()
            .min_w_0()
            .border_1()
            .border_color(colors.line)
            .bg(colors.bg)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(text_size)
            .on_key_down(on_key)
            .when(has_header, |graph| {
                graph.child(
                    div()
                        .flex()
                        .items_start()
                        .justify_between()
                        .gap(tokens::SPACE_3)
                        .px(tokens::SPACE_4)
                        .py(tokens::SPACE_3)
                        .border_b_1()
                        .border_color(colors.line)
                        .child(
                            div()
                                .min_w_0()
                                .children(self.title.map(|title| {
                                    div()
                                        .font_weight(FontWeight::SEMIBOLD)
                                        .text_size(text_size + px(1.0))
                                        .line_height(line_height)
                                        .child(title)
                                }))
                                .children(self.description.map(|description| {
                                    div()
                                        .mt(px(2.0))
                                        .text_color(colors.ink_muted)
                                        .text_size(text_size - px(1.0))
                                        .line_height(line_height - px(2.0))
                                        .child(description)
                                })),
                        )
                        .children(self.actions),
                )
            })
            .child(
                div()
                    .id((self.id.clone(), "scroll"))
                    .overflow_x_scroll()
                    .child(inner),
            )
            .when(!self.legend.is_empty(), |graph| {
                graph.child(
                    div()
                        .flex()
                        .flex_wrap()
                        .gap_x(tokens::SPACE_6)
                        .gap_y(tokens::SPACE_2)
                        .px(tokens::SPACE_4)
                        .py(tokens::SPACE_3)
                        .border_t_1()
                        .border_color(colors.line)
                        .text_color(colors.ink_muted)
                        .text_size(px(12.0))
                        .line_height(px(16.0))
                        .children(self.legend.iter().map(|item| {
                            let (color, pattern) =
                                (tone_color(item.tone, &colors), item.style.pattern());

                            div()
                                .flex()
                                .items_center()
                                .gap(tokens::SPACE_2)
                                .child(
                                    canvas(
                                        |_, _, _| {},
                                        move |bounds, _, window, cx| {
                                            Pen::new(bounds, window, cx).pattern(
                                                &[(0.0, 4.0), (28.0, 4.0)],
                                                1.5,
                                                color,
                                                pattern,
                                            );
                                        },
                                    )
                                    .flex_none()
                                    .w(px(28.0))
                                    .h(px(8.0)),
                                )
                                .child(item.label.clone())
                        })),
                )
            })
    }
}
