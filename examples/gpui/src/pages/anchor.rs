use super::{column, matrix, still};
use gpui::{AnyElement, AnyView, App, Div, ElementId, Hsla, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Align, Anchor, AnchorSide, Button, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Sides", view: sides },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn tones(cx: &App) -> [Hsla; 8] {
    let colors = &cx.theme().colors;

    [
        colors.bg,
        colors.surface,
        colors.surface_hover,
        colors.line_strong,
        colors.ink_subtle,
        colors.ink_muted,
        colors.ink,
        colors.primary,
    ]
}

fn swatches(selected: usize, cx: &App) -> Div {
    let colors = &cx.theme().colors;

    div()
        .grid()
        .grid_cols(4)
        .gap(px(4.0))
        .p(tokens::SPACE_2)
        .border_1()
        .border_color(colors.line_strong)
        .bg(colors.bg)
        .children(tones(cx).into_iter().enumerate().map(|(index, tone)| {
            div()
                .size(px(28.0))
                .border_1()
                .border_color(colors.line_strong)
                .when(index == selected, |swatch| swatch.border_2().border_color(colors.focus))
                .bg(tone)
        }))
}

/// A button-shaped trigger that shows the chosen colour before its label.
fn trigger(id: impl Into<ElementId>, label: &'static str, selected: usize, cx: &App) -> AnyElement {
    let colors = &cx.theme().colors;
    let density = cx.theme().density;

    div()
        .id(id)
        .flex()
        .items_center()
        .gap(tokens::SPACE_2)
        .h(density.control_height())
        .px(density.control_padding())
        .border_1()
        .border_color(colors.line_strong)
        .bg(colors.bg)
        .text_color(colors.ink)
        .text_size(density.text_size())
        .font_weight(gpui::FontWeight::MEDIUM)
        .cursor_pointer()
        .child(
            div()
                .size(px(12.0))
                .mr(px(8.0))
                .border_1()
                .border_color(colors.line_strong)
                .bg(tones(cx)[selected]),
        )
        .child(label)
        .into_any_element()
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    let tone = Anchor::new("tone").trigger(trigger("tone-trigger", "Tone", 1, cx))
        .default_open(true)
        .label("Tone")
        .offset(px(8.0))
        .child(swatches(1, cx));
    let opens_up = Anchor::new("opens-up").trigger(trigger("up-trigger", "Opens up", 1, cx))
        .default_open(true)
        .label("Tone")
        .offset(px(8.0))
        .child(swatches(1, cx));

    column()
        .size_full()
        .justify_between()
        .child(div().flex().child(tone))
        .child(div().flex().justify_end().mr(px(-16.0)).child(opens_up))
}

fn sides(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let colors = cx.theme().colors.clone();

            matrix(&["start", "center", "end"], &["bottom", "top", "left", "right"], cx, |row, column| {
                let id = row * 3 + column;
                let side = [
                    AnchorSide::Bottom,
                    AnchorSide::Top,
                    AnchorSide::Left,
                    AnchorSide::Right,
                ][row];
                let align = [Align::Start, Align::Center, Align::End][column];

                Anchor::new(("side", id))
                    .trigger(Button::new(("side-open", id), "Open"))
                    .side(side)
                    .align(align)
                    .label("Details")
                    .child(
                        div()
                            .w(px(160.0))
                            .p(tokens::SPACE_3)
                            .border_1()
                            .border_color(colors.line_strong)
                            .bg(colors.bg)
                            .child("Anchored panel"),
                    )
                    .into_any_element()
            })
        },
        cx,
    )
}
