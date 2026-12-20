use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, MouseButton,
    MouseDownEvent, MouseMoveEvent, MouseUpEvent, Render, SharedString, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{
    Appearance, Density, SortDir, Table, TableColumn, TableEmpty, TableSort, TableToolbar, Theme,
};
use std::cell::{Cell, RefCell};
use std::rc::Rc;

struct Row {
    id: &'static str,
    name: &'static str,
    qty: i64,
}

#[derive(Default)]
struct Seen {
    built: Cell<usize>,
    names: RefCell<Vec<String>>,
    resized: RefCell<Vec<(String, f32)>>,
    searched: RefCell<Vec<String>>,
}

struct View {
    rows: Rc<[Row]>,
    seen: Rc<Seen>,
    selected: Vec<SharedString>,
    sort: Option<TableSort>,
    mode: Mode,
}

#[derive(Clone, Copy, PartialEq)]
enum Mode {
    Plain,
    Toolbar,
    Virtual,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (select, sorted) = (cx.entity(), cx.entity());
        let (seen, resized, searched) = (self.seen.clone(), self.seen.clone(), self.seen.clone());
        seen.names.borrow_mut().clear();

        let table = Table::new("items")
            .caption("Items")
            .rows(self.rows.clone())
            .row_id(|row: &Row| row.id.into())
            .selectable(true)
            .resizable(true)
            .selected(self.selected.clone())
            .on_selection_change(move |ids, _, cx| {
                select.update(cx, |view, cx| {
                    view.selected = ids.to_vec();
                    cx.notify();
                })
            })
            .sort(self.sort.clone())
            .on_sort_change(move |sort, _, cx| {
                sorted.update(cx, |view, cx| {
                    view.sort = sort.cloned();
                    cx.notify();
                })
            })
            .on_column_resize(move |key, width, _, _| {
                resized
                    .resized
                    .borrow_mut()
                    .push((key.to_string(), f32::from(width)));
            })
            .columns([
                TableColumn::new("name", "Name")
                    .min_width(px(60.0))
                    .sortable(|row: &Row| row.name)
                    .cell(move |row: &Row, _, _| {
                        seen.built.set(seen.built.get() + 1);
                        seen.names.borrow_mut().push(row.name.to_string());

                        row.name
                    }),
                TableColumn::new("qty", "Qty")
                    .width(px(100.0))
                    .max_width(px(200.0))
                    .numeric(true)
                    .sortable(|row: &Row| row.qty)
                    .cell(|row: &Row, _, _| row.qty.to_string()),
            ])
            .child(TableEmpty::new().child("Nothing matches"));

        div().w(px(400.0)).child(match self.mode {
            Mode::Plain => table,
            Mode::Toolbar => table.toolbar(
                TableToolbar::new("tools")
                    .on_search_change(move |value, _, _| {
                        searched.searched.borrow_mut().push(value.to_string());
                    })
                    .child(div().child("New item")),
            ),
            Mode::Virtual => table.virtual_rows(true).max_height(px(180.0)),
        })
    }
}

fn rows() -> Rc<[Row]> {
    Rc::from(vec![
        Row {
            id: "a",
            name: "item 10",
            qty: 5,
        },
        Row {
            id: "b",
            name: "Item 2",
            qty: 30,
        },
        Row {
            id: "c",
            name: "item 1",
            qty: 12,
        },
    ])
}

fn open(
    cx: &mut TestAppContext,
    rows: Rc<[Row]>,
    mode: Mode,
) -> (gpui::Entity<View>, Rc<Seen>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let seen = Rc::new(Seen::default());
    let shared = seen.clone();
    let (view, cx) = cx.add_window_view(move |_, _| View {
        rows,
        seen: shared,
        selected: Vec::new(),
        sort: None,
        mode,
    });

    (view, seen, cx)
}

