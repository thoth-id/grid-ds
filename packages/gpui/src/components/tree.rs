use super::icon::Icon;
use crate::core::lists::{TreeLike, TreeRow, tree_flat};
use crate::icon_name::IconName;
use crate::shared::{Fade, Tint, scrollbar};
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, CursorStyle, ElementId, FontWeight, IntoElement, MouseButton, Pixels,
    RenderOnce, Role, ScrollStrategy, SharedString, UniformListScrollHandle, Window, div,
    prelude::*, px, transparent_black, uniform_list,
};
use gpui_base::ScrollbarAxis;
use std::rc::Rc;
use std::time::{Duration, Instant};

type ExpandedHandler = Rc<dyn Fn(&[SharedString], &mut Window, &mut App)>;
type SelectHandler = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;
type LabelFn = Rc<dyn Fn(&TreeNode, &mut Window, &mut App) -> AnyElement>;

const TYPE_AHEAD: Duration = Duration::from_millis(600);

/// A node of a [`Tree`]. A node with children is a folder, even when it has none yet.
#[derive(Clone, Debug)]
pub struct TreeNode {
    id: SharedString,
    children: Option<Rc<[Self]>>,
    disabled: bool,
    icon: Option<IconName>,
    label: SharedString,
}

impl TreeNode {
    /// `id` must be stable and unique in the tree, such as a file path.
    pub fn new(id: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            children: None,
            disabled: false,
            icon: None,
            label: label.into(),
        }
    }

    /// Makes the node a folder, also with no children.
    pub fn children(mut self, children: impl IntoIterator<Item = Self>) -> Self {
        self.children = Some(children.into_iter().collect::<Vec<_>>().into());
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Replaces the icon of its kind.
    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }
}

impl TreeLike for TreeNode {
    fn id(&self) -> &str {
        &self.id
    }

    fn children(&self) -> Option<&[Self]> {
        self.children.as_deref()
    }
}

struct Row {
    id: SharedString,
    disabled: bool,
    folder: bool,
    icon: IconName,
    label: SharedString,
    node: TreeNode,
    level: usize,
    open: bool,
    parent: Option<usize>,
    position: usize,
    size: usize,
}

#[derive(Default)]
struct State {
    expanded: Vec<SharedString>,
    focus_id: Option<SharedString>,
    selected: Option<SharedString>,
    ahead: Option<(Instant, String)>,
}

/// File and folder tree with expand, collapse and one selected node. It has no border: wrap it
/// in a box. Only the rows in view are drawn, so it stays fast with thousands of nodes.
///
/// Up and Down move, Right opens a folder or enters it, Left closes it or goes to the parent,
/// Home and End jump, Enter or Space selects, `*` opens all siblings and typing letters jumps to
/// a match. The tree is one tab stop.
#[derive(IntoElement)]
pub struct Tree {
    id: ElementId,
    default_expanded: Vec<SharedString>,
    default_selected: Option<SharedString>,
    expanded: Option<Vec<SharedString>>,
    file_icon: IconName,
    folder_icon: IconName,
    items: Rc<[TreeNode]>,
    label: Option<SharedString>,
    max_height: Option<Pixels>,
    on_expanded_change: Option<ExpandedHandler>,
    on_select: Option<SelectHandler>,
    open_icon: IconName,
    render_label: Option<LabelFn>,
    selected: Option<Option<SharedString>>,
}

