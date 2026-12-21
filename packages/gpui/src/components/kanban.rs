use super::Tone;
use super::badge::Badge;
use super::sortable::{
    Grab, drag_scroll, follow, ghost, grip, grip_handle, scroll_by, slot_marker,
};
use crate::core::lists::{CardSlot, KanbanDrag, kanban_neighbor, kanban_view};
use crate::icon_name::IconName;
use crate::shared::{cell_ring, tabular};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, Bounds, CursorStyle, Edges, ElementId, FocusHandle, FontWeight, IntoElement,
    KeyDownEvent, MouseButton, MouseDownEvent, Pixels, RenderOnce, Role, ScrollHandle,
    SharedString, Window, canvas, div, prelude::*, px,
};
use std::cell::RefCell;
use std::collections::HashMap;
use std::rc::Rc;

type ColumnsHandler<T> = Rc<dyn Fn(Vec<KanbanColumn<T>>, KanbanMove, &mut Window, &mut App)>;
type CardBounds = Rc<RefCell<HashMap<SharedString, Bounds<Pixels>>>>;
type ColumnBounds = Rc<RefCell<Vec<Bounds<Pixels>>>>;

/// The least width of a column.
const COLUMN_WIDTH: f32 = 200.0;

/// A column of a [`Kanban`] board.
#[derive(Clone, Debug)]
pub struct KanbanColumn<T> {
    pub id: SharedString,
    pub title: SharedString,
    /// The header shows `count / limit`, as a warning past it. It does not block drops.
    pub limit: Option<usize>,
    pub items: Vec<T>,
}

impl<T> KanbanColumn<T> {
    pub fn new(id: impl Into<SharedString>, title: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            title: title.into(),
            limit: None,
            items: Vec::new(),
        }
    }

    pub fn limit(mut self, limit: usize) -> Self {
        self.limit = Some(limit);
        self
    }

    pub fn items(mut self, items: impl IntoIterator<Item = T>) -> Self {
        self.items = items.into_iter().collect();
        self
    }
}

/// Where a card was or is, with the id of its column.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct KanbanPosition {
    pub column: SharedString,
    pub index: usize,
}

/// What `on_columns_change` reports next to the new columns.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct KanbanMove {
    pub item_id: SharedString,
    pub from: KanbanPosition,
    pub to: KanbanPosition,
}

#[derive(Clone, Copy, PartialEq)]
enum Lift {
    Keyboard,
    Pointer(Grab),
}

#[derive(Clone, PartialEq)]
struct Drag {
    key: SharedString,
    lift: Lift,
    place: KanbanDrag,
}

#[derive(Default)]
struct State {
    cards: CardBounds,
    columns: ColumnBounds,
    drag: Option<Drag>,
    message: Option<(SharedString, SharedString)>,
    scroll: ScrollHandle,
    /// The card that holds the Tab stop and where it was, for when it disappears.
    stop: Option<(SharedString, CardSlot)>,
    view: Rc<RefCell<Vec<Vec<SharedString>>>>,
}

/// Columns of cards that move by drag and drop or with the keyboard, inside a column and between
/// columns.
///
/// The app owns the columns: pass them with `columns` and save them from `on_columns_change`.
/// The board is one Tab stop, on the last focused card (or its grip with `handle`). Up, Down,
/// Left, Right, Home and End move focus between cards. Press Space to pick a card up, Up and Down
/// to move it in its column, Left and Right to move it to the same position in the next column,
/// Space to drop it and Escape to cancel. The new position goes into the accessible name of the card, as there
/// is no live region to announce it.
#[derive(IntoElement)]
pub struct Kanban<T: Clone + 'static> {
    id: ElementId,
    card_label: Option<Rc<dyn Fn(&T) -> SharedString>>,
    columns: Rc<[KanbanColumn<T>]>,
    disabled: bool,
    footer: Option<Rc<dyn Fn(&KanbanColumn<T>, &mut Window, &mut App) -> AnyElement>>,
    handle: bool,
    item_id: Rc<dyn Fn(&T) -> SharedString>,
    max_height: Option<Pixels>,
    on_columns_change: Option<ColumnsHandler<T>>,
    render_card: Option<Rc<dyn Fn(&T, &mut Window, &mut App) -> AnyElement>>,
}