fn press(cx: &mut VisualTestContext, key: &'static str) {
    cx.simulate_event(KeyDownEvent {
        keystroke: Keystroke::parse(key).unwrap(),
        is_held: false,
        prefer_character_input: false,
    });
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse(key).unwrap(),
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

fn click(cx: &mut VisualTestContext, x: f32, y: f32) {
    cx.simulate_click(point(px(x), px(y)), Modifiers::default());
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

fn names(seen: &Seen) -> Vec<String> {
    seen.names.borrow().clone()
}

fn selected(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> Vec<String> {
    view.read_with(cx, |view, _| {
        view.selected.iter().map(SharedString::to_string).collect()
    })
}

const HEADER: f32 = 19.0;

fn row_y(index: usize) -> f32 {
    37.0 + 18.0 + 36.0 * index as f32
}

#[gpui::test]
fn the_sort_button_goes_ascending_then_descending_then_off(cx: &mut TestAppContext) {
    let (view, seen, cx) = open(cx, rows(), Mode::Plain);

    assert_eq!(names(&seen), ["item 10", "Item 2", "item 1"]);

    click(cx, 60.0, HEADER);
    assert_eq!(
        names(&seen),
        ["item 1", "Item 2", "item 10"],
        "digits compare as numbers"
    );
    assert_eq!(
        view.read_with(cx, |view, _| view.sort.clone()),
        Some(TableSort {
            key: "name".into(),
            dir: SortDir::Asc
        })
    );

    click(cx, 60.0, HEADER);
    assert_eq!(names(&seen), ["item 10", "Item 2", "item 1"]);

    click(cx, 60.0, HEADER);
    assert_eq!(view.read_with(cx, |view, _| view.sort.clone()), None);
    assert_eq!(
        names(&seen),
        ["item 10", "Item 2", "item 1"],
        "back to the order of the rows"
    );
}

#[gpui::test]
fn a_sort_key_can_be_a_number(cx: &mut TestAppContext) {
    let (_, seen, cx) = open(cx, rows(), Mode::Plain);

    click(cx, 350.0, HEADER);
    assert_eq!(names(&seen), ["item 10", "item 1", "Item 2"], "5, 12, 30");
}

#[gpui::test]
fn row_checkboxes_and_select_all_report_the_ids(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, rows(), Mode::Plain);

    click(cx, 21.0, row_y(1));
    assert_eq!(selected(&view, cx), ["b"]);

    click(cx, 21.0, row_y(0));
    assert_eq!(selected(&view, cx), ["b", "a"]);

    click(cx, 21.0, row_y(1));
    assert_eq!(
        selected(&view, cx),
        ["a"],
        "a click on a checked row unchecks it"
    );

    click(cx, 21.0, HEADER);
    assert_eq!(
        selected(&view, cx),
        ["a", "b", "c"],
        "a partly selected table selects all"
    );

    click(cx, 21.0, HEADER);
    assert!(selected(&view, cx).is_empty(), "a full one clears");
}

#[gpui::test]
fn tab_reaches_select_all_then_the_sort_buttons_then_each_row_checkbox(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, rows(), Mode::Plain);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    assert_eq!(selected(&view, cx).len(), 3, "select all");

    cx.update(|window, cx| {
        for _ in 0..5 {
            window.focus_next(cx);
        }
    });
    press(cx, "space");
    assert_eq!(
        selected(&view, cx),
        ["b", "c"],
        "after the header, the first row checkbox is next"
    );
}

#[gpui::test]
fn without_rows_the_empty_text_shows_and_select_all_is_off(cx: &mut TestAppContext) {
    let (view, seen, cx) = open(cx, Rc::from(Vec::new()), Mode::Plain);

    assert!(names(&seen).is_empty());
    click(cx, 21.0, HEADER);
    assert!(selected(&view, cx).is_empty());
}

#[gpui::test]
fn the_toolbar_clears_the_selection_it_reads_from_the_table(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, rows(), Mode::Toolbar);

    click(cx, 21.0, row_y(0) + 60.0);
    assert_eq!(selected(&view, cx), ["a"]);

    cx.update(|window, cx| {
        window.blur(cx);
        window.focus_next(cx);
        window.focus_next(cx);
    });
    press(cx, "enter");
    assert!(
        selected(&view, cx).is_empty(),
        "after the search field, the next stop is Clear"
    );
}

#[gpui::test]
fn typing_in_the_toolbar_search_reports_each_edit(cx: &mut TestAppContext) {
    let (_, seen, cx) = open(cx, rows(), Mode::Toolbar);

    cx.update(|window, cx| window.focus_next(cx));
    cx.simulate_input("ab");

    assert_eq!(
        seen.searched.borrow().last().map(String::as_str),
        Some("ab")
    );
}

