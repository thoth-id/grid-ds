use gpui::{
    AppContext, Context, Entity, IntoElement, Pixels, Render, TestAppContext, VisualTestContext,
    Window, div, prelude::*, px,
};
use grid_gpui::{
    Appearance, ChatComposer, ChatComposerContext, Density, IconButton, IconName, InputState, Theme,
};
use std::cell::{Cell, RefCell};
use std::rc::Rc;

struct View {
    state: Entity<InputState>,
    sent: Rc<RefCell<Vec<String>>>,
    height: Rc<Cell<Pixels>>,
    can_send: bool,
    disabled: bool,
    max_rows: usize,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let sent = self.sent.clone();
        let height = self.height.clone();
        let composer = ChatComposer::new("composer", &self.state)
            .disabled(self.disabled)
            .max_rows(self.max_rows);

        div()
            .w(px(400.0))
            .on_children_prepainted(move |bounds, _, _| height.set(bounds[0].size.height))
            .child(if self.can_send {
                composer.on_send(move |text, _, _| sent.borrow_mut().push(text.to_string()))
            } else {
                composer
            })
    }
}

fn open(
    cx: &mut TestAppContext,
    can_send: bool,
) -> (
    Entity<View>,
    Rc<RefCell<Vec<String>>>,
    &mut VisualTestContext,
) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let sent = Rc::new(RefCell::new(Vec::new()));
    let log = sent.clone();
    let (view, cx) = cx.add_window_view(move |window, cx| View {
        state: cx.new(|cx| InputState::multi_line(window, cx)),
        sent: log,
        height: Rc::new(Cell::new(px(0.0))),
        can_send,
        disabled: false,
        max_rows: 3,
    });

    cx.update(|window, _| window.activate_window());
    cx.update(|window, cx| {
        let state = view.read(cx).state.clone();

        state.update(cx, |state, cx| state.focus(window, cx));
    });
    settle(cx);

    (view, sent, cx)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
    }
}

fn text(view: &Entity<View>, cx: &mut VisualTestContext) -> String {
    view.read_with(cx, |view, cx| view.state.read(cx).value().to_string())
}

fn height(view: &Entity<View>, cx: &mut VisualTestContext) -> f32 {
    f32::from(view.read_with(cx, |view, _| view.height.get()))
}

#[gpui::test]
fn enter_sends_the_trimmed_text_and_clears_the_box(cx: &mut TestAppContext) {
    let (view, sent, cx) = open(cx, true);

    cx.simulate_input("  hello  ");
    cx.simulate_keystrokes("enter");

    assert_eq!(*sent.borrow(), ["hello"]);
    assert_eq!(text(&view, cx), "");
}

#[gpui::test]
fn shift_enter_breaks_the_line_without_sending(cx: &mut TestAppContext) {
    let (view, sent, cx) = open(cx, true);

    cx.simulate_input("one");
    cx.simulate_keystrokes("shift-enter");
    cx.simulate_input("two");

    assert!(sent.borrow().is_empty());
    assert_eq!(text(&view, cx), "one\ntwo");

    cx.simulate_keystrokes("enter");
    assert_eq!(*sent.borrow(), ["one\ntwo"]);
}

#[gpui::test]
fn blank_text_is_not_sent_and_stays(cx: &mut TestAppContext) {
    let (view, sent, cx) = open(cx, true);

    cx.simulate_input("   ");
    cx.simulate_keystrokes("enter");

    assert!(sent.borrow().is_empty());
    assert_eq!(text(&view, cx), "   ");
}

#[gpui::test]
fn without_on_send_enter_keeps_the_text(cx: &mut TestAppContext) {
    let (view, sent, cx) = open(cx, false);

    cx.simulate_input("draft");
    cx.simulate_keystrokes("enter");

    assert!(sent.borrow().is_empty());
    assert_eq!(text(&view, cx), "draft");
}

#[gpui::test]
fn a_disabled_composer_does_not_send(cx: &mut TestAppContext) {
    let (view, sent, cx) = open(cx, true);

    cx.simulate_input("hello");
    view.update(cx, |view, cx| {
        view.disabled = true;
        cx.notify();
    });
    settle(cx);
    cx.simulate_keystrokes("enter");

    assert!(sent.borrow().is_empty());
    assert_eq!(text(&view, cx), "hello");
}

#[gpui::test]
fn the_box_grows_with_the_text_up_to_max_rows(cx: &mut TestAppContext) {
    let (view, _, cx) = open(cx, true);
    let padding = 2.0 * 12.0 + 1.0;
    let control = 36.0 + padding;

    assert_eq!(
        height(&view, cx),
        control,
        "one line is as tall as a control"
    );

    cx.simulate_input("one");
    cx.simulate_keystrokes("shift-enter");
    cx.simulate_input("two");
    settle(cx);
    assert_eq!(height(&view, cx), control + 20.0);

    for _ in 0..6 {
        cx.simulate_keystrokes("shift-enter");
        cx.simulate_input("more");
    }
    settle(cx);
    assert_eq!(height(&view, cx), control + 40.0, "three lines is the most");
}

#[gpui::test]
fn the_action_can_send_from_its_own_button(cx: &mut TestAppContext) {
    struct Custom {
        state: Entity<InputState>,
        sent: Rc<RefCell<Vec<String>>>,
        context: Rc<RefCell<Option<ChatComposerContext>>>,
    }

    impl Render for Custom {
        fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
            let sent = self.sent.clone();
            let seen = self.context.clone();

            ChatComposer::new("composer", &self.state)
                .on_send(move |text, _, _| sent.borrow_mut().push(text.to_string()))
                .action(move |context, _, _| {
                    *seen.borrow_mut() = Some(context);

                    IconButton::new("go", "Go", IconName::ArrowUpward)
                })
        }
    }

    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let sent = Rc::new(RefCell::new(Vec::new()));
    let context = Rc::new(RefCell::new(None));
    let (log, seen) = (sent.clone(), context.clone());
    let (_, cx) = cx.add_window_view(move |window, cx| Custom {
        state: cx.new(|cx| InputState::multi_line(window, cx).with_value(" typed ", window, cx)),
        sent: log,
        context: seen,
    });

    settle(cx);

    let context = context.borrow().clone().expect("the action was built");

    assert!(!context.empty && !context.disabled);
    assert_eq!(context.value, " typed ");

    cx.update(|window, cx| context.send(window, cx));
    assert_eq!(*sent.borrow(), ["typed"]);
}
