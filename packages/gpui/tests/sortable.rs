use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, MouseButton,
    MouseDownEvent, MouseMoveEvent, MouseUpEvent, Render, TestAppContext, VisualTestContext,
    Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Sortable, SortableLayout, Theme};

struct View {
    disabled: bool,
    handle: bool,
    items: Vec<&'static str>,
    layout: SortableLayout,
    locked_from: usize,
    max_height: Option<gpui::Pixels>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let locked_from = self.locked_from;
        let order = self.items.clone();

        div().w(px(400.0)).child(
            Sortable::new("list", |item: &&'static str| (*item).into())
                .items(self.items.clone())
                .layout(self.layout)
                .handle(self.handle)
                .disabled(self.disabled)
                .min_width(px(100.0))
                .when_some(self.max_height, |sortable, max| sortable.max_height(max))
                .locked(move |item| {
                    order.iter().position(|other| other == item).unwrap_or(0) >= locked_from
                })
                .on_items_change(move |items, _, cx| {
                    view.update(cx, |view, cx| {
                        view.items = items;
                        cx.notify();
                    })
                })
                .render_item(|item, _, _| div().child(*item).into_any_element()),
        )
    }
}

fn open(
    cx: &mut TestAppContext,
    layout: SortableLayout,
    handle: bool,
) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(move |_, _| View {
        disabled: false,
        handle,
        items: vec!["a", "b", "c", "d"],
        layout,
        locked_from: 99,
        max_height: None,
    });

    settle(cx);

    (view, cx)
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

fn items(view: &gpui::Entity<View>, cx: &mut VisualTestContext) -> String {
    view.read_with(cx, |view, _| view.items.concat())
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

const ROW: f32 = 45.0;

fn row_y(index: usize) -> f32 {
    ROW * index as f32 + 22.0
}

#[gpui::test]
fn dragging_an_item_down_moves_it_to_the_nearest_slot(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, false);

    drag(cx, (200.0, row_y(0)), (200.0, row_y(2) + 5.0));

    assert_eq!(items(&view, cx), "bcad");
}

#[gpui::test]
fn dragging_an_item_up_moves_it_before_the_others(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, false);

    drag(cx, (200.0, row_y(3)), (200.0, 2.0));

    assert_eq!(items(&view, cx), "dabc");
}

#[gpui::test]
fn a_press_without_a_move_changes_nothing(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, false);

    drag(cx, (200.0, row_y(1)), (202.0, row_y(1) + 2.0));

    assert_eq!(items(&view, cx), "abcd");
}

#[gpui::test]
fn with_a_handle_only_the_grip_starts_a_drag(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, true);

    drag(cx, (200.0, row_y(0)), (200.0, row_y(3)));
    assert_eq!(
        items(&view, cx),
        "abcd",
        "the body of the item does not drag"
    );

    drag(cx, (18.0, row_y(0)), (18.0, row_y(3)));
    assert_eq!(items(&view, cx), "bcda");
}

#[gpui::test]
fn the_keyboard_picks_up_moves_and_drops(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "down");
    press(cx, "down");
    assert_eq!(items(&view, cx), "abcd", "nothing is saved before the drop");

    press(cx, "space");
    assert_eq!(items(&view, cx), "bcad");

    press(cx, "space");
    press(cx, "up");
    press(cx, "up");
    press(cx, "up");
    press(cx, "space");
    assert_eq!(items(&view, cx), "abcd", "a stops at the first slot");
}

#[gpui::test]
fn escape_and_tab_cancel_a_keyboard_move(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "down");
    press(cx, "escape");
    press(cx, "space");
    assert_eq!(
        items(&view, cx),
        "abcd",
        "a drop after Escape is a new pick up, in place"
    );

    press(cx, "down");
    press(cx, "tab");
    press(cx, "space");
    assert_eq!(items(&view, cx), "abcd");
}

#[gpui::test]
fn arrows_that_do_not_fit_the_layout_do_nothing(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "right");
    press(cx, "space");
    assert_eq!(items(&view, cx), "abcd");
}

#[gpui::test]
fn in_a_row_only_left_and_right_move(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Horizontal, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "down");
    press(cx, "right");
    press(cx, "space");
    assert_eq!(items(&view, cx), "bacd");
}

#[gpui::test]
fn in_a_grid_up_and_down_move_by_row(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Grid, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "down");
    press(cx, "space");
    assert_eq!(
        items(&view, cx),
        "bcda",
        "four cells of 100px in 400px are one row: down clamps"
    );
}

