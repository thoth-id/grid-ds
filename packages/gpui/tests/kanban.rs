use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, MouseButton,
    MouseDownEvent, MouseMoveEvent, MouseUpEvent, Render, TestAppContext, VisualTestContext,
    Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Kanban, KanbanColumn, KanbanMove, KanbanPosition, Theme};
use std::cell::RefCell;
use std::rc::Rc;

struct View {
    columns: Vec<KanbanColumn<&'static str>>,
    disabled: bool,
    handle: bool,
    max_height: Option<gpui::Pixels>,
    moves: Rc<RefCell<Vec<KanbanMove>>>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let moves = self.moves.clone();

        div().w(px(600.0)).child(
            Kanban::new("board", |card: &&'static str| (*card).into())
                .columns(self.columns.clone())
                .disabled(self.disabled)
                .handle(self.handle)
                .when_some(self.max_height, |board, max| board.max_height(max))
                .on_columns_change(move |columns, moved, _, cx| {
                    moves.borrow_mut().push(moved);
                    view.update(cx, |view, cx| {
                        view.columns = columns;
                        cx.notify();
                    })
                })
                .render_card(|card, _, _| div().child(*card).into_any_element()),
        )
    }
}

fn open(
    cx: &mut TestAppContext,
    handle: bool,
) -> (
    gpui::Entity<View>,
    Rc<RefCell<Vec<KanbanMove>>>,
    &mut VisualTestContext,
) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let moves = Rc::new(RefCell::new(Vec::new()));
    let shared = moves.clone();
    let (view, cx) = cx.add_window_view(move |_, _| View {
        columns: vec![
            KanbanColumn::new("a", "A").items(["a1", "a2", "a3"]),
            KanbanColumn::new("b", "B").limit(1).items(["b1"]),
            KanbanColumn::new("c", "C"),
        ],
        disabled: false,
        handle,
        max_height: None,
        moves: shared,
    });

    settle(cx);

    (view, moves, cx)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
    }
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
    settle(cx);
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
    settle(cx);
    cx.simulate_event(MouseMoveEvent {
        position: to,
        pressed_button: Some(MouseButton::Left),
        modifiers: Modifiers::default(),
    });
    settle(cx);
    cx.simulate_event(MouseUpEvent {
        position: to,
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
    });
    settle(cx);
}

fn board(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> String {
    view.read_with(cx, |view, _| {
        view.columns
            .iter()
            .map(|column| column.items.concat())
            .collect::<Vec<_>>()
            .join("|")
    })
}

const FIRST_CARD: f32 = 60.0;
const CARD: f32 = 45.0;

fn card_y(index: usize) -> f32 {
    FIRST_CARD + CARD * index as f32
}

#[gpui::test]
fn a_card_dropped_in_another_column_lands_by_the_height_of_the_pointer(cx: &mut TestAppContext) {
    let (view, moves, cx) = open(cx, false);

    drag(cx, (100.0, card_y(0)), (300.0, 46.0));

    assert_eq!(board(&view, cx), "a2a3|a1b1|");
    assert_eq!(
        moves.borrow()[0],
        KanbanMove {
            item_id: "a1".into(),
            from: KanbanPosition {
                column: "a".into(),
                index: 0
            },
            to: KanbanPosition {
                column: "b".into(),
                index: 0
            },
        }
    );
}

#[gpui::test]
fn a_card_dropped_below_the_others_of_its_column_goes_last(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, false);

    drag(cx, (100.0, card_y(0)), (100.0, card_y(3)));

    assert_eq!(board(&view, cx), "a2a3a1|b1|");
}

#[gpui::test]
fn an_empty_column_takes_a_dropped_card(cx: &mut TestAppContext) {
    let (view, moves, cx) = open(cx, false);

    drag(cx, (100.0, card_y(2)), (500.0, 120.0));

    assert_eq!(board(&view, cx), "a1a2|b1|a3");
    assert_eq!(
        moves.borrow()[0].to,
        KanbanPosition {
            column: "c".into(),
            index: 0
        }
    );
}

#[gpui::test]
fn a_card_put_back_where_it_was_reports_nothing(cx: &mut TestAppContext) {
    let (view, moves, cx) = open(cx, false);

    drag(cx, (100.0, card_y(1)), (102.0, card_y(1) + 3.0));
    drag(cx, (100.0, card_y(1)), (100.0, card_y(1) + 12.0));

    assert_eq!(board(&view, cx), "a1a2a3|b1|");
    assert!(moves.borrow().is_empty());
}

