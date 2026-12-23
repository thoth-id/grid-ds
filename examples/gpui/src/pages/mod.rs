use gpui::{
    AnyElement, AnyView, App, AppContext, Context, Div, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{ActionTone, ActiveTheme, ButtonVariant, Size, StyledExt, tokens};
use std::sync::OnceLock;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Instant;

pub struct Page {
    pub name: &'static str,
    /// Width and height of the screenshot.
    pub size: (f32, f32),
    pub view: fn(&mut Window, &mut App) -> AnyView,
    /// Tabs after "Overview" in the single page gallery.
    pub tabs: &'static [Tab],
}

/// A tab of a component section, such as "Variants" or "Sizes".
pub struct Tab {
    pub label: &'static str,
    pub view: fn(&mut Window, &mut App) -> AnyView,
}

mod example_shortcuts;
mod menu_shortcuts;
mod schedule_support;

pub use example_shortcuts::bind as bind_shortcuts;

/// One line per component: the module name and the screenshot size. Each module exports `view` and
/// `pub const TABS: &[super::Tab]` (empty when the section has only the Overview tab).
macro_rules! pages {
    ($($name:ident $width:literal $height:literal,)*) => {
        $(mod $name;)*

        pub const PAGES: &[Page] = &[
            $(Page {
                name: stringify!($name),
                size: ($width, $height),
                view: $name::view,
                tabs: $name::TABS,
            },)*
        ];
    };
}

pages! {
    accordion 640.0 260.0,
    anchor 520.0 300.0,
    agenda 900.0 760.0,
    action_sheet 830.0 620.0,
    bottom_sheet 830.0 620.0,
    confirm 720.0 400.0,
    alert 900.0 470.0,
    app_bar 900.0 400.0,
    app_shell 900.0 460.0,
    avatar 900.0 64.0,
    badge 900.0 64.0,
    banner 900.0 270.0,
    breadcrumb 900.0 104.0,
    bar_chart 900.0 580.0,
    button 520.0 300.0,
    calendar 380.0 380.0,
    carousel 940.0 260.0,
    chat_composer 900.0 440.0,
    chat_message 900.0 470.0,
    chat_thread 900.0 840.0,
    code_block 900.0 790.0,
    code_editor 900.0 1180.0,
    command 600.0 500.0,
    dialog 640.0 320.0,
    download_button 900.0 190.0,
    menu 760.0 440.0,
    hover_card 520.0 260.0,
    card 900.0 240.0,
    card_grid 900.0 200.0,
    data_list 900.0 190.0,
    empty_state 900.0 330.0,
    group 900.0 230.0,
    field 360.0 340.0,
    channel_strip 900.0 440.0,
    fader 900.0 420.0,
    flow_graph 900.0 700.0,
    form 900.0 820.0,
    hold_button 900.0 190.0,
    icon 900.0 320.0,
    input_checkbox 900.0 500.0,
    input_date 720.0 460.0,
    input_date_range 900.0 480.0,
    input_file 560.0 900.0,
    input_color 720.0 520.0,
    input_combobox 1020.0 330.0,
    input_radio 900.0 560.0,
    input_select 1020.0 440.0,
    input_photo 900.0 680.0,
    input_slider 460.0 390.0,
    input_time 720.0 400.0,
    input_switch 700.0 70.0,
    kanban 940.0 600.0,
    keyboard_shortcuts 900.0 560.0,
    list 540.0 760.0,
    knob 900.0 240.0,
    line_chart 900.0 600.0,
    meter 900.0 250.0,
    month_view 900.0 780.0,
    pad 900.0 330.0,
    navigation_menu 900.0 250.0,
    notification_bell 900.0 120.0,
    notification_center 900.0 780.0,
    pagination 640.0 120.0,
    schedule_toolbar 900.0 960.0,
    segmented_control 520.0 70.0,
    popover 520.0 220.0,
    prose 900.0 1200.0,
    menubar 640.0 300.0,
    icon_button 900.0 64.0,
    page_header 900.0 340.0,
    progress 900.0 110.0,
    pix_payment 900.0 600.0,
    qr_code 900.0 320.0,
    separator 900.0 120.0,
    skeleton 900.0 120.0,
    input 900.0 520.0,
    input_mask 800.0 420.0,
    input_multi_select 1130.0 340.0,
    input_number 380.0 440.0,
    input_otp 420.0 110.0,
    send_matrix 900.0 1020.0,
    sparkline 900.0 210.0,
    spectrum 900.0 280.0,
    spinner 320.0 80.0,
    stepper 800.0 520.0,
    log_view 940.0 700.0,
    resizable 940.0 420.0,
    sortable 700.0 640.0,
    table 940.0 780.0,
    tabs 640.0 160.0,
    tile_picker 900.0 712.0,
    timeline 900.0 460.0,
    toggle 520.0 70.0,
    toggle_group 520.0 120.0,
    toolbar 720.0 200.0,
    toast 900.0 200.0,
    tooltip 520.0 140.0,
    tree 700.0 420.0,
    stat 900.0 420.0,
    sidebar 900.0 860.0,
    tab_bar 900.0 300.0,
    typography 900.0 430.0,
    transport 900.0 190.0,
    waveform 900.0 400.0,
    week_view 900.0 880.0,
    day_view 900.0 620.0,
    xy_pad 900.0 300.0,
}

struct Still(fn(&mut Window, &mut App) -> Div);

impl Render for Still {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        (self.0)(window, cx)
    }
}

