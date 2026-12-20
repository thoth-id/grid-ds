use gpui::{
    Context, Entity, ExternalPaths, FileDropEvent, IntoElement, KeyUpEvent, Keystroke, Render,
    TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{Appearance, Density, InputFile, PickedFile, Theme};
use std::path::PathBuf;

struct Folder(PathBuf);

impl Folder {
    fn new(name: &str) -> Self {
        let path = std::env::temp_dir().join(format!("grid-gpui-{name}-{}", std::process::id()));

        std::fs::create_dir_all(&path).expect("temp folder");

        Self(path)
    }

    fn file(&self, name: &str, bytes: usize) -> PathBuf {
        let path = self.0.join(name);

        std::fs::write(&path, vec![0_u8; bytes]).expect("temp file");

        path
    }
}

impl Drop for Folder {
    fn drop(&mut self) {
        std::fs::remove_dir_all(&self.0).ok();
    }
}

struct View {
    files: Vec<PickedFile>,
    changes: usize,
    multiple: bool,
    locked: bool,
    rejected: Vec<&'static str>,
}

impl Render for View {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        div().size_full().child(
            div().debug_selector(|| "field".into()).child(
                InputFile::new("documents")
                    .default_rejected(self.rejected.clone())
                    .multiple(self.multiple)
                    .locked(self.locked)
                    .accept([".pdf", "image/png"])
                    .max_size(1000)
                    .max_files(2)
                    .value(self.files.clone())
                    .on_value_change(move |files, _, cx| {
                        let files = files.clone();

                        view.update(cx, |view, cx| {
                            view.files = files;
                            view.changes += 1;
                            cx.notify();
                        });
                    }),
            ),
        )
    }
}

fn open<'a>(
    files: Vec<PickedFile>,
    multiple: bool,
    locked: bool,
    cx: &'a mut TestAppContext,
) -> (Entity<View>, &'a mut VisualTestContext) {
    open_with(files, multiple, locked, Vec::new(), cx)
}

fn open_with<'a>(
    files: Vec<PickedFile>,
    multiple: bool,
    locked: bool,
    rejected: Vec<&'static str>,
    cx: &'a mut TestAppContext,
) -> (Entity<View>, &'a mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });
    let (view, cx) = cx.add_window_view(|_, _| View {
        files,
        changes: 0,
        multiple,
        locked,
        rejected,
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

fn drop_files(cx: &mut VisualTestContext, paths: Vec<PathBuf>) {
    let position = point(px(100.0), px(60.0));

    cx.simulate_event(FileDropEvent::Entered {
        position,
        paths: ExternalPaths(paths.into_iter().collect()),
    });
    settle(cx);
    cx.simulate_event(FileDropEvent::Submit { position });
    cx.simulate_event(FileDropEvent::Exited);
    cx.simulate_event(FileDropEvent::Ended);
    settle(cx);
}

fn names(view: &Entity<View>, cx: &mut VisualTestContext) -> Vec<String> {
    view.read_with(cx, |view, _| {
        view.files
            .iter()
            .map(|file| file.name.to_string())
            .collect()
    })
}

fn changes(view: &Entity<View>, cx: &mut VisualTestContext) -> usize {
    view.read_with(cx, |view, _| view.changes)
}

#[gpui::test]
fn a_dropped_file_that_passes_every_rule_is_added(cx: &mut TestAppContext) {
    let folder = Folder::new("added");
    let (view, cx) = open(Vec::new(), true, false, cx);

    drop_files(cx, vec![folder.file("contract.PDF", 600)]);

    assert_eq!(names(&view, cx), ["contract.PDF"]);
    assert_eq!(view.read_with(cx, |view, _| view.files[0].size), 600);
}

#[gpui::test]
fn files_of_the_wrong_type_or_size_are_not_added(cx: &mut TestAppContext) {
    let folder = Folder::new("rejected");
    let (view, cx) = open(Vec::new(), true, false, cx);

    drop_files(
        cx,
        vec![folder.file("notes.txt", 10), folder.file("big.pdf", 5000)],
    );

    assert!(names(&view, cx).is_empty());
    assert_eq!(changes(&view, cx), 0);
}

#[gpui::test]
fn a_multiple_field_stops_at_the_limit_and_keeps_the_good_ones(cx: &mut TestAppContext) {
    let folder = Folder::new("limit");
    let (view, cx) = open(Vec::new(), true, false, cx);

    drop_files(
        cx,
        vec![
            folder.file("a.pdf", 1),
            folder.file("b.pdf", 2),
            folder.file("c.pdf", 3),
        ],
    );

    assert_eq!(names(&view, cx), ["a.pdf", "b.pdf"]);
}

#[gpui::test]
fn files_already_held_are_not_added_twice(cx: &mut TestAppContext) {
    let folder = Folder::new("twice");
    let (view, cx) = open(vec![PickedFile::new("a.pdf", 1)], true, false, cx);

    drop_files(cx, vec![folder.file("a.pdf", 1), folder.file("b.pdf", 2)]);

    assert_eq!(names(&view, cx), ["a.pdf", "b.pdf"]);
}

#[gpui::test]
fn a_field_of_one_file_replaces_it(cx: &mut TestAppContext) {
    let folder = Folder::new("single");
    let (view, cx) = open(vec![PickedFile::new("old.pdf", 1)], false, false, cx);

    drop_files(
        cx,
        vec![folder.file("new.pdf", 2), folder.file("other.pdf", 3)],
    );

    assert_eq!(names(&view, cx), ["new.pdf"]);
}

#[gpui::test]
fn a_locked_field_takes_nothing(cx: &mut TestAppContext) {
    let folder = Folder::new("locked");
    let (view, cx) = open(Vec::new(), true, true, cx);

    drop_files(cx, vec![folder.file("a.pdf", 1)]);

    assert!(names(&view, cx).is_empty());
}

#[gpui::test]
fn the_remove_button_takes_a_file_out_with_the_keyboard(cx: &mut TestAppContext) {
    let (view, cx) = open(
        vec![PickedFile::new("a.pdf", 1), PickedFile::new("b.pdf", 2)],
        true,
        false,
        cx,
    );

    cx.update(|window, cx| window.focus_next(cx));
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);
    cx.simulate_keystrokes("enter");
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse("enter").expect("valid keystroke"),
    });
    settle(cx);

    assert_eq!(names(&view, cx), ["b.pdf"]);
}

