use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, TestAppContext,
    VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, IconButton, IconName, List, ListActions, ListRow, Theme};
use std::cell::Cell;
use std::rc::Rc;

struct View {
    built: Rc<Cell<usize>>,
    clicks: Rc<Cell<usize>>,
    deletes: Rc<Cell<usize>>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let (clicks, deletes, built) = (
            self.clicks.clone(),
            self.deletes.clone(),
            self.built.clone(),
        );

        div()
            .w(px(400.0))
            .child(
                List::new("notes")
                    .label("Notes")
                    .child(ListRow::new("plain", "Plain").description("Not clickable"))
                    .child(
                        ListRow::new("saved", "Saved notes")
                            .on_click(move |_, _, _| clicks.set(clicks.get() + 1))
                            .child(
                                ListActions::new().child(
                                    IconButton::new(
                                        "delete",
                                        "Delete saved notes",
                                        IconName::Delete,
                                    )
                                    .on_click(move |_, _, _| deletes.set(deletes.get() + 1)),
                                ),
                            ),
                    ),
            )
            .child(
                List::new("large")
                    .height(px(200.0))
                    .rows(10_000, move |index, _, _| {
                        built.set(built.get() + 1);
                        ListRow::new(("row", index), format!("Row {index}"))
                    }),
            )
    }
}

fn open(cx: &mut TestAppContext) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    cx.add_window_view(|_, _| View {
        built: Rc::default(),
        clicks: Rc::default(),
        deletes: Rc::default(),
    })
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
}

#[gpui::test]
fn only_a_row_with_a_handler_reacts_and_its_actions_do_not_trigger_it(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);
    let (clicks, deletes) =
        view.read_with(cx, |view, _| (view.clicks.clone(), view.deletes.clone()));

    cx.simulate_click(point(px(40.0), px(20.0)), Modifiers::default());
    assert_eq!(clicks.get(), 0, "the first row has no handler");

    cx.simulate_click(point(px(40.0), px(80.0)), Modifiers::default());
    assert_eq!(clicks.get(), 1);

    cx.simulate_click(point(px(374.0), px(80.0)), Modifiers::default());
    assert_eq!(
        (clicks.get(), deletes.get()),
        (1, 1),
        "an action does not click the row"
    );
}

#[gpui::test]
fn tab_reaches_the_row_then_its_action_and_enter_clicks(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);
    let (clicks, deletes) =
        view.read_with(cx, |view, _| (view.clicks.clone(), view.deletes.clone()));

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");
    assert_eq!(clicks.get(), 1);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");
    assert_eq!(deletes.get(), 1);
}

#[gpui::test]
fn a_large_list_builds_only_the_rows_in_view(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);
    let built = view.read_with(cx, |view, _| view.built.clone());

    assert!(built.get() > 0, "the rows in view are built");
    assert!(
        built.get() < 60,
        "{} rows were built for 10,000",
        built.get()
    );
}