#[gpui::test]
fn with_a_handle_only_the_grip_drags(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, true);

    drag(cx, (100.0, card_y(0)), (500.0, 120.0));
    assert_eq!(board(&view, cx), "a1a2a3|b1|");

    drag(cx, (18.0, card_y(0)), (500.0, 120.0));
    assert_eq!(board(&view, cx), "a2a3|b1|a1");
}

#[gpui::test]
fn the_keyboard_moves_a_card_down_and_across_columns(cx: &mut TestAppContext) {
    let (view, moves, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "down");
    press(cx, "right");
    press(cx, "right");
    assert_eq!(
        board(&view, cx),
        "a1a2a3|b1|",
        "nothing is saved before the drop"
    );

    press(cx, "space");
    assert_eq!(
        board(&view, cx),
        "a2a3|b1|a1",
        "the second column was passed, the third has room at 0"
    );
    assert_eq!(moves.borrow().len(), 1);
}

#[gpui::test]
fn left_at_the_first_column_and_up_at_the_top_change_nothing(cx: &mut TestAppContext) {
    let (view, moves, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "left");
    press(cx, "up");
    press(cx, "space");

    assert_eq!(board(&view, cx), "a1a2a3|b1|");
    assert!(moves.borrow().is_empty());
}

#[gpui::test]
fn escape_drops_the_pick_up(cx: &mut TestAppContext) {
    let (view, moves, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "right");
    press(cx, "escape");
    press(cx, "space");
    press(cx, "space");

    assert_eq!(board(&view, cx), "a1a2a3|b1|");
    assert!(moves.borrow().is_empty());
}

#[gpui::test]
fn arrows_move_focus_between_cards_before_a_pick_up(cx: &mut TestAppContext) {
    let (view, moves, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "down");
    press(cx, "down");
    press(cx, "down");
    press(cx, "space");
    press(cx, "right");
    press(cx, "space");

    assert_eq!(
        board(&view, cx),
        "a1a2|b1a3|",
        "focus stopped at the last card, then went to the shorter column"
    );
    assert_eq!(moves.borrow().len(), 1);
}

#[gpui::test]
fn home_and_end_go_to_the_first_and_last_card_of_the_column(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "end");
    press(cx, "space");
    press(cx, "up");
    press(cx, "space");
    assert_eq!(board(&view, cx), "a1a3a2|b1|");

    press(cx, "home");
    press(cx, "space");
    press(cx, "down");
    press(cx, "space");
    assert_eq!(board(&view, cx), "a3a1a2|b1|");
}

#[gpui::test]
fn left_and_right_skip_empty_columns_and_stay_at_the_edges(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "left");
    press(cx, "right");
    press(cx, "right");
    press(cx, "space");
    press(cx, "left");
    press(cx, "space");

    assert_eq!(
        board(&view, cx),
        "b1a1a2a3||",
        "the empty column was not a stop, so b1 was the card in hand"
    );
}

#[gpui::test]
fn the_board_is_one_tab_stop_that_returns_to_the_last_card(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "right");
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "right");
    press(cx, "space");

    assert_eq!(
        board(&view, cx),
        "a1a2a3||b1",
        "Tab came back to b1, not to the first card"
    );
}

#[gpui::test]
fn the_tab_stop_falls_back_to_a_neighbour_when_its_card_goes(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "down");
    press(cx, "down");
    cx.update(|window, cx| window.blur(cx));
    view.update(cx, |view, cx| {
        view.columns[0].items.pop();
        cx.notify();
    });
    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "up");
    press(cx, "space");

    assert_eq!(board(&view, cx), "a2a1|b1|", "a2 was the nearest card");
}

#[gpui::test]
fn disabled_turns_dragging_off(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, false);

    view.update(cx, |view, cx| {
        view.disabled = true;
        cx.notify();
    });
    settle(cx);

    drag(cx, (100.0, card_y(0)), (500.0, 120.0));
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "right");
    press(cx, "space");

    assert_eq!(board(&view, cx), "a1a2a3|b1|");
}