impl<T: Clone + 'static> Kanban<T> {
    /// `item_id` must give each card an id that is unique on the board and stays the same when it
    /// moves.
    pub fn new(id: impl Into<ElementId>, item_id: impl Fn(&T) -> SharedString + 'static) -> Self {
        Self {
            id: id.into(),
            card_label: None,
            columns: Rc::from([]),
            disabled: false,
            footer: None,
            handle: false,
            item_id: Rc::new(item_id),
            max_height: None,
            on_columns_change: None,
            render_card: None,
        }
    }

    /// Sets the name of a card for screen readers. Default: its id.
    pub fn card_label(mut self, card_label: impl Fn(&T) -> SharedString + 'static) -> Self {
        self.card_label = Some(Rc::new(card_label));
        self
    }

    pub fn columns(mut self, columns: impl Into<Rc<[KanbanColumn<T>]>>) -> Self {
        self.columns = columns.into();
        self
    }

    /// Turns dragging off.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Content under the cards of a column, such as an "Add card" button.
    pub fn footer(
        mut self,
        footer: impl Fn(&KanbanColumn<T>, &mut Window, &mut App) -> AnyElement + 'static,
    ) -> Self {
        self.footer = Some(Rc::new(footer));
        self
    }

    /// Drag only by the grip on the left. Use it when cards have buttons or links.
    pub fn handle(mut self, handle: bool) -> Self {
        self.handle = handle;
        self
    }

    /// Limits the height of the board, which then scrolls. A drag near the edges of the board
    /// scrolls it by itself, sideways too, so a card can reach what is out of view.
    pub fn max_height(mut self, max_height: Pixels) -> Self {
        self.max_height = Some(max_height);
        self
    }

    /// Gets the new columns and the move that made them, as soon as a card is dropped in another
    /// place.
    pub fn on_columns_change(
        mut self,
        handler: impl Fn(Vec<KanbanColumn<T>>, KanbanMove, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_columns_change = Some(Rc::new(handler));
        self
    }

    pub fn render_card(
        mut self,
        render: impl Fn(&T, &mut Window, &mut App) -> AnyElement + 'static,
    ) -> Self {
        self.render_card = Some(Rc::new(render));
        self
    }
}

fn card_focus(
    board: &ElementId,
    key: &SharedString,
    window: &mut Window,
    cx: &mut App,
) -> FocusHandle {
    window
        .use_keyed_state((board.clone(), format!("focus-{key}")), cx, |_, cx| {
            cx.focus_handle()
        })
        .read(cx)
        .clone()
}

/// The card that holds the Tab stop when the one at `last` is gone: the one at the same index in
/// the nearest column with cards, or the last one if that column is shorter.
fn nearest_stop(lengths: &[usize], last: CardSlot) -> Option<CardSlot> {
    let (nearest, length) = lengths
        .iter()
        .enumerate()
        .filter(|(_, length)| **length > 0)
        .min_by_key(|(column, _)| column.abs_diff(last.0))?;

    Some((nearest, last.1.min(length - 1)))
}

/// The index a card dropped at `y` in a column takes among `others`, the bounds of the other cards.
fn insertion_index(others: &[Bounds<Pixels>], y: Pixels) -> usize {
    others.iter().filter(|card| card.center().y < y).count()
}

/// The column nearest to `x`: the one it is over, else the closest by distance to its sides.
fn nearest_column(columns: &[Bounds<Pixels>], x: Pixels) -> usize {
    let distance = |column: &Bounds<Pixels>| {
        if x < column.left() {
            column.left() - x
        } else if x > column.right() {
            x - column.right()
        } else {
            px(0.0)
        }
    };

    columns
        .iter()
        .enumerate()
        .min_by(|(_, a), (_, b)| {
            distance(a)
                .partial_cmp(&distance(b))
                .unwrap_or(std::cmp::Ordering::Equal)
        })
        .map_or(0, |(index, _)| index)
}

