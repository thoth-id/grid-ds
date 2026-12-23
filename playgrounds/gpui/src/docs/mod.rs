//! The full pages: what a page is made of, and one module per component that has one.

mod accordion;
mod action_sheet;
mod agenda;
mod alert;
mod anchor;
mod app_bar;
mod app_shell;
mod avatar;
mod badge;
mod banner;
mod bar_chart;
mod bottom_sheet;
mod breadcrumb;
mod button;
mod calendar;
mod card;
mod card_grid;
mod carousel;
mod channel_strip;
mod chat_composer;
mod chat_message;
mod chat_thread;
mod code_block;
mod code_editor;
mod command;
mod confirm;
mod data_list;
mod day_view;
mod dialog;
mod download_button;
mod empty_state;
mod fader;
mod field;
mod field_rows;
mod flow_graph;
mod form;
mod group;
mod hold_button;
mod hover_card;
mod icon;
mod icon_button;
mod input;
mod input_checkbox;
mod input_color;
mod input_combobox;
mod input_date;
mod input_date_range;
mod input_file;
mod input_mask;
mod input_multi_select;
mod input_number;
mod input_otp;
mod input_photo;
mod input_radio;
mod input_select;
mod input_slider;
mod input_switch;
mod input_time;
mod kanban;
mod keyboard_shortcuts;
mod knob;
mod line_chart;
mod list;
mod log_view;
mod menu;
mod menubar;
mod meter;
mod month_view;
mod navigation_menu;
mod notification_bell;
mod notification_center;
mod pad;
mod page_header;
mod pagination;
mod pix_payment;
mod popover;
mod progress;
mod prose;
mod qr_code;
mod resizable;
mod schedule_rows;
mod schedule_toolbar;
mod segmented_control;
mod send_matrix;
mod separator;
mod sidebar;
mod skeleton;
mod sortable;
mod sparkline;
mod spectrum;
mod spinner;
mod stat;
mod stepper;
mod tab_bar;
mod table;
mod tabs;
mod tile_picker;
mod timeline;
mod toast;
mod toggle;
mod toggle_group;
mod toolbar;
mod tooltip;
mod transport;
mod tree;
mod typography;
mod waveform;
mod week_view;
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
    accordion::DOC,
    action_sheet::DOC,
    agenda::DOC,
    alert::DOC,
    anchor::DOC,
    app_bar::DOC,
    app_shell::DOC,
    avatar::DOC,
    badge::DOC,
    banner::DOC,
    bar_chart::DOC,
    bottom_sheet::DOC,
    breadcrumb::DOC,
    button::DOC,
    calendar::DOC,
    card::DOC,
    card_grid::DOC,
    carousel::DOC,
    channel_strip::DOC,
    chat_composer::DOC,
    chat_message::DOC,
    chat_thread::DOC,
    code_block::DOC,
    code_editor::DOC,
    command::DOC,
    confirm::DOC,
    data_list::DOC,
    day_view::DOC,
    dialog::DOC,
    download_button::DOC,
    empty_state::DOC,
    fader::DOC,
    field::DOC,
    flow_graph::DOC,
    form::DOC,
    group::DOC,
    hold_button::DOC,
    hover_card::DOC,
    icon::DOC,
    icon_button::DOC,
    input::DOC,
    input_checkbox::DOC,
    input_color::DOC,
    input_combobox::DOC,
    input_date::DOC,
    input_date_range::DOC,
    input_file::DOC,
    input_mask::DOC,
    input_multi_select::DOC,
    input_number::DOC,
    input_otp::DOC,
    input_photo::DOC,
    input_radio::DOC,
    input_select::DOC,
    input_slider::DOC,
    input_switch::DOC,
    input_time::DOC,
    kanban::DOC,
    keyboard_shortcuts::DOC,
    knob::DOC,
    line_chart::DOC,
    list::DOC,
    log_view::DOC,
    menu::DOC,
    menubar::DOC,
    meter::DOC,
    month_view::DOC,
    navigation_menu::DOC,
    notification_bell::DOC,
    notification_center::DOC,
    pad::DOC,
    page_header::DOC,
    pagination::DOC,
    pix_payment::DOC,
    popover::DOC,
    progress::DOC,
    prose::DOC,
    qr_code::DOC,
    resizable::DOC,
    schedule_toolbar::DOC,
    segmented_control::DOC,
    send_matrix::DOC,
    separator::DOC,
    sidebar::DOC,
    skeleton::DOC,
    sortable::DOC,
    sparkline::DOC,
    spectrum::DOC,
    spinner::DOC,
    stat::DOC,
    stepper::DOC,
    tab_bar::DOC,
    table::DOC,
    tabs::DOC,
    tile_picker::DOC,
    timeline::DOC,
    toast::DOC,
    toggle::DOC,
    toggle_group::DOC,
    toolbar::DOC,
    tooltip::DOC,
    transport::DOC,
    tree::DOC,
    typography::DOC,
    waveform::DOC,
    week_view::DOC,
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
