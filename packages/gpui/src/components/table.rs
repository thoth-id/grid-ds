use super::button::{Button, ButtonVariant};
use super::check::{GROUP, animated_check_box};
use super::input::{InputEvent, InputState};
use super::input_search::InputSearch;
use super::toggle_group::{ToggleGroup, ToggleGroupItem};
use crate::shared::{caret, focus_ring, scrollbar, tabular};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, AppContext, Bounds, CursorStyle, DispatchPhase, ElementId, Entity,
    FocusHandle, FontWeight, IntoElement, KeyDownEvent, MouseButton, MouseDownEvent,
    MouseMoveEvent, MouseUpEvent, ParentElement, Pixels, RenderOnce, Role, ScrollHandle,
    ScrollStrategy, SharedString, Subscription, UniformListScrollHandle, Window, canvas, div,
    prelude::*, px, uniform_list,
};
use gpui_base::{CheckboxState, ScrollbarAxis, ScrollbarMode};
use std::cell::RefCell;
use std::cmp::Ordering;
use std::collections::{HashMap, HashSet};
use std::rc::Rc;

type SortHandler = Rc<dyn Fn(Option<&TableSort>, &mut Window, &mut App)>;
type SelectionHandler = Rc<dyn Fn(&[SharedString], &mut Window, &mut App)>;
type ResizeHandler = Rc<dyn Fn(&SharedString, Pixels, &mut Window, &mut App)>;
type CellFn<T> = Rc<dyn Fn(&T, &mut Window, &mut App) -> AnyElement>;
type SortKeyFn<T> = Rc<dyn Fn(&T) -> SortValue>;
type RowIdFn<T> = Rc<dyn Fn(&T) -> SharedString>;
type ClearHandler = Rc<dyn Fn(&mut Window, &mut App)>;

const SELECT_WIDTH: Pixels = px(40.0);
const RESIZE_STEP: f32 = 10.0;
const RESIZE_STEP_LARGE: f32 = 50.0;
const VIRTUAL_HEIGHT: Pixels = px(400.0);

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum SortDir {
    Asc,
    Desc,
}

/// The column a table is sorted by, and the direction.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct TableSort {
    pub key: SharedString,
    pub dir: SortDir,
}

/// What a row is sorted by. Numbers compare as numbers, anything else as text where digits
/// compare as numbers, so "item 2" comes before "item 10".
#[derive(Clone, Debug, PartialEq)]
pub enum SortValue {
    Number(f64),
    Text(SharedString),
}

impl From<f64> for SortValue {
    fn from(value: f64) -> Self {
        Self::Number(value)
    }
}

impl From<i64> for SortValue {
    fn from(value: i64) -> Self {
        Self::Number(value as f64)
    }
}

impl From<usize> for SortValue {
    fn from(value: usize) -> Self {
        Self::Number(value as f64)
    }
}

impl From<&str> for SortValue {
    fn from(value: &str) -> Self {
        Self::Text(value.to_string().into())
    }
}

impl From<String> for SortValue {
    fn from(value: String) -> Self {
        Self::Text(value.into())
    }
}

impl From<SharedString> for SortValue {
    fn from(value: SharedString) -> Self {
        Self::Text(value)
    }
}

impl SortValue {
    fn text(&self) -> String {
        match self {
            Self::Number(number) => number.to_string(),
            Self::Text(text) => text.to_string(),
        }
    }
}

fn compare(first: &SortValue, second: &SortValue) -> Ordering {
    match (first, second) {
        (SortValue::Number(first), SortValue::Number(second)) => first.total_cmp(second),
        _ => natural_cmp(&first.text(), &second.text()),
    }
}

/// Text order that ignores case and reads runs of digits as numbers.
fn natural_cmp(first: &str, second: &str) -> Ordering {
    let (mut first, mut second) = (first.chars().peekable(), second.chars().peekable());

    loop {
        match (first.peek().copied(), second.peek().copied()) {
            (None, None) => return Ordering::Equal,
            (None, Some(_)) => return Ordering::Less,
            (Some(_), None) => return Ordering::Greater,
            (Some(a), Some(b)) if a.is_ascii_digit() && b.is_ascii_digit() => {
                let take = |chars: &mut std::iter::Peekable<std::str::Chars>| {
                    let mut digits = String::new();

                    while let Some(digit) = chars.next_if(char::is_ascii_digit) {
                        digits.push(digit);
                    }

                    digits.trim_start_matches('0').to_string()
                };
                let (a, b) = (take(&mut first), take(&mut second));
                let order = a.len().cmp(&b.len()).then_with(|| a.cmp(&b));

                if order != Ordering::Equal {
                    return order;
                }
            }
            (Some(a), Some(b)) => {
                let order = a.to_lowercase().cmp(b.to_lowercase());

                if order != Ordering::Equal {
                    return order;
                }

                first.next();
                second.next();
            }
        }
    }
}

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum TableAlign {
    #[default]
    Left,
    Center,
    Right,
}

/// A column of a [`Table`], over the type of its rows.
pub struct TableColumn<T> {
    key: SharedString,
    align: TableAlign,
    cell: CellFn<T>,
    label: SharedString,
    max_width: Option<Pixels>,
    min_width: Pixels,
    numeric: bool,
    resizable: bool,
    sort_key: Option<SortKeyFn<T>>,
    width: Option<Pixels>,
}

impl<T: 'static> TableColumn<T> {
    /// `key` names the column in the sort and in `on_column_resize`. Draw the cell with `cell`.
    pub fn new(key: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            key: key.into(),
            align: TableAlign::default(),
            cell: Rc::new(|_, _, _| div().into_any_element()),
            label: label.into(),
            max_width: None,
            min_width: px(48.0),
            numeric: false,
            resizable: true,
            sort_key: None,
            width: None,
        }
    }

    /// Draws the cell of a row. Keep it on one line: rows have the fixed height of the density.
    pub fn cell<E: IntoElement>(
        mut self,
        cell: impl Fn(&T, &mut Window, &mut App) -> E + 'static,
    ) -> Self {
        self.cell = Rc::new(move |row, window, cx| cell(row, window, cx).into_any_element());
        self
    }

    pub fn align(mut self, align: TableAlign) -> Self {
        self.align = align;
        self
    }

    /// The most a resize can give the column.
    pub fn max_width(mut self, width: Pixels) -> Self {
        self.max_width = Some(width);
        self
    }

    /// The least a resize can leave the column. Default 48px.
    pub fn min_width(mut self, width: Pixels) -> Self {
        self.min_width = width;
        self
    }

    /// Tabular figures, so digits line up. Right-align money and counts too.
    pub fn numeric(mut self, numeric: bool) -> Self {
        self.numeric = numeric;
        self
    }

    /// `false` leaves this column out of a resizable table's handles. Default true.
    pub fn resizable(mut self, resizable: bool) -> Self {
        self.resizable = resizable;
        self
    }

    /// Makes the header a sort button. `key` gives what a row is sorted by.
    pub fn sortable<V: Into<SortValue>>(mut self, key: impl Fn(&T) -> V + 'static) -> Self {
        self.sort_key = Some(Rc::new(move |row| key(row).into()));
        self
    }

    /// Sets a fixed width. Columns without one share what is left.
    pub fn width(mut self, width: Pixels) -> Self {
        self.width = Some(width);
        self
    }
}

