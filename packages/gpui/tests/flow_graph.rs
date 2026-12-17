use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Modifiers, MouseButton,
    MouseDownEvent, MouseUpEvent, Render, SharedString, TestAppContext, VisualTestContext, Window,
    div, point, prelude::*, px,
};
use grid_gpui::{
    Appearance, Density, FlowColumn, FlowEdge, FlowGraph, FlowNode, Theme,
};

#[derive(Default)]
struct View {
    selected: Option<SharedString>,
    events: Vec<Option<String>>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().size_full().child(
            FlowGraph::new("graph")
                .label("Routing")
                .columns([
                    FlowColumn::new("in", "Inputs"),
                    FlowColumn::new("ch", "Channels"),
                    FlowColumn::new("out", "Outputs"),
                ])
                .nodes([
                    FlowNode::new("mic", "in", "Mic"),
                    FlowNode::new("music", "in", "Music"),
                    FlowNode::new("c1", "ch", "Channel 1"),
                    FlowNode::new("c2", "ch", "Channel 2"),
                    FlowNode::new("me", "out", "Me"),
                ])
                .edges([
                    FlowEdge::new("mic", "c1"),
                    FlowEdge::new("music", "c2"),
                    FlowEdge::new("c2", "me"),
                ])
                .selected(self.selected.clone())
                .on_select(move |id, _, cx| {
                    view.update(cx, |view, cx| {
                        view.events.push(id.map(str::to_string));
                        view.selected = id.map(|id| id.to_string().into());
                        cx.notify();
                    })
                }),
        )
    }
}

fn open(cx: &mut TestAppContext) -> (gpui::Entity<View>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, _| View::default());

    for _ in 0..2 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
    }

    (view, cx)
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

fn click(cx: &mut VisualTestContext, x: f32, y: f32) {
    let position = point(px(x), px(y));

    cx.simulate_event(MouseDownEvent {
        button: MouseButton::Left,
        position,
        modifiers: Modifiers::default(),
        click_count: 1,
        first_mouse: false,
    });
    cx.simulate_event(MouseUpEvent {
        button: MouseButton::Left,
        position,
        modifiers: Modifiers::default(),
        click_count: 1,
    });
}

fn events(view: &gpui::Entity<View>, cx: &VisualTestContext) -> Vec<Option<String>> {
    view.read_with(cx, |view, _| view.events.clone())
}

#[gpui::test]
fn enter_selects_and_escape_or_a_second_enter_clears(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");
    press(cx, "enter");
    press(cx, "enter");
    press(cx, "escape");

    assert_eq!(
        events(&view, cx),
        [Some("mic".into()), None, Some("mic".into()), None]
    );
}

#[gpui::test]
fn arrows_move_inside_a_column_and_to_the_nearest_linked_card(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "down");
    press(cx, "right");
    press(cx, "enter");
    press(cx, "right");
    press(cx, "enter");
    press(cx, "left");
    press(cx, "home");
    press(cx, "enter");

    assert_eq!(
        events(&view, cx),
        [Some("c2".into()), Some("me".into()), Some("c1".into())]
    );
}

#[gpui::test]
fn the_graph_is_one_tab_stop_that_follows_the_last_card(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "end");
    cx.update(|window, cx| window.focus_next(cx));
    cx.update(|window, cx| window.focus_prev(cx));
    press(cx, "enter");

    assert_eq!(events(&view, cx), [Some("music".into())]);
}

#[gpui::test]
fn clicking_a_card_selects_it_and_clicking_empty_space_clears(cx: &mut TestAppContext) {
    let (view, cx) = open(cx);

    click(cx, 60.0, 60.0);
    click(cx, 500.0, 25.0);

    assert_eq!(events(&view, cx), [Some("mic".into()), None]);
}
