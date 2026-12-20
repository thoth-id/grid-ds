use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, Render, SharedString,
    TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Theme, Tree, TreeNode};
use std::cell::{Cell, RefCell};
use std::rc::Rc;

#[derive(Default)]
struct Log {
    expanded: RefCell<Vec<String>>,
    selected: RefCell<Vec<String>>,
    labels: Cell<usize>,
}

struct View {
    log: Rc<Log>,
    nodes: Rc<[TreeNode]>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let (on_open, on_pick, on_label) = (self.log.clone(), self.log.clone(), self.log.clone());

        div().w(px(300.0)).child(
            Tree::new("files")
                .label("Files")
                .items(self.nodes.clone())
                .max_height(px(200.0))
                .on_expanded_change(move |ids, _, _| {
                    *on_open.expanded.borrow_mut() =
                        ids.iter().map(SharedString::to_string).collect();
                })
                .on_select(move |id, _, _| on_pick.selected.borrow_mut().push(id.to_string()))
                .render_label(move |node, _, _| {
                    on_label.labels.set(on_label.labels.get() + 1);
                    div()
                        .child(format!("{node:?}").len().to_string())
                        .into_any_element()
                }),
        )
    }
}

fn nodes() -> Rc<[TreeNode]> {
    Rc::from(vec![
        TreeNode::new("app", "app").children([
            TreeNode::new("app/lib", "lib").children([TreeNode::new("app/lib/x.ts", "x.ts")]),
            TreeNode::new("app/main.ts", "main.ts"),
        ]),
        TreeNode::new("docs", "docs").children([]),
        TreeNode::new("locked", "locked").disabled(true),
        TreeNode::new("readme", "README.md"),
    ])
}

fn open(cx: &mut TestAppContext, nodes: Rc<[TreeNode]>) -> (Rc<Log>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let log = Rc::new(Log::default());
    let shared = log.clone();
    let (_, cx) = cx.add_window_view(move |_, _| View { log: shared, nodes });

    cx.update(|window, cx| window.focus_next(cx));

    (log, cx)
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

fn type_text(cx: &mut VisualTestContext, text: &'static str) {
    cx.simulate_input(text);
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

fn expanded(log: &Log) -> Vec<String> {
    log.expanded.borrow().clone()
}

fn selected(log: &Log) -> Vec<String> {
    log.selected.borrow().clone()
}

#[gpui::test]
fn right_opens_a_folder_then_enters_it_and_left_closes_or_goes_to_the_parent(
    cx: &mut TestAppContext,
) {
    let (log, cx) = open(cx, nodes());

    press(cx, "right");
    assert_eq!(expanded(&log), ["app"]);

    press(cx, "right");
    press(cx, "enter");
    assert_eq!(
        selected(&log),
        ["app/lib"],
        "the second Right entered the folder"
    );

    press(cx, "right");
    press(cx, "right");
    press(cx, "enter");
    assert_eq!(selected(&log).last().unwrap(), "app/lib/x.ts");

    press(cx, "left");
    press(cx, "enter");
    assert_eq!(
        selected(&log).last().unwrap(),
        "app/lib",
        "Left on a file goes to its folder"
    );

    press(cx, "left");
    assert_eq!(expanded(&log), ["app"], "lib was closed, app is still open");
}

#[gpui::test]
fn up_down_home_end_move_and_enter_selects_but_not_a_disabled_row(cx: &mut TestAppContext) {
    let (log, cx) = open(cx, nodes());

    press(cx, "end");
    press(cx, "enter");
    assert_eq!(selected(&log), ["readme"]);

    press(cx, "up");
    press(cx, "enter");
    assert_eq!(selected(&log), ["readme"], "a disabled row is not selected");

    press(cx, "up");
    press(cx, "enter");
    assert_eq!(selected(&log), ["readme", "docs"]);

    press(cx, "home");
    press(cx, "space");
    assert_eq!(selected(&log).last().unwrap(), "app");
    assert_eq!(
        expanded(&log),
        ["docs", "app"],
        "selecting a folder also opens it"
    );
}

#[gpui::test]
fn star_opens_every_sibling_folder(cx: &mut TestAppContext) {
    let (log, cx) = open(cx, nodes());

    type_text(cx, "*");
    assert_eq!(expanded(&log), ["app", "docs"]);
}

#[gpui::test]
fn typing_jumps_to_the_next_row_that_starts_with_the_letters(cx: &mut TestAppContext) {
    let (log, cx) = open(cx, nodes());

    type_text(cx, "r");
    press(cx, "enter");
    assert_eq!(selected(&log), ["readme"]);

    type_text(cx, "e");
    press(cx, "enter");
    assert_eq!(
        selected(&log),
        ["readme", "readme"],
        "a second letter extends the first"
    );
}

#[gpui::test]
fn a_click_selects_and_toggles_a_folder_but_the_arrow_only_toggles(cx: &mut TestAppContext) {
    let (log, cx) = open(cx, nodes());

    cx.simulate_click(point(px(16.0), px(18.0)), Modifiers::default());
    assert_eq!(expanded(&log), ["app"], "the arrow opens");
    assert!(selected(&log).is_empty(), "the arrow does not select");

    cx.simulate_click(point(px(120.0), px(18.0)), Modifiers::default());
    assert_eq!(selected(&log), ["app"]);
    assert!(expanded(&log).is_empty(), "the row closes it");
}

#[gpui::test]
fn a_tree_of_ten_thousand_rows_builds_only_the_rows_in_view(cx: &mut TestAppContext) {
    let many: Rc<[TreeNode]> = (0..10_000)
        .map(|index| TreeNode::new(format!("n{index}"), format!("node {index}")))
        .collect::<Vec<_>>()
        .into();
    let (log, cx) = open(cx, many);

    assert!(log.labels.get() > 0);
    assert!(
        log.labels.get() < 40,
        "{} rows were drawn for 10,000",
        log.labels.get()
    );

    press(cx, "end");
    press(cx, "enter");
    assert_eq!(selected(&log), ["n9999"], "End scrolls to the last row");
}