/// The text a [`Table`] shows when it has no rows, in place of the built-in one.
#[derive(Default)]
pub struct TableEmpty {
    children: Vec<AnyElement>,
}

impl TableEmpty {
    pub fn new() -> Self {
        Self::default()
    }
}

impl ParentElement for TableEmpty {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

#[derive(Default)]
struct State {
    active: usize,
    drag: Option<Drag>,
    measured: Rc<RefCell<HashMap<SharedString, Pixels>>>,
    pending_focus: Option<usize>,
    widths: HashMap<SharedString, Pixels>,
}

struct Drag {
    base: HashMap<SharedString, Pixels>,
    key: SharedString,
    last: Pixels,
    min: Pixels,
    max: Pixels,
    start: Pixels,
    start_x: Pixels,
}

/// Rows in the order a sort gave them, kept while the rows and the sort stay the same.
struct Order<T> {
    rows: Rc<[T]>,
    sort: TableSort,
    order: Rc<Vec<usize>>,
}

/// The width a drag gives a column: from the width it had, by the distance dragged, never above
/// `max` and never below `min`, or below the width it had when that was already under `min`.
fn drag_width(start: Pixels, delta: Pixels, min: Pixels, max: Pixels) -> Pixels {
    let lower = min.min(start);
    let upper = max.min(start + delta);

    upper.max(lower).round()
}

/// The width a key gives a column, or `None` for a key that does not resize.
fn key_width(
    key: &str,
    shift: bool,
    current: Pixels,
    min: Pixels,
    max: Option<Pixels>,
) -> Option<Pixels> {
    let step = px(if shift {
        RESIZE_STEP_LARGE
    } else {
        RESIZE_STEP
    });
    let wanted = match key {
        "right" => current + step,
        "left" => current - step,
        "home" => min,
        "end" => max?,
        _ => return None,
    };

    Some(wanted.max(min).min(max.unwrap_or(wanted)))
}

/// A table over rows of type `T`. The app owns the rows, the sort and the selection: it passes them
/// in and gets a callback when people change them.
///
/// Every cell shares one `line` and the header row has the `surface` fill. With `virtual_rows`
/// only the rows in view are drawn, for lists of thousands.
///
/// With `selectable` a checkbox column adds select-all. With `virtual_rows`, Tab reaches one row
/// and Up, Down, Page Up, Page Down, Home and End move between rows; Space toggles its selection.
#[derive(IntoElement)]
pub struct Table<T: 'static> {
    id: ElementId,
    caption: Option<SharedString>,
    columns: Vec<TableColumn<T>>,
    empty: Option<Vec<AnyElement>>,
    max_height: Option<Pixels>,
    on_column_resize: Option<ResizeHandler>,
    on_selection_change: Option<SelectionHandler>,
    on_sort_change: Option<SortHandler>,
    resizable: bool,
    row_id: Option<RowIdFn<T>>,
    rows: Rc<[T]>,
    selectable: bool,
    selected: Vec<SharedString>,
    sort: Option<TableSort>,
    sticky_header: bool,
    toolbar: Option<TableToolbar>,
    virtual_rows: bool,
}

