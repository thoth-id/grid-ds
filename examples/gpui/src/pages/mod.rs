use gpui::{AnyView, App, AppContext, Context, Div, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::tokens;
use std::sync::OnceLock;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Instant;

pub struct Page {
    pub name: &'static str,
    /// Width and height of the screenshot.
    pub size: (f32, f32),
    pub view: fn(&mut Window, &mut App) -> AnyView,
}

mod example_shortcuts;
mod menu_shortcuts;
mod schedule_support;

pub use example_shortcuts::bind as bind_shortcuts;

/// One line per component: the module name and the screenshot size.
macro_rules! pages {
    ($($name:ident $width:literal $height:literal,)*) => {
        $(mod $name;)*

        pub const PAGES: &[Page] = &[
            $(Page {
                name: stringify!($name),
                size: ($width, $height),
                view: $name::view,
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
    alert_dialog 720.0 400.0,
    alert 900.0 470.0,
    app_bar 900.0 400.0,
    app_shell 900.0 460.0,
    avatar 900.0 64.0,
    badge 900.0 64.0,
    banner 900.0 270.0,
    breadcrumb 900.0 64.0,
    bar_chart 900.0 580.0,
    button 520.0 300.0,
    calendar 380.0 380.0,
    carousel 940.0 260.0,
    chat_composer 900.0 440.0,
    chat_message 900.0 470.0,
    chat_thread 900.0 840.0,
    code_block 900.0 790.0,
    code_editor 900.0 1180.0,
    command 600.0 440.0,
    command_dialog 640.0 420.0,
    context_menu 520.0 260.0,
    dialog 640.0 320.0,
    download_button 900.0 190.0,
    dropdown_menu 520.0 340.0,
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
    input_checkbox 900.0 250.0,
    input_date 720.0 460.0,
    input_date_range 900.0 480.0,
    input_file 560.0 900.0,
    input_color 720.0 520.0,
    input_combobox 720.0 330.0,
    input_choice 900.0 590.0,
    input_radio 640.0 260.0,
    input_select 720.0 440.0,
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
    sheet 640.0 320.0,
    icon_button 900.0 64.0,
    page_header 900.0 340.0,
    progress 900.0 110.0,
    pix_payment 900.0 600.0,
    qr_code 900.0 320.0,
    separator 900.0 120.0,
    skeleton 900.0 120.0,
    input 900.0 520.0,
    input_mask 800.0 420.0,
    input_multi_select 900.0 340.0,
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
    toaster 900.0 200.0,
    tooltip 520.0 140.0,
    tree 700.0 420.0,
    stat 900.0 420.0,
    sidebar 900.0 470.0,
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