static STILL: AtomicBool = AtomicBool::new(false);

/// Stops the moving demo data (audio levels, spectrum, streamed log), so screenshots are the
/// same on every run, like `window.__GRID_STILL` in the React previews.
pub fn hold_still() {
    STILL.store(true, Ordering::Relaxed);
}

pub fn is_still() -> bool {
    STILL.load(Ordering::Relaxed)
}

/// Returns the number of 80ms steps since the gallery started, the update rate of the React
/// previews, and asks for the next frame. `None` when the page must hold still.
pub fn tick(window: &mut Window) -> Option<f32> {
    static START: OnceLock<Instant> = OnceLock::new();

    if is_still() {
        return None;
    }
    window.request_animation_frame();

    Some((START.get_or_init(Instant::now).elapsed().as_secs_f32() / 0.08).floor())
}

/// Returns a repeatable value in 0..1 for a step and a channel, in place of `Math.random()`.
pub fn noise(step: f32, channel: f32) -> f32 {
    ((step * 12.9898 + channel * 78.233).sin() * 43_758.547)
        .fract()
        .abs()
}

/// Returns a page without state of its own.
pub fn still(render: fn(&mut Window, &mut App) -> Div, cx: &mut App) -> AnyView {
    cx.new(|_| Still(render)).into()
}

pub fn row() -> Div {
    div().flex().flex_wrap().items_center().gap(tokens::SPACE_3)
}

pub fn column() -> Div {
    div().flex().flex_col().gap(tokens::SPACE_3)
}

/// A small muted line over a specimen.
pub fn caption(text: &'static str, cx: &App) -> Div {
    div()
        .mb(px(8.0))
        .text_color(cx.theme().colors.ink_muted)
        .text_size(px(12.0))
        .line_height(px(16.0))
        .child(text)
}

/// A caption over its content, stacked.
pub fn block(label: &'static str, child: impl IntoElement, cx: &App) -> Div {
    div().flex().flex_col().child(caption(label, cx)).child(child)
}

/// A caption over its content, without the flex column.
pub fn labelled(text: &'static str, child: impl IntoElement, cx: &App) -> Div {
    div().child(caption(text, cx)).child(child)
}

/// A caption over a row that holds the content.
pub fn row_block(text: &'static str, child: impl IntoElement, cx: &App) -> Div {
    div().child(caption(text, cx)).child(row().child(child))
}

/// A caption over a row of specimens.
pub fn captioned(caption: &'static str, cx: &App, children: impl IntoIterator<Item = AnyElement>) -> Div {
    column()
        .gap(tokens::SPACE_2)
        .child(
            div()
                .text_style(tokens::TEXT_CAPTION)
                .text_color(cx.theme().colors.ink_muted)
                .child(caption),
        )
        .child(row().children(children))
}

/// The specimen blocks, one under the other.
pub fn stack() -> Div {
    div().flex().flex_col().gap(tokens::SPACE_6)
}

/// Returns a 390 by 588 phone: the sheets open inside it.
pub fn phone(cx: &App) -> Div {
    let colors = &cx.theme().colors;

    div()
        .relative()
        .flex_none()
        .w(px(390.0))
        .h(px(588.0))
        .border_1()
        .border_color(colors.line)
        .bg(colors.bg)
        .overflow_hidden()
}

/// A group of options placed under its label: they get the 2px that are left.
pub fn spaced(group: impl IntoElement) -> Div {
    div().mt(px(2.0)).child(group)
}

/// A button variant by column index: primary, secondary, ghost.
pub fn variant(index: usize) -> ButtonVariant {
    match index {
        0 => ButtonVariant::Primary,
        1 => ButtonVariant::Secondary,
        _ => ButtonVariant::Ghost,
    }
}

/// A tone by row index: neutral, danger.
pub fn tone(index: usize) -> ActionTone {
    if index == 0 { ActionTone::Neutral } else { ActionTone::Danger }
}

/// A size by index: sm, md, lg.
pub fn size(index: usize) -> Size {
    [Size::Sm, Size::Md, Size::Lg][index]
}

/// A table with the column labels on top and the row labels on the left. `cell` gets the row
/// and the column.
pub fn matrix(
    cols: &[&str],
    rows: &[&str],
    cx: &App,
    cell: impl Fn(usize, usize) -> AnyElement,
) -> Div {
    let muted = cx.theme().colors.ink_muted;
    let label = |text: &str| {
        div()
            .py(tokens::SPACE_2)
            .pr(tokens::SPACE_4)
            .flex()
            .items_center()
            .text_style(tokens::TEXT_CAPTION)
            .text_color(muted)
            .child(text.to_string())
    };
    let header = std::iter::once(div().into_any_element())
        .chain(cols.iter().map(|col| label(col).into_any_element()));
    let cell = &cell;
    let body = rows.iter().enumerate().flat_map(|(row, name)| {
        std::iter::once(label(name).into_any_element()).chain((0..cols.len()).map(move |col| {
            div()
                .py(tokens::SPACE_2)
                .pr(tokens::SPACE_4)
                .flex()
                .items_center()
                .child(cell(row, col))
                .into_any_element()
        }))
    });

    div()
        .grid()
        .grid_cols_max_content(cols.len() as u16 + 1)
        .children(header.chain(body))
}