#[gpui::test]
fn locked_items_stay_last_and_are_not_passed(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, false);

    view.update(cx, |view, cx| {
        view.locked_from = 2;
        cx.notify();
    });
    settle(cx);

    drag(cx, (200.0, row_y(0)), (200.0, row_y(3)));
    assert_eq!(items(&view, cx), "bacd", "a stops before the locked ones");

    drag(cx, (200.0, row_y(3)), (200.0, row_y(0)));
    assert_eq!(
        items(&view, cx),
        "bacd",
        "a locked item cannot be picked up"
    );
}

#[gpui::test]
fn disabled_turns_dragging_and_the_tab_stop_off(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, false);

    view.update(cx, |view, cx| {
        view.disabled = true;
        cx.notify();
    });
    settle(cx);

    drag(cx, (200.0, row_y(0)), (200.0, row_y(3)));
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "down");
    press(cx, "space");

    assert_eq!(items(&view, cx), "abcd");
}

#[gpui::test]
fn dragging_to_the_bottom_edge_scrolls_to_items_out_of_view(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, false);

    view.update(cx, |view, cx| {
        view.items = vec!["a", "b", "c", "d", "e", "f", "g", "h"];
        view.max_height = Some(px(135.0));
        cx.notify();
    });
    settle(cx);

    let from = (200.0, row_y(0));
    let (at, last) = (point(px(200.0), px(125.0)), point(px(200.0), px(125.0)));

    cx.simulate_event(MouseMoveEvent {
        position: point(px(from.0), px(from.1)),
        pressed_button: None,
        modifiers: Modifiers::default(),
    });
    cx.simulate_event(MouseDownEvent {
        position: point(px(from.0), px(from.1)),
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
        first_mouse: false,
    });
    settle(cx);
    cx.simulate_event(MouseMoveEvent {
        position: at,
        pressed_button: Some(MouseButton::Left),
        modifiers: Modifiers::default(),
    });

    for _ in 0..80 {
        settle(cx);
    }

    cx.simulate_event(MouseUpEvent {
        position: last,
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
    });
    settle(cx);

    assert_eq!(
        items(&view, cx),
        "bcdefgha",
        "a reached the last slot, which was out of view"
    );
}

fn press_and_move(cx: &mut VisualTestContext, from: (f32, f32), to: (f32, f32)) {
    cx.simulate_event(MouseMoveEvent {
        position: point(px(from.0), px(from.1)),
        pressed_button: None,
        modifiers: Modifiers::default(),
    });
    cx.simulate_event(MouseDownEvent {
        position: point(px(from.0), px(from.1)),
        button: MouseButton::Left,
        modifiers: Modifiers::default(),
        click_count: 1,
        first_mouse: false,
    });
    settle(cx);
    cx.simulate_event(MouseMoveEvent {
        position: point(px(to.0), px(to.1)),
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
fn a_drag_ends_when_the_app_removes_its_item(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, false);

    press_and_move(cx, (200.0, row_y(3)), (200.0, row_y(1)));
    view.update(cx, |view, cx| {
        view.items.truncate(3);
        cx.notify();
    });
    settle(cx);
    release(cx, (200.0, row_y(1)));

    assert_eq!(items(&view, cx), "abc");
}

#[gpui::test]
fn a_drag_follows_its_item_when_others_are_removed(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, false);

    press_and_move(cx, (200.0, row_y(2)), (200.0, row_y(2)));
    view.update(cx, |view, cx| {
        view.items.remove(0);
        cx.notify();
    });
    settle(cx);
    press_and_move_on(cx, (200.0, row_y(0)));
    release(cx, (200.0, row_y(0)));

    assert_eq!(items(&view, cx), "cbd");
}

fn press_and_move_on(cx: &mut VisualTestContext, to: (f32, f32)) {
    cx.simulate_event(MouseMoveEvent {
        position: point(px(to.0), px(to.1)),
        pressed_button: Some(MouseButton::Left),
        modifiers: Modifiers::default(),
    });
    settle(cx);
}

#[gpui::test]
fn a_drag_ends_when_the_list_becomes_disabled(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, false);

    press_and_move(cx, (200.0, row_y(0)), (200.0, row_y(3)));
    view.update(cx, |view, cx| {
        view.disabled = true;
        cx.notify();
    });
    settle(cx);
    release(cx, (200.0, row_y(3)));

    assert_eq!(items(&view, cx), "abcd");
}

#[gpui::test]
fn a_keyboard_lift_ends_when_the_item_loses_focus(cx: &mut TestAppContext) {
    let (view, cx) = open(cx, SortableLayout::Vertical, false);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");
    press(cx, "down");
    cx.update(|window, cx| window.blur(cx));
    settle(cx);
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "space");

    assert_eq!(
        items(&view, cx),
        "abcd",
        "the space after the blur picks up again"
    );
}