/// Where a picked-up card goes for an arrow key: another column at the same position, or another
/// position in the same column. `None` when nothing changes. `view` has the lengths of the columns
/// as they show now.
fn keyboard_move(key: &str, place: KanbanDrag, view: &[usize]) -> Option<KanbanDrag> {
    let column_step: isize = match key {
        "left" => -1,
        "right" => 1,
        _ => 0,
    };
    let row_step: isize = match key {
        "up" => -1,
        "down" => 1,
        _ => 0,
    };

    if column_step == 0 && row_step == 0 {
        return None;
    }

    let column = (place.column as isize + column_step).clamp(0, view.len() as isize - 1) as usize;
    let same = column == place.column;
    let (size, target) = if same {
        (view[column] as isize - 1, place.over as isize + row_step)
    } else {
        (view[column] as isize, place.over.min(view[column]) as isize)
    };
    let over = target.clamp(0, size.max(0)) as usize;

    (!(same && over == place.over)).then_some(KanbanDrag {
        column,
        over,
        ..place
    })
}

impl<T: Clone + 'static> RenderOnce for Kanban<T> {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let state = window.use_keyed_state((self.id.clone(), "state"), cx, |_, _| State::default());
        let columns = self.columns.clone();
        let lengths: Vec<usize> = columns.iter().map(|column| column.items.len()).collect();
        let stored = state.read(cx).drag.clone();
        let drag = stored.clone().and_then(|drag| {
            let (from_column, from_index) =
                columns.iter().enumerate().find_map(|(c, column)| {
                    column
                        .items
                        .iter()
                        .position(|item| (self.item_id)(item) == drag.key)
                        .map(|index| (c, index))
                })?;
            let focus = window
                .use_keyed_state(
                    (self.id.clone(), format!("focus-{}", drag.key)),
                    cx,
                    |_, cx| cx.focus_handle(),
                )
                .read(cx)
                .clone();
            let lost_focus = drag.lift == Lift::Keyboard && !focus.is_focused(window);

            if self.disabled || drag.place.column >= columns.len() || lost_focus {
                return None;
            }

            Some(Drag {
                place: KanbanDrag {
                    from_column,
                    from_index,
                    ..drag.place
                },
                ..drag
            })
        });
        let message = state.read(cx).message.clone();

        if drag != stored {
            let current = drag.clone();

            state.update(cx, |state, _| state.drag = current);
        }

        let (cards, column_bounds, view_keys) = {
            let state = state.read(cx);
            (
                state.cards.clone(),
                state.columns.clone(),
                state.view.clone(),
            )
        };
        let view = kanban_view(&lengths, drag.as_ref().map(|drag| drag.place));
        let key_at = |(column, index): CardSlot| (self.item_id)(&columns[column].items[index]);

        *view_keys.borrow_mut() = view
            .iter()
            .map(|column| column.iter().map(|&slot| key_at(slot)).collect())
            .collect();
        column_bounds
            .borrow_mut()
            .resize(columns.len(), Bounds::default());

        let mut handles: HashMap<SharedString, FocusHandle> = HashMap::new();
        let stop_key = if self.disabled {
            None
        } else {
            let keys: Vec<Vec<SharedString>> = columns
                .iter()
                .map(|column| {
                    column
                        .items
                        .iter()
                        .map(|item| (self.item_id)(item))
                        .collect()
                })
                .collect();
            let mut focused = None;

            for (column, column_keys) in keys.iter().enumerate() {
                for (index, key) in column_keys.iter().enumerate() {
                    let handle = card_focus(&self.id, key, window, cx);

                    if handle.is_focused(window) {
                        focused = Some((key.clone(), (column, index)));
                    }

                    handles.insert(key.clone(), handle);
                }
            }

            let remembered = state.read(cx).stop.clone();
            let found = focused.or_else(|| {
                let (key, last) = remembered.clone()?;

                keys.iter()
                    .enumerate()
                    .find_map(|(column, column_keys)| {
                        column_keys
                            .iter()
                            .position(|other| *other == key)
                            .map(|index| (key.clone(), (column, index)))
                    })
                    .or_else(|| {
                        let slot = nearest_stop(&lengths, last)?;

                        Some((keys[slot.0][slot.1].clone(), slot))
                    })
            });
            let found = found.or_else(|| {
                let slot = nearest_stop(&lengths, (0, 0))?;

                Some((keys[slot.0][slot.1].clone(), slot))
            });

            if found != remembered {
                let current = found.clone();

                state.update(cx, |state, _| state.stop = current);
            }

            found.map(|(key, _)| key)
        };

        let handles = Rc::new(handles);

        let name_of = |slot: CardSlot| {
            let item = &columns[slot.0].items[slot.1];

            match &self.card_label {
                Some(label) => label(item),
                None => (self.item_id)(item),
            }
        };
        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);
        let pointer = drag.as_ref().and_then(|drag| match drag.lift {
            Lift::Pointer(grab) if grab.moved => Some(grab),
            _ => None,
        });

        let commit: Rc<dyn Fn(Drag, &mut Window, &mut App)> = {
            let columns = columns.clone();
            let handler = self.on_columns_change.clone();
            let state = state.clone();
            let item_id = self.item_id.clone();
            let label = self.card_label.clone();

            Rc::new(move |drag, window, cx| {
                let place = drag.place;
                let Some(item) = columns
                    .get(place.from_column)
                    .and_then(|column| column.items.get(place.from_index))
                    .filter(|_| place.column < columns.len())
                else {
                    state.update(cx, |state, cx| {
                        state.drag = None;
                        cx.notify();
                    });
                    return;
                };
                let name = match &label {
                    Some(label) => label(item),
                    None => item_id(item),
                }
                .to_string();
                let unchanged = place.column == place.from_column && place.over == place.from_index;
                let lengths: Vec<usize> = columns.iter().map(|column| column.items.len()).collect();
                let next_view = kanban_view(&lengths, Some(place));
                let message = if unchanged {
                    cx.text_with(Text::SortableDropped, &[("name", &name)])
                } else {
                    cx.text_with(
                        Text::KanbanMoved,
                        &[
                            ("name", &name),
                            ("column", &columns[place.column].title.to_string()),
                            ("pos", &(place.over + 1)),
                            ("n", &next_view[place.column].len()),
                        ],
                    )
                };

                state.update(cx, |state, cx| {
                    state.drag = None;
                    state.message = Some((drag.key.clone(), message));
                    cx.notify();
                });

                if unchanged {
                    return;
                }

                let next: Vec<KanbanColumn<T>> = columns
                    .iter()
                    .zip(&next_view)
                    .map(|(column, slots)| KanbanColumn {
                        items: slots
                            .iter()
                            .map(|&(c, i)| columns[c].items[i].clone())
                            .collect(),
                        ..column.clone()
                    })
                    .collect();
                let moved = KanbanMove {
                    item_id: drag.key.clone(),
                    from: KanbanPosition {
                        column: columns[place.from_column].id.clone(),
                        index: place.from_index,
                    },
                    to: KanbanPosition {
                        column: columns[place.column].id.clone(),
                        index: place.over,
                    },
                };

                if let Some(handler) = &handler {
                    handler(next, moved, window, cx);
                }
            })
        };

        let relocate: Rc<dyn Fn(&mut Drag, gpui::Point<Pixels>)> = {
            let (cards, column_bounds, view_keys) =
                (cards.clone(), column_bounds.clone(), view_keys.clone());

            Rc::new(move |drag, at| {
                let column = nearest_column(&column_bounds.borrow(), at.x);
                let bounds = cards.borrow();
                let others: Vec<Bounds<Pixels>> = view_keys.borrow()[column]
                    .iter()
                    .filter(|key| **key != drag.key)
                    .filter_map(|key| bounds.get(key).copied())
                    .collect();

                drag.place.column = column;
                drag.place.over = insertion_index(&others, at.y);
            })
        };
        let scroll = state.read(cx).scroll.clone();
        let scrolls_down = self.max_height.is_some();

        let tracker = {
            let (moving, releasing, framing) = (state.clone(), state.clone(), state.clone());
            let commit = commit.clone();
            let (relocate_move, relocate_frame, area) =
                (relocate.clone(), relocate, scroll.clone());

            follow(
                matches!(
                    drag,
                    Some(Drag {
                        lift: Lift::Pointer(_),
                        ..
                    })
                ),
                move |at, _, cx| {
                    moving.update(cx, |state, cx| {
                        let Some(drag) = state.drag.as_mut() else {
                            return;
                        };
                        let Lift::Pointer(grab) = &mut drag.lift else {
                            return;
                        };

                        if grab.to(at) {
                            relocate_move(drag, at);
                        }

                        cx.notify();
                    });
                },
                move |_, window, cx| {
                    let Some(drag) = releasing.read(cx).drag.clone() else {
                        return;
                    };
                    let Lift::Pointer(grab) = drag.lift else {
                        return;
                    };

                    if grab.moved {
                        commit(drag, window, cx);
                    } else {
                        releasing.update(cx, |state, cx| {
                            state.drag = None;
                            cx.notify();
                        });
                    }
                },
                Some(Rc::new(move |_, cx| {
                    let Some(Drag {
                        lift: Lift::Pointer(grab),
                        ..
                    }) = framing.read(cx).drag.clone()
                    else {
                        return;
                    };

                    if !grab.moved {
                        return;
                    }

                    let bounds = area.bounds();
                    let mut delta = drag_scroll(grab.at, bounds, true);

                    if scrolls_down {
                        delta.y = drag_scroll(grab.at, bounds, false).y;
                    }

                    if delta == gpui::point(px(0.0), px(0.0)) {
                        return;
                    }

                    scroll_by(&area, delta);
                    framing.update(cx, |state, cx| {
                        if let Some(drag) = state.drag.as_mut() {
                            relocate_frame(drag, grab.at);
                        }

                        cx.notify();
                    });
                })),
            )
        };

        let card_content = |slot: CardSlot, window: &mut Window, cx: &mut App| {
            let item = &columns[slot.0].items[slot.1];

            div()
                .flex()
                .flex_1()
                .flex_col()
                .gap(tokens::SPACE_2)
                .min_w_0()
                .py(tokens::SPACE_3)
                .pr(tokens::SPACE_4)
                .when(!self.handle, |content| content.pl(tokens::SPACE_4))
                .child(match &self.render_card {
                    Some(render) => render(item, window, cx),
                    None => name_of(slot).into_any_element(),
                })
        };

        let board_columns: Vec<AnyElement> = view
            .iter()
            .enumerate()
            .map(|(column_index, slots)| {
                let column = &columns[column_index];
                let count = slots.len();
                let over_limit = column.limit.is_some_and(|limit| count > limit);
                let counter = match (column.limit, over_limit) {
                    (Some(limit), true) => div()
                        .id((self.id.clone(), format!("over-{column_index}")))
                        .aria_label(cx.text(Text::KanbanOverLimit))
                        .child(
                            Badge::new(format!("{count} / {limit}"))
                                .tone(Tone::Warning)
                                .dot(true),
                        )
                        .into_any_element(),
                    (limit, _) => div()
                        .text_color(colors.ink_muted)
                        .text_size(px(12.0))
                        .font_features(tabular())
                        .child(match limit {
                            Some(limit) => format!("{count} / {limit}"),
                            None => count.to_string(),
                        })
                        .into_any_element(),
                };

                let cards_of_column: Vec<AnyElement> = slots
                    .iter()
                    .enumerate()
                    .map(|(position, &slot)| {
                        let item = &columns[slot.0].items[slot.1];
                        let key = (self.item_id)(item);
                        let is_dragged = drag.as_ref().is_some_and(|drag| drag.key == key);
                        let is_lifted = is_dragged
                            && matches!(drag.as_ref().map(|drag| drag.lift), Some(Lift::Keyboard));
                        let is_placeholder = is_dragged && !is_lifted && pointer.is_some();
                        let focus = window
                            .use_keyed_state(
                                (self.id.clone(), format!("focus-{key}")),
                                cx,
                                |_, cx| cx.focus_handle(),
                            )
                            .read(cx)
                            .clone();
                        let shows_focus =
                            focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
                        let available = !self.disabled;
                        let is_stop = stop_key.as_ref() == Some(&key);
                        let name = name_of(slot);
                        let label: SharedString = match &message {
                            Some((owner, text)) if *owner == key => text.clone(),
                            _ => cx.text_with(
                                Text::KanbanPosition,
                                &[
                                    ("name", &name.to_string()),
                                    ("column", &column.title.to_string()),
                                    ("pos", &(position + 1)),
                                    ("n", &count),
                                ],
                            ),
                        };

                        let press = {
                            let (state, cards, focus, key) =
                                (state.clone(), cards.clone(), focus.clone(), key.clone());

                            move |event: &MouseDownEvent, window: &mut Window, cx: &mut App| {
                                let Some(bounds) = cards.borrow().get(&key).copied() else {
                                    return;
                                };

                                focus.focus(window, cx);
                                state.update(cx, |state, cx| {
                                    state.message = None;
                                    state.drag = Some(Drag {
                                        key: key.clone(),
                                        lift: Lift::Pointer(Grab::new(event.position, bounds)),
                                        place: KanbanDrag {
                                            column: slot.0,
                                            from_column: slot.0,
                                            from_index: slot.1,
                                            over: slot.1,
                                        },
                                    });
                                    cx.notify();
                                });
                            }
                        };

                        let on_key = {
                            let (state, commit, focus, view_keys) = (
                                state.clone(),
                                commit.clone(),
                                focus.clone(),
                                view_keys.clone(),
                            );
                            let (key, name) = (key.clone(), name.to_string());
                            let handles = handles.clone();
                            let titles: Vec<SharedString> =
                                columns.iter().map(|column| column.title.clone()).collect();

                            move |event: &KeyDownEvent, window: &mut Window, cx: &mut App| {
                                if !focus.is_focused(window) {
                                    return;
                                }

                                let current = state.read(cx).drag.clone();
                                let keyboard =
                                    current.filter(|drag| matches!(drag.lift, Lift::Keyboard));
                                let pressed = event.keystroke.key.as_str();

                                match (pressed, keyboard) {
                                    ("space" | "enter", Some(drag)) => commit(drag, window, cx),
                                    ("space" | "enter", None) => {
                                        let text = cx.text_with(
                                            Text::KanbanPickedKeyboard,
                                            &[
                                                ("name", &name),
                                                ("column", &titles[slot.0].to_string()),
                                                ("pos", &(slot.1 + 1)),
                                                ("n", &view_keys.borrow()[slot.0].len()),
                                            ],
                                        );

                                        state.update(cx, |state, cx| {
                                            state.message = Some((key.clone(), text));
                                            state.drag = Some(Drag {
                                                key: key.clone(),
                                                lift: Lift::Keyboard,
                                                place: KanbanDrag {
                                                    column: slot.0,
                                                    from_column: slot.0,
                                                    from_index: slot.1,
                                                    over: slot.1,
                                                },
                                            });
                                            cx.notify();
                                        });
                                    }
                                    ("escape" | "tab", Some(_)) => {
                                        let text = cx.text(Text::SortableCancelled);

                                        state.update(cx, |state, cx| {
                                            state.drag = None;
                                            state.message = Some((key.clone(), text));
                                            cx.notify();
                                        });

                                        if pressed == "tab" {
                                            return;
                                        }
                                    }
                                    (_, Some(drag)) => {
                                        let lengths: Vec<usize> =
                                            view_keys.borrow().iter().map(Vec::len).collect();
                                        let Some(place) =
                                            keyboard_move(pressed, drag.place, &lengths)
                                        else {
                                            return;
                                        };
                                        let text = cx.text_with(
                                            Text::KanbanPosition,
                                            &[
                                                ("name", &name),
                                                ("column", &titles[place.column].to_string()),
                                                ("pos", &(place.over + 1)),
                                                (
                                                    "n",
                                                    &(if place.column == drag.place.column {
                                                        lengths[place.column]
                                                    } else {
                                                        lengths[place.column] + 1
                                                    }),
                                                ),
                                            ],
                                        );

                                        state.update(cx, |state, cx| {
                                            if let Some(drag) = state.drag.as_mut() {
                                                drag.place = place;
                                            }

                                            state.message = Some((key.clone(), text));
                                            cx.notify();
                                        });
                                    }
                                    ("up" | "down" | "left" | "right" | "home" | "end", None) => {
                                        if event.keystroke.modifiers.modified()
                                            || state.read(cx).drag.is_some()
                                        {
                                            return;
                                        }

                                        let lengths: Vec<usize> =
                                            view_keys.borrow().iter().map(Vec::len).collect();

                                        if let Some(target) =
                                            kanban_neighbor(pressed, slot, &lengths)
                                        {
                                            let next =
                                                view_keys.borrow()[target.0][target.1].clone();
                                            if let Some(handle) = handles.get(&next) {
                                                window.focus(handle, cx);
                                            }
                                            state.update(cx, |state, cx| {
                                                state.stop = Some((next, target));
                                                cx.notify();
                                            });
                                        }
                                    }
                                    _ => return,
                                }

                                cx.stop_propagation();
                            }
                        };

                        let measure = {
                            let cards = cards.clone();
                            let key = key.clone();

                            canvas(
                                move |bounds, _, _| {
                                    cards.borrow_mut().insert(key, bounds);
                                },
                                |_, _, _, _| (),
                            )
                            .absolute()
                            .top_0()
                            .left_0()
                            .size_full()
                        };

                        let body = card_content(slot, window, cx);
                        let background = if is_placeholder {
                            colors.surface
                        } else if is_lifted {
                            colors.surface_hover
                        } else {
                            colors.bg
                        };
                        let handle_part: Option<AnyElement> = self.handle.then(|| {
                            let focus = focus.clone();
                            let part = grip_handle(
                                IconName::DragIndicator,
                                (self.id.clone(), format!("grip-{key}")),
                                window,
                                cx,
                            )
                            .role(Role::Button)
                            .aria_label(
                                cx.text_with(Text::KanbanMove, &[("name", &name.to_string())]),
                            )
                            .aria_description(cx.text(Text::KanbanHelp))
                            .when(available, |part| {
                                part.track_focus(&focus.tab_stop(is_stop))
                                    .cursor(CursorStyle::OpenHand)
                                    .on_mouse_down(MouseButton::Left, press.clone())
                                    .on_key_down(on_key.clone())
                            });

                            part.into_any_element()
                        });

                        let mut card = div()
                            .id((self.id.clone(), format!("card-{key}")))
                            .relative()
                            .flex()
                            .items_stretch()
                            .min_w_0()
                            .bg(background)
                            .when(position > 0, |card| {
                                card.border_t_1().border_color(colors.line)
                            })
                            .aria_label(label)
                            .when(!self.handle && available, |card| {
                                card.role(Role::Button)
                                    .aria_description(cx.text(Text::KanbanHelp))
                                    .track_focus(&focus.tab_stop(is_stop))
                                    .cursor(CursorStyle::OpenHand)
                                    .on_mouse_down(MouseButton::Left, press.clone())
                                    .on_key_down(on_key.clone())
                            })
                            .child(measure)
                            .children(handle_part);

                        card = if is_placeholder {
                            card.child(div().flex_1().invisible().child(body))
                                .child(slot_marker(cx))
                        } else {
                            card.child(body)
                        };

                        if is_lifted {
                            card = card.child(
                                div()
                                    .absolute()
                                    .inset_0()
                                    .border_2()
                                    .border_color(colors.ink),
                            );
                        } else if shows_focus {
                            // The board scrolls and clips what is past its frame.
                            card = card.child(cell_ring(
                                Edges {
                                    top: true,
                                    right: column_index + 1 < columns.len(),
                                    bottom: position + 1 < count,
                                    left: column_index > 0,
                                },
                                cx,
                            ));
                        }

                        card.into_any_element()
                    })
                    .collect();

                let measure_column = {
                    let column_bounds = column_bounds.clone();

                    canvas(
                        move |bounds, _, _| {
                            if let Some(slot) = column_bounds.borrow_mut().get_mut(column_index) {
                                *slot = bounds;
                            }
                        },
                        |_, _, _, _| (),
                    )
                    .absolute()
                    .top_0()
                    .left_0()
                    .size_full()
                };

                div()
                    .id((self.id.clone(), format!("column-{}", column.id)))
                    .relative()
                    .flex()
                    .flex_col()
                    .flex_grow(1.0)
                    .flex_shrink(0.0)
                    .flex_basis(px(COLUMN_WIDTH))
                    .min_w_0()
                    .when(column_index > 0, |element| {
                        element.border_l_1().border_color(colors.line)
                    })
                    .role(Role::Group)
                    .aria_label(column.title.clone())
                    .child(measure_column)
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .justify_between()
                            .gap(tokens::SPACE_2)
                            .min_h(density.control_height() + px(8.0))
                            .px(tokens::SPACE_4)
                            .py(tokens::SPACE_2)
                            .border_b_1()
                            .border_color(colors.line)
                            .bg(colors.surface)
                            .child(
                                div()
                                    .text_color(colors.ink)
                                    .font_weight(FontWeight::SEMIBOLD)
                                    .line_height(px(20.0))
                                    .child(column.title.clone()),
                            )
                            .child(counter),
                    )
                    .child(
                        div()
                            .id((self.id.clone(), format!("cards-{}", column.id)))
                            .role(Role::List)
                            .aria_label(cx.text_with(
                                Text::KanbanCards,
                                &[("title", &column.title.to_string())],
                            ))
                            .flex()
                            .flex_col()
                            .children(cards_of_column),
                    )
                    .when(count == 0, |element| {
                        element.child(
                            div()
                                .flex()
                                .flex_1()
                                .items_center()
                                .justify_center()
                                .min_h(px(72.0))
                                .m(tokens::SPACE_3)
                                .border_1()
                                .border_dashed()
                                .border_color(colors.line_strong)
                                .text_color(colors.ink_subtle)
                                .text_size(px(12.0))
                                .child(cx.text(Text::KanbanEmpty)),
                        )
                    })
                    .when_some(self.footer.clone(), |element, footer| {
                        element.child(
                            div()
                                .mt_auto()
                                .flex()
                                .p(tokens::SPACE_2)
                                .border_t_1()
                                .border_color(colors.line)
                                .child(footer(column, window, cx)),
                        )
                    })
                    .into_any_element()
            })
            .collect();

        let ghost_part = pointer.and_then(|grab| {
            let place = drag.as_ref().map(|drag| drag.place)?;
            let slot = (place.from_column, place.from_index);
            let body = card_content(slot, window, cx);
            let row = div()
                .flex()
                .flex_1()
                .items_stretch()
                .when(self.handle, |row| {
                    row.child(grip(IconName::DragIndicator, cx))
                })
                .child(body);

            Some(ghost(grab, cx, row))
        });

        div()
            .id(self.id.clone())
            .relative()
            .w_full()
            .text_size(density.text_size())
            .line_height(px(20.0))
            .child(
                div()
                    .id((self.id.clone(), "board"))
                    .track_scroll(&scroll)
                    .when(self.max_height.is_none(), |board| board.overflow_x_scroll())
                    .when_some(self.max_height, |board, max| {
                        board.max_h(max).overflow_scroll()
                    })
                    .border_1()
                    .border_color(colors.line)
                    .bg(colors.bg)
                    .child(
                        div()
                            .flex()
                            .items_stretch()
                            .w_full()
                            .min_w(px(COLUMN_WIDTH * columns.len() as f32))
                            .children(board_columns),
                    ),
            )
            .child(tracker)
            .children(ghost_part)
    }
}
