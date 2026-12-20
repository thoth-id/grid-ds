use gpui::{
    Context, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Render, TestAppContext,
    VisualTestContext, Window, div, prelude::*,
};
use grid_gpui::{
    Appearance, Density, SendCell, SendColumn, SendMatrix, SendRow, SendValues, Theme,
};

#[derive(Default)]
struct View {
    events: Vec<String>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (cells, hidden) = (cx.entity(), cx.entity());
        let mut values = SendValues::new();

        values.set(
            "mic",
            "chat",
            SendCell {
                level: 40.0,
                on: true,
            },
        );

        div().size_full().child(
            SendMatrix::new("mixer", "Mixer")
                .rows([SendRow::new("mic", "Mic")])
                .columns([SendColumn::new("chat", "Chat")])
                .value(values)
                .on_cell_change(move |row, column, cell, _, cx| {
                    cells.update(cx, |view, _| {
                        view.events
                            .push(format!("{row}/{column} {} {}", cell.level, cell.on))
                    });
                })
                .on_hidden_change(move |column, is_hidden, _, cx| {
                    hidden.update(cx, |view, _| {
                        view.events.push(format!("{column} hidden {is_hidden}"))
                    });
                }),
        )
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
}

#[gpui::test]
fn tab_visits_the_header_button_then_each_send_and_its_switch(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, _| View::default());
    cx.update(|window, cx| window.draw(cx).clear(cx));

    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "up");
    cx.update(|window, cx| window.focus_next(cx));
    press(cx, "enter");

    assert_eq!(
        view.read_with(cx, |view, _| view.events.clone()),
        ["chat hidden true", "mic/chat 41 true", "mic/chat 40 false"]
    );
}

struct Dashed {
    events: Vec<String>,
}

impl Render for Dashed {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let cells = cx.entity();
        let mut values = SendValues::new();

        for (row, column) in [("a-b", "c"), ("a-b", "b-c"), ("a", "c"), ("a", "b-c")] {
            values.set(
                row,
                column,
                SendCell {
                    level: 0.0,
                    on: true,
                },
            );
        }

        div().size_full().child(
            SendMatrix::new("mixer", "Mixer")
                .rows([SendRow::new("a-b", "AB"), SendRow::new("a", "A")])
                .columns([SendColumn::new("c", "C"), SendColumn::new("b-c", "BC")])
                .value(values)
                .on_cell_change(move |row, column, cell, _, cx| {
                    cells.update(cx, |view, _| {
                        view.events.push(format!("{row}/{column} {}", cell.level))
                    });
                }),
        )
    }
}

#[gpui::test]
fn ids_with_dashes_do_not_make_two_sends_one_control(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|_, _| Dashed { events: Vec::new() });
    cx.update(|window, cx| window.draw(cx).clear(cx));

    for _ in 0..40 {
        cx.update(|window, cx| window.focus_next(cx));
        press(cx, "up");
    }

    let mut events = view.read_with(cx, |view, _| view.events.clone());

    events.sort();
    events.dedup();
    assert_eq!(events, ["a-b/b-c 1", "a-b/c 1", "a/b-c 1", "a/c 1"]);
}