#[gpui::test]
fn keys_on_a_resize_handle_change_the_width_within_its_limits(cx: &mut TestAppContext) {
    let (_, seen, cx) = open(cx, rows(), Mode::Plain);

    cx.update(|window, cx| {
        for _ in 0..3 {
            window.focus_next(cx);
        }
    });
    press(cx, "right");
    press(cx, "right");
    press(cx, "left");
    let resized = seen.resized.borrow().clone();

    assert_eq!(
        resized
            .iter()
            .map(|(key, _)| key.as_str())
            .collect::<Vec<_>>(),
        ["name"; 3]
    );
    assert_eq!(resized[1].1 - resized[0].1, 10.0);
    assert_eq!(resized[1].1 - resized[2].1, 10.0);

    cx.update(|window, cx| {
        window.focus_next(cx);
        window.focus_next(cx);
    });
    press(cx, "end");
    assert_eq!(
        seen.resized.borrow().last().cloned(),
        Some(("qty".to_string(), 200.0))
    );

    press(cx, "home");
    assert_eq!(
        seen.resized.borrow().last().cloned(),
        Some(("qty".to_string(), 48.0))
    );
}

fn drag(cx: &mut VisualTestContext, from: (f32, f32), to: (f32, f32)) {
    let (from, to) = (point(px(from.0), px(from.1)), point(px(to.0), px(to.1)));

    cx.simulate_event(MouseMoveEvent {
        position: from,
        pressed_button: None,
        modifiers: Modifiers::default(),
    });
    cx.simulate_event(MouseDownEvent {
        position: from,
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
        first_mouse: false,
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));
    cx.simulate_event(MouseMoveEvent {
        position: to,
        pressed_button: Some(MouseButton::Left),
        modifiers: Modifiers::default(),
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));
    cx.simulate_event(MouseUpEvent {
        position: to,
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn dragging_a_handle_resizes_the_column_and_reports_it_once(cx: &mut TestAppContext) {
    let (_, seen, cx) = open(cx, rows(), Mode::Plain);

    drag(cx, (296.0, HEADER), (266.0, HEADER));
    let resized = seen.resized.borrow().clone();

    assert_eq!(resized.len(), 1);
    assert_eq!(resized[0].0, "name");
}

fn big() -> Rc<[Row]> {
    (0..10_000)
        .map(|index| Row {
            id: Box::leak(index.to_string().into_boxed_str()),
            name: Box::leak(format!("row {index}").into_boxed_str()),
            qty: index,
        })
        .collect::<Vec<_>>()
        .into()
}

#[gpui::test]
fn a_table_of_ten_thousand_rows_builds_only_the_rows_in_view(cx: &mut TestAppContext) {
    let (_, seen, _) = open(cx, big(), Mode::Virtual);

    assert!(seen.built.get() > 0);
    assert!(
        seen.built.get() < 40,
        "{} cells were built for 10,000 rows",
        seen.built.get()
    );
}

#[gpui::test]
fn a_plain_table_builds_every_row(cx: &mut TestAppContext) {
    let (_, seen, _) = open(cx, big(), Mode::Plain);

    assert_eq!(seen.built.get(), 10_000);
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
    }
}

#[gpui::test]
fn virtual_rows_are_one_tab_stop_moved_with_arrows_pages_home_and_end(cx: &mut TestAppContext) {
    let (view, seen, cx) = open(cx, big(), Mode::Virtual);

    cx.update(|window, cx| {
        for _ in 0..6 {
            window.focus_next(cx);
        }
    });
    press(cx, "space");
    assert_eq!(
        selected(&view, cx),
        ["0"],
        "after the header, Tab reaches the first row"
    );

    press(cx, "down");
    settle(cx);
    press(cx, "space");
    assert_eq!(selected(&view, cx), ["0", "1"]);

    press(cx, "end");
    settle(cx);
    press(cx, "space");
    assert_eq!(
        selected(&view, cx).last().unwrap(),
        "9999",
        "End scrolls to the last row"
    );
    assert!(
        names(&seen).len() < 40,
        "{} cells in the last frame",
        names(&seen).len()
    );

    press(cx, "home");
    settle(cx);
    press(cx, "pagedown");
    settle(cx);
    press(cx, "space");
    let page: usize = selected(&view, cx).last().unwrap().parse().unwrap();

    assert!(
        (2..=6).contains(&page),
        "a page is the rows in view minus one, got {page}"
    );

    press(cx, "up");
    settle(cx);
    press(cx, "space");
    assert_eq!(selected(&view, cx).last().unwrap(), &(page - 1).to_string());
}