impl<T: 'static> Table<T> {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            caption: None,
            columns: Vec::new(),
            empty: None,
            max_height: None,
            on_column_resize: None,
            on_selection_change: None,
            on_sort_change: None,
            resizable: false,
            row_id: None,
            rows: Rc::from([]),
            selectable: false,
            selected: Vec::new(),
            sort: None,
            sticky_header: false,
            toolbar: None,
            virtual_rows: false,
        }
    }

    /// Names the table for screen readers.
    pub fn caption(mut self, caption: impl Into<SharedString>) -> Self {
        self.caption = Some(caption.into());
        self
    }

    /// A [`TableEmpty`], shown when there are no rows.
    pub fn child(mut self, empty: TableEmpty) -> Self {
        self.empty = Some(empty.children);
        self
    }

    pub fn columns(mut self, columns: impl IntoIterator<Item = TableColumn<T>>) -> Self {
        self.columns.extend(columns);
        self
    }

    /// Scrolls the rows inside this height, with the header pinned when `sticky_header` is on.
    /// A `virtual_rows` table defaults to 400px.
    pub fn max_height(mut self, height: Pixels) -> Self {
        self.max_height = Some(height);
        self
    }

    /// Runs when a drag ends and on each key press, with the new width.
    pub fn on_column_resize(
        mut self,
        handler: impl Fn(&SharedString, Pixels, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_column_resize = Some(Rc::new(handler));
        self
    }

    pub fn on_selection_change(
        mut self,
        handler: impl Fn(&[SharedString], &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_selection_change = Some(Rc::new(handler));
        self
    }

    /// Runs when a sort button is pressed: ascending, then descending, then `None`.
    pub fn on_sort_change(
        mut self,
        handler: impl Fn(Option<&TableSort>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_sort_change = Some(Rc::new(handler));
        self
    }

    /// Sets a drag handle on the right edge of each header. It is a focusable separator: Left and
    /// Right resize by 10px (Shift: 50px), Home goes to `min_width` and End to `max_width`.
    pub fn resizable(mut self, resizable: bool) -> Self {
        self.resizable = resizable;
        self
    }

    /// Gives a row the id that `selected` and `on_selection_change` use. Without it, a row is
    /// named by its index.
    pub fn row_id(mut self, row_id: impl Fn(&T) -> SharedString + 'static) -> Self {
        self.row_id = Some(Rc::new(row_id));
        self
    }

    /// Keep the same `Rc` between frames when the rows do not change: a sort is kept for it.
    pub fn rows(mut self, rows: impl Into<Rc<[T]>>) -> Self {
        self.rows = rows.into();
        self
    }

    /// Adds a checkbox column with select-all.
    pub fn selectable(mut self, selectable: bool) -> Self {
        self.selectable = selectable;
        self
    }

    pub fn selected(mut self, ids: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.selected = ids.into_iter().map(Into::into).collect();
        self
    }

    pub fn sort(mut self, sort: Option<TableSort>) -> Self {
        self.sort = sort;
        self
    }

    /// Pins the header while the rows scroll inside `max_height`.
    pub fn sticky_header(mut self, sticky_header: bool) -> Self {
        self.sticky_header = sticky_header;
        self
    }

    /// Drawn above the grid. It reads the selection from the table.
    pub fn toolbar(mut self, toolbar: TableToolbar) -> Self {
        self.toolbar = Some(toolbar);
        self
    }

    /// Draws only the rows in view, and pins the header. For lists of thousands. Rows have the
    /// fixed height of the density, so the cells do not wrap.
    pub fn virtual_rows(mut self, virtual_rows: bool) -> Self {
        self.virtual_rows = virtual_rows;
        self
    }
}

/// What the rows need to draw themselves.
struct Rows<T> {
    active: usize,
    cell_height: Pixels,
    columns: Rc<Vec<TableColumn<T>>>,
    id: ElementId,
    is_virtual: bool,
    order: Option<Rc<Vec<usize>>>,
    rows: Rc<[T]>,
    row_ids: Rc<Vec<SharedString>>,
    select_width: Pixels,
    selectable: bool,
    selected: Rc<HashSet<SharedString>>,
    set_selected: Rc<dyn Fn(Vec<SharedString>, &mut Window, &mut App)>,
    selected_list: Rc<Vec<SharedString>>,
    state: Entity<State>,
    scroll: UniformListScrollHandle,
    widths: Rc<Vec<Option<Pixels>>>,
}

impl<T: 'static> Rows<T> {
    fn row(&self, shown: usize) -> usize {
        self.order.as_ref().map_or(shown, |order| order[shown])
    }

    fn toggle(&self, row_id: &SharedString, window: &mut Window, cx: &mut App) {
        let mut next: Vec<SharedString> = self.selected_list.to_vec();

        match next.iter().position(|id| id == row_id) {
            Some(position) => {
                next.remove(position);
            }
            None => next.push(row_id.clone()),
        }

        (self.set_selected)(next, window, cx);
    }

    fn go_to(&self, shown: usize, cx: &mut App) {
        self.scroll.scroll_to_item(shown, ScrollStrategy::Nearest);
        self.state.update(cx, |state, cx| {
            state.active = shown;
            state.pending_focus = Some(shown);
            cx.notify();
        });
    }

    fn draw(self: &Rc<Self>, shown: usize, window: &mut Window, cx: &mut App) -> AnyElement {
        let row_index = self.row(shown);
        let row = &self.rows[row_index];
        let row_id = self.row_ids[row_index].clone();
        let is_selected = self.selected.contains(&row_id);
        let theme = cx.theme().clone();
        let colors = &theme.colors;
        let handle = window
            .use_keyed_state(
                (self.id.clone(), format!("row-focus-{shown}")),
                cx,
                |_, cx| cx.focus_handle(),
            )
            .read(cx)
            .clone();
        let check_handle = window
            .use_keyed_state(
                (self.id.clone(), format!("check-focus-{shown}")),
                cx,
                |_, cx| cx.focus_handle(),
            )
            .read(cx)
            .clone();
        let pending = self.state.read(cx).pending_focus == Some(shown);

        if pending {
            window.focus(&handle, cx);
            self.state.update(cx, |state, _| state.pending_focus = None);
        }

        let is_keyboard = crate::shared::keyboard_focus(window, cx);
        let row_has_focus = self.is_virtual && handle.is_focused(window) && is_keyboard;
        let check_has_focus = !self.is_virtual && check_handle.is_focused(window) && is_keyboard;
        let hover = colors.surface_hover;
        let tabbable = self.is_virtual && {
            let handle = &self.scroll.0.borrow().base_handle;
            let first = (-handle.offset().y / self.cell_height).floor().max(0.0) as usize;
            let visible = (handle.bounds().size.height / self.cell_height).ceil() as usize;

            self.active.clamp(first, first + visible) == shown
        };
        let this = self.clone();
        let name = row_id.clone();
        let id = (self.id.clone(), format!("row-{shown}"));
        let key_row = self.clone();
        let key_name = row_id.clone();

        let mut line = div()
            .id(id)
            .role(Role::Row)
            .aria_row_index(shown + 2)
            .relative()
            .flex()
            .flex_none()
            .w_full()
            .h(self.cell_height)
            .bg(if is_selected { hover } else { colors.bg })
            .hover(move |style| style.bg(hover))
            .when(self.is_virtual, |line| {
                line.track_focus(&handle.clone().tab_stop(tabbable))
                    .on_mouse_down(MouseButton::Left, {
                        let state = self.state.clone();

                        move |_, _, cx| {
                            state.update(cx, |state, _| state.active = shown);
                        }
                    })
                    .on_key_down(move |event: &KeyDownEvent, window, cx| {
                        let key = event.keystroke.key.as_str();
                        let count = key_row.rows.len();
                        let page = {
                            let bounds = key_row.scroll.0.borrow().base_handle.bounds();

                            ((bounds.size.height / key_row.cell_height).floor() as usize)
                                .saturating_sub(1)
                                .max(1)
                        };
                        let target = match key {
                            "down" => shown + 1,
                            "up" => shown.saturating_sub(1),
                            "pagedown" => shown + page,
                            "pageup" => shown.saturating_sub(page),
                            "home" => 0,
                            "end" => count - 1,
                            "space" if key_row.selectable => {
                                key_row.toggle(&key_name, window, cx);
                                cx.stop_propagation();

                                return;
                            }
                            _ => return,
                        };

                        key_row.go_to(target.min(count - 1), cx);
                        cx.stop_propagation();
                    })
            });

        if self.selectable {
            let state = if is_selected {
                CheckboxState::Checked
            } else {
                CheckboxState::Unchecked
            };

            line = line.child(
                div()
                    .id((self.id.clone(), format!("check-{shown}")))
                    .role(Role::CheckBox)
                    .aria_label(cx.text(Text::TableSelectRow))
                    .aria_selected(is_selected)
                    .group(GROUP)
                    .relative()
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .w(self.select_width)
                    .h_full()
                    .border_r_1()
                    .border_b_1()
                    .border_color(colors.line)
                    .cursor_pointer()
                    .when(!self.is_virtual, |cell| {
                        cell.track_focus(&check_handle.tab_stop(true))
                    })
                    .on_click(move |_, window, cx| {
                        this.toggle(&name, window, cx);
                    })
                    .child(animated_check_box(
                        (self.id.clone(), format!("check-box-{row_id}")).into(),
                        state,
                        check_has_focus,
                        None,
                        window,
                        cx,
                    )),
            );
        }

        for (index, column) in self.columns.iter().enumerate() {
            line = line.child(self.cell(index, column, row, window, cx));
        }

        line.when(row_has_focus, |line| {
            line.child(
                div()
                    .absolute()
                    .inset_0()
                    .border_2()
                    .border_color(colors.focus),
            )
        })
        .into_any_element()
    }

    fn cell(
        &self,
        index: usize,
        column: &TableColumn<T>,
        row: &T,
        window: &mut Window,
        cx: &mut App,
    ) -> AnyElement {
        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);
        let content = (column.cell)(row, window, cx);

        sized(div(), self.widths[index], column.min_width)
            .flex()
            .items_center()
            .h_full()
            .px(density.control_padding())
            .overflow_hidden()
            .border_r_1()
            .border_b_1()
            .border_color(colors.line)
            .text_color(colors.ink)
            .text_size(density.text_size())
            .line_height(px(20.0))
            .font_family(tokens::FONT_SANS)
            .whitespace_nowrap()
            .when(column.numeric, |cell| cell.font_features(tabular()))
            .map(|cell| match column.align {
                TableAlign::Left => cell.justify_start(),
                TableAlign::Center => cell.justify_center(),
                TableAlign::Right => cell.justify_end(),
            })
            .child(content)
            .into_any_element()
    }
}

