use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Badge, Button, ButtonVariant, CodeEditor, CodeEditorState, CodeTone, Tone};
use std::ops::Range;

const TOML: &str = "# Web service settings\n[server]\nhost = \"0.0.0.0\"\nport = 8080\nworkers = 4\n\n[database]\nurl = \"postgres://app@db.internal:5432/orders\"\npool = 10 # max connections\n\n[cache]\nttl = 300\n";
const BAD: &str = "[server]\nhost = \"0.0.0.0\"\nport = 80 80\nworkers = 4\n";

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
