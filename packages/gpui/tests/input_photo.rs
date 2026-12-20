use gpui::{
    Context, Entity, IntoElement, KeyUpEvent, Keystroke, Render, TestAppContext, VisualTestContext,
    Window, div, prelude::*,
};
use grid_gpui::{Appearance, Density, InputPhoto, PickedFile, Theme};

struct View {
    photo: Option<PickedFile>,
    changes: Vec<Option<String>>,
    locked: bool,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().size_full().child(
            InputPhoto::new("photo")
                .locked(self.locked)
                .value(self.photo.clone())
                .on_value_change(move |photo, _, cx| {
                    let photo = photo.clone();

                    view.update(cx, |view, cx| {
                        view.changes
                            .push(photo.as_ref().map(|photo| photo.name.to_string()));
                        view.photo = photo;
                        cx.notify();
                    });
                }),
        )
    }
}

fn open<'a>(
    photo: Option<PickedFile>,
    locked: bool,
    cx: &'a mut TestAppContext,
) -> (Entity<View>, &'a mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let (view, cx) = cx.add_window_view(|_, _| View {
        photo,
        changes: Vec::new(),
        locked,
    });

    settle(cx);

    (view, cx)
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

fn activate_after(cx: &mut VisualTestContext, stops: usize) {
    for _ in 0..stops {
        cx.update(|window, cx| window.focus_next(cx));
    }

    settle(cx);
    cx.simulate_keystrokes("enter");
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse("enter").expect("valid keystroke"),
    });
    settle(cx);
}

fn changes(view: &Entity<View>, cx: &mut VisualTestContext) -> Vec<Option<String>> {
    view.read_with(cx, |view, _| view.changes.clone())
}

#[gpui::test]
fn remove_photo_empties_the_value(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(PickedFile::new("photo.jpg", 10)), false, cx);

    activate_after(cx, 2);

    assert_eq!(changes(&view, cx), [None]);
}

#[gpui::test]
fn a_locked_field_has_no_remove_button(cx: &mut TestAppContext) {
    let (view, cx) = open(Some(PickedFile::new("photo.jpg", 10)), true, cx);

    activate_after(cx, 2);

    assert!(changes(&view, cx).is_empty());
}

#[gpui::test]
fn the_answer_of_the_file_dialog_is_ignored_when_the_field_was_locked_meanwhile(
    cx: &mut TestAppContext,
) {
    let path = std::env::temp_dir().join(format!("grid-gpui-photo-{}.png", std::process::id()));

    std::fs::write(&path, [0_u8; 8]).expect("temp file");

    let (view, cx) = open(None, false, cx);

    activate_after(cx, 1);
    assert!(cx.did_prompt_for_paths());

    view.update(cx, |view, cx| {
        view.locked = true;
        cx.notify();
    });
    settle(cx);

    let chosen = path.clone();

    cx.simulate_path_prompt_response(move |_| Some(vec![chosen]));
    settle(cx);
    std::fs::remove_file(&path).ok();

    assert!(changes(&view, cx).is_empty());
}