/// A fixed width, or a share of what is left.
fn sized(cell: gpui::Div, width: Option<Pixels>, min: Pixels) -> gpui::Div {
    match width {
        Some(width) => cell.w(width).flex_none(),
        None => cell.flex_1().min_w(min),
    }
}

impl<T: 'static> RenderOnce for Table<T> {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let state = window.use_keyed_state((self.id.clone(), "state"), cx, |_, _| State::default());
        let cache = window.use_keyed_state((self.id.clone(), "order"), cx, |_, _| None::<Order<T>>);
        let hscroll = window
            .use_keyed_state((self.id.clone(), "hscroll"), cx, |_, _| ScrollHandle::new())
            .read(cx)
            .clone();
        let vscroll = window
            .use_keyed_state((self.id.clone(), "vscroll"), cx, |_, _| ScrollHandle::new())
            .read(cx)
            .clone();
        let scroll = window
            .use_keyed_state((self.id.clone(), "scroll"), cx, |_, _| {
                UniformListScrollHandle::new()
            })
            .read(cx)
            .clone();
        let select_all_focus = window
            .use_keyed_state((self.id.clone(), "select-all"), cx, |_, cx| {
                cx.focus_handle()
            })
            .read(cx)
            .clone();
        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);
        let is_virtual = self.virtual_rows;
        let is_sticky = self.sticky_header || is_virtual;
        // A plain table collapses its borders, so each line adds 1px to the row. A sticky one keeps
        // them inside the cell and gives the first column's left line to the frame.
        let cell_height = if is_sticky {
            density.control_height()
        } else {
            density.control_height() + px(1.0)
        };
        let header_height = if is_sticky {
            cell_height - px(1.0)
        } else {
            cell_height
        };
        let select_width = if is_sticky {
            SELECT_WIDTH - px(1.0)
        } else {
            SELECT_WIDTH
        };
        let max_height = self.max_height.or(is_virtual.then_some(VIRTUAL_HEIGHT));
        let count = self.rows.len();
        let columns = Rc::new(self.columns);
        let row_ids: Rc<Vec<SharedString>> = Rc::new(
            self.rows
                .iter()
                .enumerate()
                .map(|(index, row)| match &self.row_id {
                    Some(row_id) => row_id(row),
                    None => index.to_string().into(),
                })
                .collect(),
        );

        let order = self.sort.as_ref().and_then(|sort| {
            let column = columns.iter().find(|column| column.key == sort.key)?;
            let sort_key = column.sort_key.clone()?;

            cache.update(cx, |cache, _| {
                let is_fresh = cache
                    .as_ref()
                    .is_some_and(|kept| Rc::ptr_eq(&kept.rows, &self.rows) && kept.sort == *sort);

                if !is_fresh {
                    let mut keyed: Vec<(usize, SortValue)> = self
                        .rows
                        .iter()
                        .enumerate()
                        .map(|(index, row)| (index, sort_key(row)))
                        .collect();

                    keyed.sort_by(|(_, first), (_, second)| {
                        let order = compare(first, second);

                        if sort.dir == SortDir::Asc {
                            order
                        } else {
                            order.reverse()
                        }
                    });
                    *cache = Some(Order {
                        rows: self.rows.clone(),
                        sort: sort.clone(),
                        order: Rc::new(keyed.into_iter().map(|(index, _)| index).collect()),
                    });
                }

                cache.as_ref().map(|kept| kept.order.clone())
            })
        });

        let selected_set: Rc<HashSet<SharedString>> =
            Rc::new(self.selected.iter().cloned().collect());
        let selected_count = row_ids
            .iter()
            .filter(|id| selected_set.contains(*id))
            .count();
        let all_selected = count > 0 && selected_count == count;
        let select_all_state = if all_selected {
            CheckboxState::Checked
        } else if selected_count > 0 {
            CheckboxState::Indeterminate
        } else {
            CheckboxState::Unchecked
        };
        let set_selected: Rc<dyn Fn(Vec<SharedString>, &mut Window, &mut App)> = {
            let handler = self.on_selection_change.clone();

            Rc::new(move |ids, window, cx| {
                if let Some(handler) = &handler {
                    handler(&ids, window, cx);
                }
            })
        };

        let (widths, drag, active) = {
            let state = state.read(cx);

            (
                state.widths.clone(),
                state.drag.as_ref().map(|drag| drag.key.clone()),
                state.active,
            )
        };
        let resolved: Vec<Option<Pixels>> = columns
            .iter()
            .map(|column| widths.get(&column.key).copied().or(column.width))
            .collect();
        let total_width = resolved.iter().all(Option::is_some).then(|| {
            resolved.iter().flatten().fold(
                if self.selectable {
                    select_width
                } else {
                    px(0.0)
                },
                |sum, width| sum + *width,
            )
        });
        let rows = Rc::new(Rows {
            active,
            cell_height,
            columns: columns.clone(),
            id: self.id.clone(),
            is_virtual,
            order,
            rows: self.rows.clone(),
            row_ids: row_ids.clone(),
            select_width,
            selectable: self.selectable,
            selected: selected_set,
            set_selected: set_selected.clone(),
            selected_list: Rc::new(self.selected.clone()),
            state: state.clone(),
            scroll: scroll.clone(),
            widths: Rc::new(resolved.clone()),
        });

        let header = header_row(
            &self.id,
            header_height,
            select_width,
            &columns,
            &resolved,
            self.sort.clone(),
            self.on_sort_change.clone(),
            self.selectable
                .then_some((select_all_state, select_all_focus)),
            {
                let ids = row_ids.clone();
                let set_selected = set_selected.clone();

                Rc::new(move |window: &mut Window, cx: &mut App| {
                    set_selected(
                        if all_selected {
                            Vec::new()
                        } else {
                            ids.to_vec()
                        },
                        window,
                        cx,
                    );
                })
            },
            self.resizable,
            &state,
            self.on_column_resize.clone(),
            window,
            cx,
        );

        let body_height = max_height.map(|max| (max - header_height).max(px(0.0)));
        let body = if count == 0 {
            let empty = self
                .empty
                .unwrap_or_else(|| vec![cx.text(Text::TableEmpty).into_any_element()]);

            div()
                .flex()
                .items_center()
                .justify_center()
                .h(px(80.0))
                .border_r_1()
                .border_b_1()
                .border_color(colors.line)
                .text_color(colors.ink_muted)
                .text_size(density.text_size())
                .font_family(tokens::FONT_SANS)
                .children(empty)
                .into_any_element()
        } else if is_virtual {
            let draw = rows.clone();
            let content = cell_height * count as f32;
            let height = body_height.map_or(content, |max| content.min(max));

            div()
                .relative()
                .h(height)
                .child(
                    uniform_list(
                        (self.id.clone(), "rows"),
                        count,
                        move |range, window, cx| {
                            range
                                .map(|shown| draw.draw(shown, window, cx))
                                .collect::<Vec<_>>()
                        },
                    )
                    .track_scroll(&scroll)
                    .size_full(),
                )
                .child(scrollbar(&scroll, ScrollbarAxis::Vertical, cx).mode(ScrollbarMode::Always))
                .when(content > height, |body| {
                    body.child(bottom_line(colors.line))
                })
                .into_any_element()
        } else {
            let lines: Vec<AnyElement> = (0..count)
                .map(|shown| rows.draw(shown, window, cx))
                .collect();

            if is_sticky && let Some(height) = body_height {
                let content = cell_height * count as f32;

                div()
                    .relative()
                    .child(
                        div()
                            .id((self.id.clone(), "body"))
                            .max_h(height)
                            .overflow_y_scroll()
                            .track_scroll(&vscroll)
                            .children(lines),
                    )
                    .child(
                        scrollbar(&vscroll, ScrollbarAxis::Vertical, cx)
                            .mode(ScrollbarMode::Always),
                    )
                    .when(content > height, |body| {
                        body.child(bottom_line(colors.line))
                    })
                    .into_any_element()
            } else {
                div().children(lines).into_any_element()
            }
        };

        let grid = {
            let inner = div()
                .flex()
                .flex_col()
                .when_some(total_width, |inner, width| inner.w(width))
                .when(total_width.is_none(), |inner| inner.w_full());
            let inner = match (is_sticky, max_height) {
                (true, _) | (false, None) => inner.child(header).child(body),
                (false, Some(max)) => inner.child(
                    div()
                        .relative()
                        .child(
                            div()
                                .id((self.id.clone(), "all"))
                                .max_h(max)
                                .overflow_y_scroll()
                                .track_scroll(&vscroll)
                                .child(header)
                                .child(body),
                        )
                        .child(scrollbar(&vscroll, ScrollbarAxis::Vertical, cx)),
                ),
            };

            div()
                .relative()
                .border_t_1()
                .border_l_1()
                .border_color(colors.line)
                .child(
                    div()
                        .id((self.id.clone(), "scroll-x"))
                        .overflow_x_scroll()
                        .track_scroll(&hscroll)
                        .child(inner),
                )
                .child(scrollbar(&hscroll, ScrollbarAxis::Horizontal, cx))
        };

        let toolbar = self.toolbar.map(|toolbar| {
            let clear = set_selected.clone();

            toolbar.selection(
                selected_count,
                Rc::new(move |window, cx| clear(Vec::new(), window, cx)),
            )
        });
        let mover = drag
            .is_some()
            .then(|| resize_listeners(&state, self.on_column_resize.clone()));

        div()
            .id(self.id.clone())
            .role(Role::Table)
            .when_some(self.caption, |table, caption| table.aria_label(caption))
            .flex()
            .flex_col()
            .min_w_0()
            .children(toolbar)
            .child(grid)
            .children(mover)
    }
}