impl Tree {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            default_expanded: Vec::new(),
            default_selected: None,
            expanded: None,
            file_icon: IconName::Description,
            folder_icon: IconName::Folder,
            items: Rc::from([]),
            label: None,
            max_height: None,
            on_expanded_change: None,
            on_select: None,
            open_icon: IconName::FolderOpen,
            render_label: None,
            selected: None,
        }
    }

    /// The folders that are open at the start, when the tree keeps track of them itself.
    pub fn default_expanded(
        mut self,
        ids: impl IntoIterator<Item = impl Into<SharedString>>,
    ) -> Self {
        self.default_expanded = ids.into_iter().map(Into::into).collect();
        self
    }

    /// The selected node at the start, when the tree keeps track of it itself.
    pub fn default_selected(mut self, id: impl Into<SharedString>) -> Self {
        self.default_selected = Some(id.into());
        self
    }

    /// Sets the open folders, when the app owns them. Pair it with `on_expanded_change`.
    pub fn expanded(mut self, ids: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.expanded = Some(ids.into_iter().map(Into::into).collect());
        self
    }

    /// Default `Description`.
    pub fn file_icon(mut self, icon: IconName) -> Self {
        self.file_icon = icon;
        self
    }

    /// Default `Folder`. Open folders use it too, unless `open_icon` is set.
    pub fn folder_icon(mut self, icon: IconName) -> Self {
        self.folder_icon = icon;
        self.open_icon = icon;

        self
    }

    /// Pass an `Rc<[TreeNode]>` that the app keeps to avoid copying a large tree on each frame.
    pub fn items(mut self, items: impl Into<Rc<[TreeNode]>>) -> Self {
        self.items = items.into();
        self
    }

    /// Names the tree for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Scrolls inside this height. Without it the tree takes the height of its rows.
    pub fn max_height(mut self, height: Pixels) -> Self {
        self.max_height = Some(height);
        self
    }

    pub fn on_expanded_change(
        mut self,
        handler: impl Fn(&[SharedString], &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_expanded_change = Some(Rc::new(handler));
        self
    }

    pub fn on_select(
        mut self,
        handler: impl Fn(&SharedString, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_select = Some(Rc::new(handler));
        self
    }

    /// Default `FolderOpen`.
    pub fn open_icon(mut self, icon: IconName) -> Self {
        self.open_icon = icon;
        self
    }

    /// Draws the text of a row yourself. It is called for the rows in view only.
    pub fn render_label(
        mut self,
        render: impl Fn(&TreeNode, &mut Window, &mut App) -> AnyElement + 'static,
    ) -> Self {
        self.render_label = Some(Rc::new(render));
        self
    }

    /// Sets the selected node, when the app owns it. Pair it with `on_select`.
    pub fn selected(mut self, id: Option<impl Into<SharedString>>) -> Self {
        self.selected = Some(id.map(Into::into));
        self
    }
}

/// Returns the ids of the folders that share the level and parent of the row at `index`.
fn sibling_folders(rows: &[Row], index: usize) -> Vec<SharedString> {
    let row = &rows[index];

    rows.iter()
        .filter(|other| other.folder && other.level == row.level && other.parent == row.parent)
        .map(|other| other.id.clone())
        .collect()
}

impl RenderOnce for Tree {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let state = window.use_keyed_state((self.id.clone(), "state"), cx, |_, _| None::<State>);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let scroll = window
            .use_keyed_state((self.id.clone(), "scroll"), cx, |_, _| {
                UniformListScrollHandle::new()
            })
            .read(cx)
            .clone();

        state.update(cx, |state, _| {
            state.get_or_insert_with(|| State {
                expanded: self.default_expanded.clone(),
                selected: self.default_selected.clone(),
                ..State::default()
            });
        });

        let (own_expanded, own_selected, focus_id) = {
            let state = state.read(cx).as_ref().expect("the state is made above");

            (
                state.expanded.clone(),
                state.selected.clone(),
                state.focus_id.clone(),
            )
        };
        let expanded = self.expanded.clone().unwrap_or(own_expanded);
        let selected = self.selected.clone().unwrap_or(own_selected);
        let (open_icon, folder_icon, file_icon) =
            (self.open_icon, self.folder_icon, self.file_icon);
        let rows: Rc<Vec<Row>> = Rc::new(
            tree_flat(&self.items, &expanded)
                .into_iter()
                .map(|row: TreeRow<TreeNode>| Row {
                    id: row.node.id.clone(),
                    disabled: row.node.disabled,
                    folder: row.folder,
                    icon: row.node.icon.unwrap_or(if !row.folder {
                        file_icon
                    } else if row.open {
                        open_icon
                    } else {
                        folder_icon
                    }),
                    label: row.node.label.clone(),
                    node: row.node.clone(),
                    level: row.level,
                    open: row.open,
                    parent: row.parent,
                    position: row.position,
                    size: row.size,
                })
                .collect(),
        );
        let position_of = |id: &Option<SharedString>| {
            id.as_ref()
                .and_then(|id| rows.iter().position(|row| &row.id == id))
        };
        let current = position_of(&focus_id)
            .or_else(|| position_of(&selected))
            .unwrap_or(0);
        let tree_is_focused = focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let set_open = {
            let (state, on_change, own) = (
                state.clone(),
                self.on_expanded_change.clone(),
                self.expanded.clone(),
            );

            Rc::new(
                move |next: Vec<SharedString>, window: &mut Window, cx: &mut App| {
                    if own.is_none() {
                        state.update(cx, |state, cx| {
                            if let Some(state) = state {
                                state.expanded = next.clone();
                            }
                            cx.notify();
                        });
                    }

                    if let Some(handler) = &on_change {
                        handler(&next, window, cx);
                    }
                },
            )
        };
        let pick = {
            let (state, on_select, own) =
                (state.clone(), self.on_select.clone(), self.selected.clone());

            Rc::new(
                move |id: &SharedString, window: &mut Window, cx: &mut App| {
                    if own.is_none() {
                        state.update(cx, |state, cx| {
                            if let Some(state) = state {
                                state.selected = Some(id.clone());
                            }
                            cx.notify();
                        });
                    }

                    if let Some(handler) = &on_select {
                        handler(id, window, cx);
                    }
                },
            )
        };
        let focus_row = {
            let (state, scroll) = (state.clone(), scroll.clone());

            Rc::new(move |index: usize, id: SharedString, cx: &mut App| {
                scroll.scroll_to_item(index, ScrollStrategy::Nearest);
                state.update(cx, |state, cx| {
                    if let Some(state) = state {
                        state.focus_id = Some(id);
                    }
                    cx.notify();
                });
            })
        };
        let toggle = {
            let (expanded, set_open) = (expanded.clone(), set_open.clone());

            Rc::new(
                move |id: &SharedString, should_open: bool, window: &mut Window, cx: &mut App| {
                    let is_open = expanded.contains(id);

                    if is_open == should_open {
                        return;
                    }

                    let mut next: Vec<SharedString> = expanded
                        .iter()
                        .filter(|other| *other != id)
                        .cloned()
                        .collect();

                    if should_open {
                        next.push(id.clone());
                    }

                    set_open(next, window, cx);
                },
            )
        };

        let on_key_down = {
            let rows = rows.clone();
            let (state, pick, focus_row, toggle, set_open) = (
                state.clone(),
                pick.clone(),
                focus_row.clone(),
                toggle.clone(),
                set_open.clone(),
            );
            let expanded = expanded.clone();

            move |event: &gpui::KeyDownEvent, window: &mut Window, cx: &mut App| {
                let Some(row) = rows.get(current) else {
                    return;
                };
                let key = event.keystroke.key.as_str();
                let modifiers = event.keystroke.modifiers;
                let go = |index: usize, cx: &mut App| focus_row(index, rows[index].id.clone(), cx);

                match key {
                    "down" => go((current + 1).min(rows.len() - 1), cx),
                    "up" => go(current.saturating_sub(1), cx),
                    "home" => go(0, cx),
                    "end" => go(rows.len() - 1, cx),
                    "right" => {
                        if !row.folder {
                            return;
                        }

                        if !row.open {
                            toggle(&row.id, true, window, cx);
                        } else if rows
                            .get(current + 1)
                            .is_some_and(|next| next.parent == Some(current))
                        {
                            go(current + 1, cx);
                        }
                    }
                    "left" => {
                        if row.folder && row.open {
                            toggle(&row.id, false, window, cx);
                        } else if let Some(parent) = row.parent {
                            go(parent, cx);
                        }
                    }
                    "enter" | "space" => {
                        if !row.disabled {
                            pick(&row.id, window, cx);

                            if row.folder {
                                toggle(&row.id, !row.open, window, cx);
                            }
                        }
                    }
                    _ => {
                        let Some(text) = event.keystroke.key_char.as_deref() else {
                            return;
                        };

                        if modifiers.control || modifiers.platform || modifiers.alt {
                            return;
                        }

                        if text == "*" {
                            let mut next = expanded.clone();

                            for id in sibling_folders(&rows, current) {
                                if !next.contains(&id) {
                                    next.push(id);
                                }
                            }

                            set_open(next, window, cx);
                        } else if text.chars().count() == 1 {
                            let now = Instant::now();
                            let mut query = String::new();
                            let mut is_first = true;

                            state.update(cx, |state, _| {
                                let Some(state) = state else { return };

                                match state.ahead.take() {
                                    Some((at, typed)) if now.duration_since(at) <= TYPE_AHEAD => {
                                        query = typed;
                                        is_first = false;
                                    }
                                    _ => {}
                                }

                                query.push_str(&text.to_lowercase());
                                state.ahead = Some((now, query.clone()));
                            });

                            let start = if is_first { current + 1 } else { current };
                            let hit = (0..rows.len())
                                .map(|offset| (start + offset) % rows.len())
                                .find(|&index| {
                                    rows[index].label.to_lowercase().starts_with(&query)
                                });

                            if let Some(index) = hit {
                                go(index, cx);
                            }
                        } else {
                            return;
                        }
                    }
                }

                cx.stop_propagation();
            }
        };

        let count = rows.len();
        let content_height = cx.theme().density.control_height() * count as f32;
        let list_height = self
            .max_height
            .map_or(content_height, |max| content_height.min(max));
        let items = {
            let rows = rows.clone();
            let (state, focus, selected) = (state.clone(), focus.clone(), selected.clone());
            let (toggle, pick) = (toggle.clone(), pick.clone());
            let id = self.id.clone();
            let render_label = self.render_label.clone();

            uniform_list((id.clone(), "rows"), count, move |range, window, cx| {
                let theme = cx.theme().clone();
                let colors = &theme.colors;
                let density = theme.density;

                range
                    .map(|index| {
                        let row = &rows[index];
                        let is_selected = selected.as_ref() == Some(&row.id);
                        let (is_current, is_focused) = (index == current, tree_is_focused);
                        let (state, focus, toggle, pick) =
                            (state.clone(), focus.clone(), toggle.clone(), pick.clone());
                        let (row_id, disabled, folder, open) =
                            (row.id.clone(), row.disabled, row.folder, row.open);
                        let caret_state = (
                            state.clone(),
                            focus.clone(),
                            toggle.clone(),
                            row.id.clone(),
                            row.open,
                        );
                        let fade = Fade::new((id.clone(), format!("fade-{row_id}")), window, cx);
                        let text = if disabled {
                            colors.ink_subtle
                        } else {
                            colors.ink
                        };
                        let rest = Tint {
                            background: if is_selected {
                                colors.surface_pressed
                            } else {
                                transparent_black()
                            },
                            border: transparent_black(),
                            text,
                        };
                        let hovered = if is_selected || disabled {
                            rest
                        } else {
                            Tint {
                                background: colors.surface_hover,
                                ..rest
                            }
                        };

                        let item =
                            div()
                                .id((id.clone(), index.to_string()))
                                .role(Role::TreeItem)
                                .aria_label(row.label.clone())
                                .aria_level(row.level + 1)
                                .aria_position_in_set(row.position)
                                .aria_size_of_set(row.size)
                                .aria_selected(is_selected)
                                .when(row.folder, |item| item.aria_expanded(row.open))
                                .relative()
                                .flex()
                                .flex_none()
                                .items_center()
                                .gap(tokens::SPACE_2)
                                .w_full()
                                .h(density.control_height())
                                .pl(tokens::SPACE_2 + px(16.0) * row.level as f32)
                                .pr(density.control_padding())
                                .text_size(density.text_size())
                                .line_height(px(20.0))
                                .font_family(tokens::FONT_SANS)
                                .when(is_selected, |item| item.font_weight(FontWeight::MEDIUM))
                                .when(disabled, |item| {
                                    item.cursor(CursorStyle::OperationNotAllowed)
                                })
                                .when(!disabled, |item| fade.track(item).cursor_pointer())
                                .on_click(move |_, window, cx| {
                                    focus.focus(window, cx);
                                    state.update(cx, |state, cx| {
                                        if let Some(state) = state {
                                            state.focus_id = Some(row_id.clone());
                                        }
                                        cx.notify();
                                    });

                                    if disabled {
                                        return;
                                    }

                                    pick(&row_id, window, cx);

                                    if folder {
                                        toggle(&row_id, !open, window, cx);
                                    }
                                })
                                .child(
                                    div()
                                        .id((id.clone(), format!("caret-{index}")))
                                        .flex()
                                        .flex_none()
                                        .items_center()
                                        .justify_center()
                                        .size(px(20.0))
                                        .ml(px(-2.0))
                                        .text_color(colors.ink_muted)
                                        .when(row.folder, |caret| {
                                            let (state, focus, toggle, id, open) = caret_state;

                                            caret
                                                .on_mouse_down(MouseButton::Left, |_, _, cx| {
                                                    cx.stop_propagation();
                                                })
                                                .on_click(move |_, window, cx| {
                                                    cx.stop_propagation();
                                                    focus.focus(window, cx);
                                                    state.update(cx, |state, cx| {
                                                        if let Some(state) = state {
                                                            state.focus_id = Some(id.clone());
                                                        }
                                                        cx.notify();
                                                    });
                                                    toggle(&id, !open, window, cx);
                                                })
                                                .child(
                                                    Icon::new(if open {
                                                        IconName::ArrowDropDown
                                                    } else {
                                                        IconName::ArrowRight
                                                    })
                                                    .size(px(20.0)),
                                                )
                                        }),
                                )
                                .child(
                                    div()
                                        .text_color(colors.ink_muted)
                                        .child(Icon::new(row.icon)),
                                )
                                .child(div().flex_1().min_w_0().truncate().child(
                                    match &render_label {
                                        Some(render) => render(&row.node, window, cx),
                                        None => row.label.clone().into_any_element(),
                                    },
                                ))
                                .when(is_current && is_focused, |item| {
                                    item.child(
                                        div()
                                            .absolute()
                                            .inset_0()
                                            .border_2()
                                            .border_color(colors.focus),
                                    )
                                });

                        fade.tint(item, [rest, hovered, hovered]).into_any_element()
                    })
                    .collect::<Vec<AnyElement>>()
            })
            .track_scroll(&scroll)
            .w_full()
            .h(list_height)
        };
        let bar = scrollbar(&scroll, ScrollbarAxis::Vertical, cx);

        div()
            .id(self.id)
            .role(Role::Tree)
            .when_some(self.label, |tree, label| tree.aria_label(label))
            .relative()
            .flex()
            .flex_col()
            .track_focus(&focus.tab_stop(true))
            .on_key_down(on_key_down)
            .child(items)
            .child(bar)
    }
}
