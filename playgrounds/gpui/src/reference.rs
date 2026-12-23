//! The reference sections of a full page: API, keyboard, mouse and guidelines.

use crate::code_block::Language;
use crate::docs::{ApiPart, Doc, KeyRow, MouseRow};
use gpui::{App, Div, FontWeight, IntoElement, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Icon, IconName, Kbd, StyledExt, tokens};

const NAME_WIDTH: f32 = 184.0;
const TYPE_WIDTH: f32 = 168.0;
const DEFAULT_WIDTH: f32 = 208.0;
const KEYS_WIDTH: f32 = 160.0;
const ACTION_WIDTH: f32 = 208.0;

fn cell(width: Option<f32>) -> Div {
    let cell = div()
        .px(tokens::SPACE_3)
        .py(tokens::SPACE_2)
        .min_w_0();

    match width {
        Some(width) => cell.flex_none().w(px(width)),
        None => cell.flex_1(),
    }
}

/// Code in a chip that wraps, which `Code` does not do.
fn chip(text: &'static str, cx: &App) -> Div {
    let colors = &cx.theme().colors;

    div()
        .max_w_full()
        .px(px(4.0))
        .border_1()
        .border_color(colors.line)
        .bg(colors.surface)
        .font_family(tokens::FONT_MONO)
        .text_size(px(12.0))
        .child(text)
}

/// A row of chips that wraps.
fn chips() -> Div {
    div().flex().flex_wrap().items_center().gap(tokens::SPACE_1)
}

/// A bordered table with a header row and text that wraps, which `Table` does not do.
fn grid(columns: &[(&'static str, Option<f32>)], rows: Vec<Vec<Div>>, cx: &App) -> Div {
    let colors = &cx.theme().colors;
    let head = div()
        .flex()
        .bg(colors.surface)
        .font_weight(FontWeight::MEDIUM)
        .text_color(colors.ink_muted)
        .children(columns.iter().map(|(title, width)| cell(*width).child(*title)));
    let body = rows.into_iter().map(|row| {
        div()
            .flex()
            .border_t_1()
            .border_color(colors.line)
            .children(row)
    });

    div()
        .flex()
        .flex_col()
        .border_1()
        .border_color(colors.line)
        .text_size(px(13.0))
        .line_height(px(20.0))
        .child(head)
        .children(body)
}

/// The tables of one package. `language` is the one of that package.
pub fn api(parts: &'static [ApiPart], language: Language, cx: &App) -> impl IntoElement + use<> {
    let muted = cx.theme().colors.ink_muted;
    let name_title = match language {
        Language::Rust => "Method",
        Language::Tsx => "Prop",
    };
    let columns = [
        (name_title, Some(NAME_WIDTH)),
        ("Type", Some(TYPE_WIDTH)),
        ("Default", Some(DEFAULT_WIDTH)),
        ("Description", None),
    ];
    let parts = parts.iter().map(|part| {
        let rows = part
            .rows
            .iter()
            .map(|row| {
                let default = match row.default {
                    Some(default) => chips().child(chip(default, cx)),
                    None => div()
                        .text_color(muted)
                        .when(!row.is_required, |default| default.child("Not set")),
                };

                vec![
                    cell(columns[0].1).child(chips().child(chip(row.name, cx)).when(
                        row.is_required,
                        |chips| {
                            chips.child(
                                div()
                                    .text_size(px(12.0))
                                    .text_color(muted)
                                    .child("required"),
                            )
                        },
                    )),
                    cell(columns[1].1)
                        .child(chips().children(row.types.iter().map(|kind| chip(kind, cx)))),
                    cell(columns[2].1).child(default),
                    cell(columns[3].1).child(row.text),
                ]
            })
            .collect();

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_2)
            .child(div().text_style(tokens::TEXT_H3).child(part.name))
            .child(grid(&columns, rows, cx))
            .when(!part.note.is_empty(), |block| {
                block.child(
                    div()
                        .text_size(px(13.0))
                        .line_height(px(20.0))
                        .text_color(muted)
                        .child(part.note),
                )
            })
    });

    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_6)
        .children(parts)
}

pub fn keyboard(rows: &'static [KeyRow], cx: &App) -> impl IntoElement {
    let columns = [("Key", Some(KEYS_WIDTH)), ("What it does", None)];
    let rows = rows
        .iter()
        .map(|row| {
            vec![
                cell(columns[0].1)
                    .child(chips().children(row.keys.iter().map(|key| Kbd::new(*key)))),
                cell(columns[1].1).child(row.text),
            ]
        })
        .collect();

    grid(&columns, rows, cx)
}

pub fn mouse(rows: &'static [MouseRow], cx: &App) -> impl IntoElement {
    let columns = [("Action", Some(ACTION_WIDTH)), ("What it does", None)];
    let rows = rows
        .iter()
        .map(|row| {
            vec![
                cell(columns[0].1).child(
                    chips()
                        .children(row.gesture.iter().map(|gesture| Kbd::new(*gesture)))
                        .child(row.target),
                ),
                cell(columns[1].1).child(row.text),
            ]
        })
        .collect();

    grid(&columns, rows, cx)
}

pub fn guidelines(doc: &'static Doc, cx: &App) -> impl IntoElement {
    let line = cx.theme().colors.line;
    let column = |title: &'static str, icon: IconName, items: &'static [&'static str]| {
        div()
            .flex_1()
            .min_w_0()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_2)
            .p(tokens::SPACE_4)
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(tokens::SPACE_2)
                    .mb(tokens::SPACE_1)
                    .font_weight(FontWeight::SEMIBOLD)
                    .child(Icon::new(icon))
                    .child(title),
            )
            .children(items.iter().map(|item| {
                div()
                    .flex()
                    .gap(tokens::SPACE_2)
                    .child(div().flex_none().child("\u{2022}"))
                    .child(div().flex_1().min_w_0().child(*item))
            }))
    };

    div()
        .flex()
        .border_1()
        .border_color(line)
        .child(column("Do", IconName::Check, doc.dos))
        .child(
            column("Don't", IconName::Close, doc.donts)
                .border_l_1()
                .border_color(line),
        )
}