/// Follows the pointer anywhere in the window while a column is being dragged.
fn resize_listeners(state: &Entity<State>, on_resize: Option<ResizeHandler>) -> impl IntoElement {
    let state = state.clone();

    canvas(
        |_, _, _| (),
        move |_, _, window, _| {
            let moving = state.clone();
            let release = state.clone();
            let on_resize = on_resize.clone();

            window.on_mouse_event(move |event: &MouseMoveEvent, phase, _, cx| {
                if phase != DispatchPhase::Capture {
                    return;
                }

                moving.update(cx, |state, cx| {
                    let Some(drag) = state.drag.as_mut() else {
                        return;
                    };

                    drag.last = drag_width(
                        drag.start,
                        event.position.x - drag.start_x,
                        drag.min,
                        drag.max,
                    );

                    let mut widths = drag.base.clone();

                    widths.insert(drag.key.clone(), drag.last);
                    state.widths = widths;
                    cx.notify();
                });
            });
            window.on_mouse_event(move |event: &MouseUpEvent, phase, window, cx| {
                if phase != DispatchPhase::Capture || event.button != MouseButton::Left {
                    return;
                }

                let finished = release.update(cx, |state, cx| {
                    cx.notify();
                    state.drag.take()
                });

                if let Some(drag) = finished
                    && drag.last != drag.start.round()
                    && let Some(handler) = &on_resize
                {
                    handler(&drag.key, drag.last, window, cx);
                }
            });
        },
    )
    .absolute()
    .size(px(0.0))
}

