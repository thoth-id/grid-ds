use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Badge, Button, ButtonVariant, CodeEditor, CodeEditorState, CodeTone, Tone, tokens};
use std::ops::Range;

const TOML: &str = "# Web service settings\n[server]\nhost = \"0.0.0.0\"\nport = 8080\nworkers = 4\n\n[database]\nurl = \"postgres://app@db.internal:5432/orders\"\npool = 10 # max connections\n\n[cache]\nttl = 300\n";
const BAD: &str = "[server]\nhost = \"0.0.0.0\"\nport = 80 80\nworkers = 4\n";

const CONFIG: &str = "port = 8080\nworkers = 4\nhost = \"0.0.0.0\"\n";
const BROKEN: &str = "port = 80 80\nworkers = 4\nhost = \"0.0.0.0\"\n";

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
    super::Tab { label: "Options", view: options },
];

struct Specimen {
    editors: [Entity<CodeEditorState>; 4],
    options: bool,
}

fn states(window: &mut Window, cx: &mut App) -> AnyView {
    let editors = [CONFIG, BROKEN, CONFIG, CONFIG].map(|value| CodeEditor::state(value, window, cx));

    cx.new(|_| Specimen { editors, options: false }).into()
}

fn options(window: &mut Window, cx: &mut App) -> AnyView {
    let editors = [CONFIG; 4].map(|value| CodeEditor::state(value, window, cx));

    cx.new(|_| Specimen { editors, options: true }).into()
}

impl Render for Specimen {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let [first, second, third, fourth] = &self.editors;
        let editor = |id: &'static str, state, label: &'static str, title: Option<&'static str>| {
            let editor = CodeEditor::new(id, state).label(label).min_rows(3);

            match title {
                Some(title) => editor.title(title),
                None => editor,
            }
        };
        let column = div().flex().flex_col().gap(tokens::SPACE_6).w(px(480.0));

        if self.options {
            return column
                .child(editor("untitled", first, "Without title", None))
                .child(editor("numbers", second, "Without line numbers", Some("server.toml")).line_numbers(false))
                .child(editor("copy", third, "Without copy", Some("server.toml")).copy(false))
                .child(editor("rows", fourth, "Fixed rows", Some("server.toml")).min_rows(6).max_rows(6));
        }

        column
            .child(editor("default", first, "Default", Some("server.toml")))
            .child(
                editor("error", second, "With error", Some("broken.toml"))
                    .error_line(1)
                    .error("Invalid number \"80 80\"."),
            )
            .child(editor("locked", third, "Locked", Some("server.toml")).locked(true))
            .child(editor("disabled", fourth, "Disabled", Some("server.toml")).disabled(true))
    }
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    let editors = [TOML, BAD, TOML, "port = 8080\nworkers = 4\n", "port = 8080\nworkers = 4\n"]
        .map(|value| CodeEditor::state(value, window, cx));

    cx.new(|_| Page { editors, saved: None }).into()
}

struct Page {
    editors: [Entity<CodeEditorState>; 5],
    saved: Option<usize>,
}

/// Comments, strings and section names, by line.
fn tones(code: &str) -> Vec<(Range<usize>, CodeTone)> {
    let mut found = Vec::new();
    let mut start = 0;

    for line in code.split_inclusive('\n') {
        let text = line.trim_end_matches('\n');

        if text.trim_start().starts_with('[') {
            found.push((start..start + text.len(), CodeTone::Strong));
        } else {
            if let Some(hash) = text.find('#') {
                found.push((start + hash..start + text.len(), CodeTone::Subtle));
            }

            if let (Some(open), Some(close)) = (text.find('"'), text.rfind('"')) {
                if close > open {
                    found.push((start + open..start + close + 1, CodeTone::Muted));
                }
            }
        }

        start += line.len();
    }

    found
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let [settings, broken, highlighted, locked, disabled] = &self.editors;

        div()
            .flex()
            .flex_col()
            .gap(px(20.0))
            .max_w(px(640.0))
            .child(
                CodeEditor::new("settings", settings)
                    .label("Service settings")
                    .hint("TOML. Tab indents, Esc then Tab leaves the field.")
                    .title("server.toml")
                    .max_rows(10),
            )
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(12.0))
                    .child(Button::new("save", "Save").variant(ButtonVariant::Primary).on_click({
                        let settings = settings.clone();

                        move |_, _, cx| {
                            let lines = settings.read(cx).value().split('\n').count();

                            page.update(cx, |page, cx| {
                                page.saved = Some(lines);
                                cx.notify();
                            });
                        }
                    }))
                    .children(self.saved.map(|lines| {
                        Badge::new(format!("{lines} lines saved")).tone(Tone::Success)
                    })),
            )
            .child(
                CodeEditor::new("broken", broken)
                    .label("Broken settings")
                    .title("broken.toml")
                    .error_line(3)
                    .error("Invalid number \"80 80\".")
                    .copy(false),
            )
            .child(
                CodeEditor::new("highlighted", highlighted)
                    .label("With highlight")
                    .title("server.toml")
                    .highlight(tones)
                    .min_rows(6)
                    .max_rows(6),
            )
            .child(
                CodeEditor::new("locked", locked)
                    .label("Locked")
                    .title("ports.toml")
                    .locked(true)
                    .line_numbers(false)
                    .min_rows(2),
            )
            .child(
                CodeEditor::new("disabled", disabled)
                    .label("Disabled")
                    .title("defaults.toml")
                    .disabled(true)
                    .min_rows(2),
            )
    }
}
