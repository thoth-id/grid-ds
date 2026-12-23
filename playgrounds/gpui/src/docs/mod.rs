//! The full pages: what a page is made of, and one module per component that has one.

mod button;
mod channel_strip;
mod dialog;
mod download_button;
mod fader;
mod group;
mod hold_button;
mod icon_button;
mod knob;
mod menu;
mod meter;
mod pad;
mod segmented_control;
mod send_matrix;
mod sparkline;
mod spectrum;
mod table;
mod tile_picker;
mod toggle;
mod toggle_group;
mod toolbar;
mod transport;
mod waveform;
mod xy_pad;

use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};

/// Builds a view. State in it lasts while the gallery is open.
pub type View = fn(&mut Window, &mut App) -> AnyView;

pub struct Doc {
    pub anatomy: Option<&'static str>,
    pub api: &'static [ApiPart],
    pub donts: &'static [&'static str],
    pub dos: &'static [&'static str],
    pub examples: &'static [Example],
    /// Components to consider instead: the name in the catalog and when to use it.
    pub instead: &'static [(&'static str, &'static str)],
    pub keyboard: &'static [KeyRow],
    pub mouse: &'static [MouseRow],
    /// The module name of the component, as in the catalog.
    pub name: &'static str,
    pub playground: Option<View>,
    pub summary: &'static str,
}

pub struct Example {
    /// Whether it takes the whole width of the preview instead of the middle.
    pub is_wide: bool,
    /// The source of the file whose function `view` draws.
    pub rust: &'static str,
    pub text: &'static str,
    pub title: &'static str,
    /// The source of the same example in React.
    pub tsx: &'static str,
    pub view: View,
}

pub struct ApiPart {
    pub name: &'static str,
    pub note: &'static str,
    pub rows: &'static [ApiRow],
}

pub struct ApiRow {
    pub default: Option<&'static str>,
    /// Whether it is a prop that React asks for. In Rust the constructor takes those.
    pub is_required: bool,
    pub name: &'static str,
    pub text: &'static str,
    pub types: &'static [&'static str],
}

/// Keys that do the same thing, each on its own: `Up`, `Down`, `Left`, `Right`, `Esc`, `PageUp`. Keys
/// pressed together are one entry, such as `Shift+Tab`. What Shift changes is a row of its own, not a
/// note in the text.
pub struct KeyRow {
    pub keys: &'static [&'static str],
    pub text: &'static str,
}

/// A gesture that a person would not guess: not a plain click, and not a hover.
pub struct MouseRow {
    pub gesture: &'static [&'static str],
    /// The part of the component that takes the gesture. Empty when it is the whole of it.
    pub target: &'static str,
    pub text: &'static str,
}

const fn api(
    name: &'static str,
    types: &'static [&'static str],
    default: Option<&'static str>,
    text: &'static str,
) -> ApiRow {
    ApiRow {
        default,
        is_required: false,
        name,
        text,
        types,
    }
}

const fn key(keys: &'static [&'static str], text: &'static str) -> KeyRow {
    KeyRow { keys, text }
}

const fn mouse(
    gesture: &'static [&'static str],
    target: &'static str,
    text: &'static str,
) -> MouseRow {
    MouseRow {
        gesture,
        target,
        text,
    }
}

pub const DOCS: &[Doc] = &[
    button::DOC,
    channel_strip::DOC,
    dialog::DOC,
    download_button::DOC,
    fader::DOC,
    group::DOC,
    hold_button::DOC,
    icon_button::DOC,
    knob::DOC,
    menu::DOC,
    meter::DOC,
    pad::DOC,
    segmented_control::DOC,
    send_matrix::DOC,
    sparkline::DOC,
    spectrum::DOC,
    table::DOC,
    tile_picker::DOC,
    toggle::DOC,
    toggle_group::DOC,
    toolbar::DOC,
    transport::DOC,
    waveform::DOC,
    xy_pad::DOC,
];

pub fn find(name: &str) -> Option<&'static Doc> {
    DOCS.iter().find(|doc| doc.name == name)
}

struct Stateless<E>(fn() -> E);

impl<E: IntoElement + 'static> Render for Stateless<E> {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        (self.0)()
    }
}

/// Returns the view of an example that has no state of its own.
fn stateless<E: IntoElement + 'static>(build: fn() -> E, cx: &mut App) -> AnyView {
    cx.new(|_| Stateless(build)).into()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::catalog::GROUPS;
    use std::collections::HashSet;

    #[test]
    fn every_full_page_has_examples_with_unique_titles() {
        for doc in DOCS {
            let titles: HashSet<_> = doc.examples.iter().map(|example| example.title).collect();

            assert!(!doc.examples.is_empty(), "{} has no example", doc.name);
            assert_eq!(titles.len(), doc.examples.len(), "{}", doc.name);
        }
    }

    #[test]
    fn every_full_page_and_its_alternatives_are_in_the_catalog() {
        let entries: Vec<_> = GROUPS.iter().flat_map(|group| group.entries).collect();

        for doc in DOCS {
            assert!(entries.iter().any(|entry| entry.page == Some(doc.name)));

            for (name, _) in doc.instead {
                assert!(entries.iter().any(|entry| entry.label == *name), "{name}");
            }
        }
    }
}