fn header_row<T: 'static>(
    id: &ElementId,
    height: Pixels,
    select_width: Pixels,
    columns: &Rc<Vec<TableColumn<T>>>,
    widths: &[Option<Pixels>],
    sort: Option<TableSort>,
    on_sort: Option<SortHandler>,
    select_all: Option<(CheckboxState, FocusHandle)>,
    toggle_all: Rc<dyn Fn(&mut Window, &mut App)>,
    resizable: bool,
    state: &Entity<State>,
    on_resize: Option<ResizeHandler>,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let theme = cx.theme().clone();
    let (colors, density) = (&theme.colors, theme.density);
    let measured = state.read(cx).measured.clone();
    let mut row = div()
        .id((id.clone(), "header"))
        .role(Role::Row)
        .aria_row_index(1)
        .flex()
        .flex_none()
        .h(height)
        .bg(colors.surface);

    if let Some((check_state, handle)) = select_all {
        let shows_focus = handle.is_focused(window) && crate::shared::keyboard_focus(window, cx);

        row = row.child(
            div()
                .id((id.clone(), "select-all-cell"))
                .role(Role::CheckBox)
                .aria_label(cx.text(Text::TableSelectAll))
                .group(GROUP)
                .relative()
                .flex()
                .flex_none()
                .items_center()
                .justify_center()
                .w(select_width)
                .h_full()
                .border_r_1()
                .border_b_1()
                .border_color(colors.line)
                .cursor_pointer()
                .track_focus(&handle.tab_stop(true))
                .on_click(move |_, window, cx| toggle_all(window, cx))
                .child(animated_check_box(
                    (id.clone(), "select-all-box").into(),
                    check_state,
                    shows_focus,
                    None,
                    window,
                    cx,
                )),
        );
    }

    for (index, column) in columns.iter().enumerate() {
        let current = sort.as_ref().filter(|sort| sort.key == column.key);
        let key = column.key.clone();
        let focus = window
            .use_keyed_state(
                (id.clone(), format!("sort-focus-{}", column.key)),
                cx,
                |_, cx| cx.focus_handle(),
            )
            .read(cx)
            .clone();
        let label = column.label.clone();
        let shows_focus = focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let content = if column.sort_key.is_some() {
            let next = match current.map(|sort| sort.dir) {
                None => Some(TableSort {
                    key: key.clone(),
                    dir: SortDir::Asc,
                }),
                Some(SortDir::Asc) => Some(TableSort {
                    key: key.clone(),
                    dir: SortDir::Desc,
                }),
                Some(SortDir::Desc) => None,
            };
            let on_sort = on_sort.clone();
            let ink = colors.ink_muted;
            let hover_ink = colors.ink;
            let (color, up) = match current.map(|sort| sort.dir) {
                None => (ink.opacity(0.35), false),
                Some(dir) => (ink, dir == SortDir::Asc),
            };

            div()
                .id((id.clone(), format!("sort-{index}")))
                .role(Role::Button)
                .aria_label(label.clone())
                .relative()
                .flex()
                .items_center()
                .gap(px(4.0))
                .cursor_pointer()
                .hover(move |style| style.text_color(hover_ink))
                .track_focus(&focus.tab_stop(true))
                .on_click(move |_, window, cx| {
                    if let Some(handler) = &on_sort {
                        handler(next.as_ref(), window, cx);
                    }
                })
                .child(label)
                .child(caret(up, color))
                .when(shows_focus, |button| button.child(focus_ring(px(1.0), cx)))
                .into_any_element()
        } else {
            label.into_any_element()
        };
        let can_resize = resizable && column.resizable;
        let measure = {
            let measured = measured.clone();
            let key = column.key.clone();

            canvas(
                |_, _, _| (),
                move |bounds: Bounds<Pixels>, _, _, _| {
                    measured.borrow_mut().insert(key.clone(), bounds.size.width);
                },
            )
            .absolute()
            .top_0()
            .left_0()
            .size_full()
        };

        row = row.child(
            sized(div(), widths[index], column.min_width)
                .id((id.clone(), format!("th-{index}")))
                .role(Role::ColumnHeader)
                .relative()
                .flex()
                .items_center()
                .h_full()
                .px(density.control_padding())
                .overflow_hidden()
                .border_r_1()
                .border_b_1()
                .border_color(colors.line)
                .text_color(colors.ink_muted)
                .text_size(px(13.0))
                .line_height(px(20.0))
                .font_family(tokens::FONT_SANS)
                .font_weight(FontWeight::MEDIUM)
                .whitespace_nowrap()
                .map(|cell| match column.align {
                    TableAlign::Left => cell.justify_start(),
                    TableAlign::Center => cell.justify_center(),
                    TableAlign::Right => cell.justify_end(),
                })
                .child(measure)
                .child(content)
                .when(can_resize, |cell| {
                    cell.child(resize_handle(
                        id,
                        column,
                        state,
                        on_resize.clone(),
                        window,
                        cx,
                    ))
                }),
        );
    }

    row.into_any_element()
}