#[gpui::test]
fn dragging_to_the_bottom_edge_scrolls_to_a_card_out_of_view(cx: &mut TestAppContext) {
    let (view, moves, cx) = open(cx, false);

    view.update(cx, |view, cx| {
        view.columns[0] =
            KanbanColumn::new("a", "A").items(["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"]);
        view.max_height = Some(px(200.0));
        cx.notify();
    });
    settle(cx);

    let (from, to) = (point(px(100.0), px(card_y(0))), point(px(100.0), px(190.0)));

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
    settle(cx);
    cx.simulate_event(MouseMoveEvent {
        position: to,
        pressed_button: Some(MouseButton::Left),
        modifiers: Modifiers::default(),
    });

    for _ in 0..80 {
        settle(cx);
    }

    cx.simulate_event(MouseUpEvent {
        position: to,
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
    });
    settle(cx);

    assert_eq!(board(&view, cx), "a2a3a4a5a6a7a8a1|b1|");
    assert_eq!(moves.borrow()[0].to.index, 7);
}

#[gpui::test]
fn dragging_to_the_right_edge_scrolls_the_board_to_a_column_out_of_view(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, false);

    view.update(cx, |view, cx| {
        view.columns
            .extend((0..4).map(|n| KanbanColumn::new(format!("x{n}"), format!("X{n}"))));
        cx.notify();
    });
    settle(cx);

    let (from, to) = (point(px(100.0), px(card_y(0))), point(px(590.0), px(120.0)));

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
    settle(cx);
    cx.simulate_event(MouseMoveEvent {
        position: to,
        pressed_button: Some(MouseButton::Left),
        modifiers: Modifiers::default(),
    });

    for _ in 0..120 {
        settle(cx);
    }

    cx.simulate_event(MouseUpEvent {
        position: to,
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
    });
    settle(cx);

    assert_eq!(
        board(&view, cx),
        "a2a3|b1|||||a1",
        "the last column was out of view"
    );
}

fn press_and_move(cx: &mut VisualTestContext, from: (f32, f32), to: (f32, f32)) {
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
    settle(cx);
    cx.simulate_event(MouseMoveEvent {
        position: to,
        pressed_button: Some(MouseButton::Left),
        modifiers: Modifiers::default(),
    });
    settle(cx);
}

fn release(cx: &mut VisualTestContext, at: (f32, f32)) {
    cx.simulate_event(MouseUpEvent {
        position: point(px(at.0), px(at.1)),
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
    });
    settle(cx);
}

#[gpui::test]
fn a_drag_ends_when_the_app_removes_its_card(cx: &mut TestAppContext) {
    let (view, moves, cx) = open(cx, false);

    press_and_move(cx, (100.0, card_y(2)), (500.0, 120.0));
    view.update(cx, |view, cx| {
        view.columns[0].items.pop();
        cx.notify();
    });
    settle(cx);
    release(cx, (500.0, 120.0));

    assert_eq!(board(&view, cx), "a1a2|b1|");
    assert!(moves.borrow().is_empty());
}

#[gpui::test]
fn a_drag_ends_when_the_app_removes_the_column_it_is_over(cx: &mut TestAppContext) {
    let (view, moves, cx) = open(cx, false);

    press_and_move(cx, (100.0, card_y(0)), (500.0, 120.0));
    view.update(cx, |view, cx| {
        view.columns.pop();
        cx.notify();
    });
    settle(cx);
    release(cx, (500.0, 120.0));

    assert_eq!(board(&view, cx), "a1a2a3|b1");
    assert!(moves.borrow().is_empty());
}

#[gpui::test]
fn a_drag_follows_its_card_when_others_are_removed(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, false);

    press_and_move(cx, (100.0, card_y(2)), (500.0, 120.0));
    view.update(cx, |view, cx| {
        view.columns[0].items.remove(0);
        cx.notify();
    });
    settle(cx);
    release(cx, (500.0, 120.0));

    assert_eq!(board(&view, cx), "a2|b1|a3");
}

#[gpui::test]
fn a_drag_ends_when_the_board_becomes_disabled(cx: &mut TestAppContext) {
    let (view, moves, cx) = open(cx, false);

    press_and_move(cx, (100.0, card_y(0)), (500.0, 120.0));
    view.update(cx, |view, cx| {
        view.disabled = true;
        cx.notify();
    });
    settle(cx);
    release(cx, (500.0, 120.0));

    assert_eq!(board(&view, cx), "a1a2a3|b1|");
    assert!(moves.borrow().is_empty());
}

#[gpui::test]
fn a_keyboard_lift_ends_when_the_card_loses_focus(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "right");
    cx.update(|window, cx| window.blur(cx));
    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");

    assert_eq!(
        board(&view, cx),
        "a1a2a3|b1|",
        "the space after the blur picks up again"
    );
}