fn browse(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.focus_next(cx));
    settle(cx);
    cx.simulate_keystrokes("enter");
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse("enter").expect("valid keystroke"),
    });
    settle(cx);
}

#[gpui::test]
fn the_answer_of_the_file_dialog_adds_to_the_files_held_when_it_answers(cx: &mut TestAppContext) {
    let folder = Folder::new("dialog-value");
    let (view, cx) = open(vec![PickedFile::new("a.pdf", 1)], true, false, cx);

    browse(cx);
    assert!(cx.did_prompt_for_paths());

    view.update(cx, |view, cx| {
        view.files = vec![PickedFile::new("b.pdf", 2)];
        cx.notify();
    });
    settle(cx);

    let chosen = folder.file("c.pdf", 3);

    cx.simulate_path_prompt_response(move |_| Some(vec![chosen]));
    settle(cx);

    assert_eq!(names(&view, cx), ["b.pdf", "c.pdf"]);
}

#[gpui::test]
fn the_answer_of_the_file_dialog_is_ignored_when_the_field_was_locked_meanwhile(
    cx: &mut TestAppContext,
) {
    let folder = Folder::new("dialog-locked");
    let (view, cx) = open(Vec::new(), true, false, cx);

    browse(cx);
    view.update(cx, |view, cx| {
        view.locked = true;
        cx.notify();
    });
    settle(cx);

    let chosen = folder.file("c.pdf", 3);

    cx.simulate_path_prompt_response(move |_| Some(vec![chosen]));
    settle(cx);

    assert!(names(&view, cx).is_empty());
}

fn field_height(rejected: Vec<&'static str>, cx: &mut TestAppContext) -> f32 {
    let (_, cx) = open_with(Vec::new(), true, false, rejected, cx);

    cx.debug_bounds("field")
        .expect("the field is drawn")
        .size
        .height
        .into()
}

#[gpui::test]
fn a_field_can_start_with_the_messages_of_refused_files(cx: &mut TestAppContext) {
    let plain = field_height(Vec::new(), cx);
    let refused = field_height(
        vec!["a.png: larger than 1 KB", "b.txt: file type not accepted"],
        cx,
    );

    assert!(
        refused > plain + 20.0,
        "{refused} is not taller than {plain}"
    );
}