fn resize_handle<T: 'static>(
    id: &ElementId,
    column: &TableColumn<T>,
    state: &Entity<State>,
    on_resize: Option<ResizeHandler>,
    window: &mut Window,
    cx: &mut App,
) -> AnyElement {
    let colors = cx.theme().colors.clone();
    let focus = window
        .use_keyed_state(
            (id.clone(), format!("resize-focus-{}", column.key)),
            cx,
            |_, cx| cx.focus_handle(),
        )
        .read(cx)
        .clone();
    let shows_focus = focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
    let is_active = state
        .read(cx)
        .drag
        .as_ref()
        .is_some_and(|drag| drag.key == column.key);
    let key = column.key.clone();
    let (min, max) = (column.min_width, column.max_width);
    let down_state = state.clone();
    let key_state = state.clone();
    let down_key = key.clone();
    let name = cx.text_with(Text::TableResize, &[("name", &column.label)]);
    let current = state
        .read(cx)
        .measured
        .borrow()
        .get(&column.key)
        .copied()
        .unwrap_or(px(0.0));

    div()
        .id((id.clone(), format!("resize-{}", column.key)))
        .role(Role::Splitter)
        .aria_label(name)
        .aria_numeric_value(f64::from(current.round()))
        .aria_min_numeric_value(f64::from(min))
        .when_some(max, |handle, max| {
            handle.aria_max_numeric_value(f64::from(max))
        })
        .absolute()
        .top_0()
        .right_0()
        .bottom_0()
        .w(px(9.0))
        .cursor(CursorStyle::ResizeLeftRight)
        .track_focus(&focus.tab_stop(true))
        .on_mouse_down(
            MouseButton::Left,
            move |event: &MouseDownEvent, window, cx| {
                cx.stop_propagation();
                down_state.update(cx, |state, cx| {
                    let base: HashMap<SharedString, Pixels> = state
                        .measured
                        .borrow()
                        .iter()
                        .map(|(key, width)| (key.clone(), width.round()))
                        .chain(
                            state
                                .widths
                                .iter()
                                .map(|(key, width)| (key.clone(), *width)),
                        )
                        .collect();
                    let start = base.get(&down_key).copied().unwrap_or(px(0.0));

                    state.widths = base.clone();
                    state.drag = Some(Drag {
                        base,
                        key: down_key.clone(),
                        last: start,
                        min,
                        max: max.unwrap_or(px(f32::INFINITY)),
                        start,
                        start_x: event.position.x,
                    });
                    cx.notify();
                });
                window.refresh();
            },
        )
        .on_key_down(move |event: &KeyDownEvent, window, cx| {
            let measured = key_state.read(cx).measured.borrow().clone();
            let current = key_state
                .read(cx)
                .widths
                .get(&key)
                .copied()
                .or_else(|| measured.get(&key).copied())
                .unwrap_or(px(0.0))
                .round();
            let Some(width) = key_width(
                &event.keystroke.key,
                event.keystroke.modifiers.shift,
                current,
                min,
                max,
            ) else {
                return;
            };

            cx.stop_propagation();
            key_state.update(cx, |state, cx| {
                let mut widths: HashMap<SharedString, Pixels> = measured
                    .iter()
                    .map(|(key, width)| (key.clone(), width.round()))
                    .collect();

                widths.extend(
                    state
                        .widths
                        .iter()
                        .map(|(key, width)| (key.clone(), *width)),
                );
                widths.insert(key.clone(), width);
                state.widths = widths;
                cx.notify();
            });

            if width != current
                && let Some(handler) = &on_resize
            {
                handler(&key, width, window, cx);
            }
        })
        .child(
            div()
                .absolute()
                .top_0()
                .right_0()
                .bottom_0()
                .w(px(2.0))
                .when(is_active || shows_focus, |bar| bar.bg(colors.focus))
                .when(!is_active && !shows_focus, |bar| {
                    let hover = colors.line_strong;

                    bar.hover(move |style| style.bg(hover))
                }),
        )
        .into_any_element()
}

/// The filter bar of a [`Table`]. Inside `Table::toolbar` it reads the selection from the table.
/// It never filters rows: apply the search and the filters to the rows yourself.
///
/// With rows selected, the right side shows "N selected", `bulk_actions` and a Clear button. With
/// none selected it shows the children, for actions such as "New invoice".
#[derive(IntoElement)]
pub struct TableToolbar {
    id: ElementId,
    bulk_actions: Vec<AnyElement>,
    children: Vec<AnyElement>,
    filter_label: Option<SharedString>,
    filter_value: Vec<SharedString>,
    filters: Vec<TableFilter>,
    multiple: bool,
    on_clear_selection: Option<ClearHandler>,
    on_filter_change: Option<SelectionHandler>,
    on_search_change: Option<Rc<dyn Fn(&str, &mut Window, &mut App)>>,
    search: Option<SharedString>,
    search_label: Option<SharedString>,
    search_placeholder: Option<SharedString>,
    selected_count: usize,
}

/// A filter chip of a [`TableToolbar`].
#[derive(Clone, Debug)]
pub struct TableFilter {
    disabled: bool,
    label: SharedString,
    value: SharedString,
}

impl TableFilter {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            disabled: false,
            label: label.into(),
            value: value.into(),
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

impl TableToolbar {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            bulk_actions: Vec::new(),
            children: Vec::new(),
            filter_label: None,
            filter_value: Vec::new(),
            filters: Vec::new(),
            multiple: true,
            on_clear_selection: None,
            on_filter_change: None,
            on_search_change: None,
            search: None,
            search_label: None,
            search_placeholder: None,
            selected_count: 0,
        }
    }

    /// Shown instead of the children while rows are selected, such as an Export button.
    pub fn bulk_actions(mut self, action: impl IntoElement) -> Self {
        self.bulk_actions.push(action.into_any_element());
        self
    }

    /// Shown while no row is selected.
    pub fn child(mut self, child: impl IntoElement) -> Self {
        self.children.push(child.into_any_element());
        self
    }

    pub fn filter_label(mut self, label: impl Into<SharedString>) -> Self {
        self.filter_label = Some(label.into());
        self
    }

    pub fn filter_value(
        mut self,
        value: impl IntoIterator<Item = impl Into<SharedString>>,
    ) -> Self {
        self.filter_value = value.into_iter().map(Into::into).collect();
        self
    }

    pub fn filters(mut self, filters: impl IntoIterator<Item = TableFilter>) -> Self {
        self.filters.extend(filters);
        self
    }

    /// `false` lets only one filter be on at a time. Default true.
    pub fn multiple(mut self, multiple: bool) -> Self {
        self.multiple = multiple;
        self
    }

    /// For a toolbar used without a table. Inside `Table::toolbar` the table does it.
    pub fn on_clear_selection(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_clear_selection = Some(Rc::new(handler));
        self
    }

    pub fn on_filter_change(
        mut self,
        handler: impl Fn(&[SharedString], &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_filter_change = Some(Rc::new(handler));
        self
    }

    /// Shows the search field and runs on each edit.
    pub fn on_search_change(
        mut self,
        handler: impl Fn(&str, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_search_change = Some(Rc::new(handler));
        self
    }

    pub fn search(mut self, search: impl Into<SharedString>) -> Self {
        self.search = Some(search.into());
        self
    }

    pub fn search_label(mut self, label: impl Into<SharedString>) -> Self {
        self.search_label = Some(label.into());
        self
    }

    pub fn search_placeholder(mut self, placeholder: impl Into<SharedString>) -> Self {
        self.search_placeholder = Some(placeholder.into());
        self
    }

    /// For a toolbar used without a table.
    pub fn selected_count(mut self, count: usize) -> Self {
        self.selected_count = count;
        self
    }

    fn selection(mut self, count: usize, clear: ClearHandler) -> Self {
        self.selected_count = count;
        self.on_clear_selection = Some(clear);

        self
    }
}

/// Keeps the search field in step with the value the app passes, and reports the edits.
struct Search {
    state: Entity<InputState>,
    on_change: Option<Rc<dyn Fn(&str, &mut Window, &mut App)>>,
    _subscription: Subscription,
}

impl RenderOnce for TableToolbar {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = cx.theme().clone();
        let (colors, density) = (&theme.colors, theme.density);
        let search_text = cx.text(Text::TableSearch);
        let placeholder = self
            .search_placeholder
            .clone()
            .unwrap_or_else(|| search_text.clone());
        let search = window.use_keyed_state((self.id.clone(), "search"), cx, |window, cx| {
            let state = cx.new(|cx| InputState::new(window, cx));
            let subscription = cx.subscribe_in(
                &state,
                window,
                |search: &mut Search, state, event, window, cx| {
                    if let (InputEvent::Change, Some(handler)) = (event, search.on_change.clone()) {
                        handler(&state.read(cx).value(), window, cx);
                    }
                },
            );

            Search {
                state,
                on_change: None,
                _subscription: subscription,
            }
        });
        search.update(cx, |search, _| {
            search.on_change = self.on_search_change.clone()
        });

        let input = search.read(cx).state.clone();

        if let Some(value) = &self.search {
            input.update(cx, |input, cx| {
                if input.value() != *value {
                    input.set_value(value.to_string(), window, cx);
                }
            });
        }

        let count = self.selected_count;
        let is_selecting = count > 0;
        let count_text = (count > 0).then(|| cx.text_count(Text::TableSelected, count));
        let filters_label = self
            .filter_label
            .unwrap_or_else(|| cx.text(Text::TableFilters));
        let on_filter = self.on_filter_change;
        let clear = self.on_clear_selection.filter(|_| is_selecting);
        let clear_label = cx.text(Text::TableClear);

        div()
            .id(self.id.clone())
            .flex()
            .flex_wrap()
            .items_center()
            .justify_between()
            .gap(tokens::SPACE_3)
            .p(tokens::SPACE_3)
            .border_1()
            .border_b_0()
            .border_color(colors.line)
            .bg(if is_selecting {
                colors.surface
            } else {
                colors.bg
            })
            .child(
                div()
                    .flex()
                    .flex_wrap()
                    .items_center()
                    .gap(tokens::SPACE_3)
                    .min_w_0()
                    .when(self.on_search_change.is_some(), |tools| {
                        tools.child(
                            div()
                                .flex_1()
                                .min_w(px(160.0))
                                .w(px(260.0))
                                .max_w_full()
                                .child(
                                    InputSearch::new((self.id.clone(), "search-box"), &input)
                                        .aria_label(
                                            self.search_label.clone().unwrap_or(search_text),
                                        )
                                        .placeholder(placeholder),
                                ),
                        )
                    })
                    .when(!self.filters.is_empty(), |tools| {
                        tools.child(
                            ToggleGroup::new((self.id.clone(), "filters"))
                                .label(filters_label)
                                .multiple(self.multiple)
                                .items(self.filters.into_iter().map(|filter| {
                                    ToggleGroupItem::new(filter.value, filter.label)
                                        .disabled(filter.disabled)
                                }))
                                .value(self.filter_value)
                                .on_value_change(move |value, window, cx| {
                                    if let Some(handler) = &on_filter {
                                        handler(value, window, cx);
                                    }
                                }),
                        )
                    }),
            )
            .child(
                div()
                    .flex()
                    .flex_wrap()
                    .items_center()
                    .gap(tokens::SPACE_3)
                    .min_w_0()
                    .child(
                        div()
                            .id((self.id.clone(), "count"))
                            .role(Role::Status)
                            .text_color(colors.ink_muted)
                            .text_size(density.text_size())
                            .font_family(tokens::FONT_SANS)
                            .font_features(tabular())
                            .children(count_text),
                    )
                    .children(if is_selecting {
                        self.bulk_actions
                    } else {
                        self.children
                    })
                    .when_some(clear, |tools, clear| {
                        tools.child(
                            Button::new((self.id.clone(), "clear"), clear_label)
                                .variant(ButtonVariant::Ghost)
                                .on_click(move |_, window, cx| clear(window, cx)),
                        )
                    }),
            )
    }
}

#[cfg(test)]
mod tests {
    use super::{SortValue, compare, drag_width, key_width, natural_cmp};
    use gpui::px;
    use std::cmp::Ordering::{Equal, Greater, Less};

    #[test]
    fn text_sorts_with_digits_as_numbers_and_ignores_case() {
        assert_eq!(natural_cmp("item 2", "item 10"), Less);
        assert_eq!(natural_cmp("Acme", "acme"), Equal);
        assert_eq!(natural_cmp("b", "a"), Greater);
        assert_eq!(natural_cmp("a01", "a1"), Equal);
        assert_eq!(natural_cmp("a", "ab"), Less);
    }

    #[test]
    fn numbers_compare_as_numbers_and_mixed_values_as_text() {
        assert_eq!(
            compare(&SortValue::Number(9.0), &SortValue::Number(10.0)),
            Less
        );
        assert_eq!(compare(&SortValue::Number(2.0), &"10".into()), Less);
    }

    #[test]
    fn a_drag_keeps_the_column_between_its_limits() {
        assert_eq!(
            drag_width(px(100.0), px(30.0), px(48.0), px(500.0)),
            px(130.0)
        );
        assert_eq!(
            drag_width(px(100.0), px(-90.0), px(48.0), px(500.0)),
            px(48.0)
        );
        assert_eq!(
            drag_width(px(100.0), px(900.0), px(48.0), px(300.0)),
            px(300.0)
        );
        assert_eq!(
            drag_width(px(40.0), px(-20.0), px(48.0), px(300.0)),
            px(40.0)
        );
    }

    #[test]
    fn keys_resize_by_ten_or_fifty_and_home_end_go_to_the_limits() {
        let (min, max) = (px(48.0), Some(px(200.0)));

        assert_eq!(
            key_width("right", false, px(100.0), min, max),
            Some(px(110.0))
        );
        assert_eq!(key_width("left", true, px(100.0), min, max), Some(px(50.0)));
        assert_eq!(key_width("left", true, px(60.0), min, max), Some(px(48.0)));
        assert_eq!(
            key_width("home", false, px(100.0), min, max),
            Some(px(48.0))
        );
        assert_eq!(
            key_width("end", false, px(100.0), min, max),
            Some(px(200.0))
        );
        assert_eq!(key_width("end", false, px(100.0), min, None), None);
        assert_eq!(key_width("a", false, px(100.0), min, max), None);
    }
}

/// Closes a clipped scroll area without taking height from its rows.
fn bottom_line(color: gpui::Hsla) -> gpui::Div {
    div()
        .absolute()
        .bottom_0()
        .left_0()
        .right_0()
        .h(px(1.0))
        .bg(color)
}
