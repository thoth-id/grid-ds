pub mod accordion;
pub mod anchor;
pub mod agenda;
pub mod app_bar;
pub mod app_shell;
pub mod action_sheet;
pub mod alert_dialog;
pub mod bottom_sheet;
pub mod alert;
pub mod avatar;
pub mod badge;
pub mod banner;
pub mod breadcrumb;
pub mod bar_chart;
pub mod button;
pub mod chart;
pub mod calendar;
mod check;
pub mod carousel;
pub mod chat_composer;
pub mod chat_message;
pub mod chat_thread;
pub mod code_block;
pub mod code_editor;
pub mod command;
pub mod context_menu;
pub mod dialog;
pub mod download_button;
pub mod dropdown_menu;
pub mod hover_card;
pub mod card;
pub mod card_grid;
pub mod data_list;
pub mod empty_state;
pub mod group;
pub mod field;
mod draw;
pub mod fader;
pub mod flow_graph;
pub mod form;
pub mod hold_button;
pub mod icon;
pub mod input_checkbox;
pub mod input_color;
pub mod input_combobox;
pub mod input_choice;
pub mod input_photo;
pub mod input_radio;
pub mod input_slider;
pub mod input_time;
pub mod input_switch;
pub mod kanban;
pub mod keyboard_shortcuts;
pub mod list;
pub mod log_view;
pub mod knob;
pub mod line_chart;
pub mod meter;
pub mod orientation;
pub mod pad;
pub mod pagination;
mod pan;
mod pointer;
mod popup;
pub mod segmented_control;
pub mod menu;
pub mod menubar;
pub mod navigation_menu;
pub mod notification_bell;
pub mod notification_center;
pub mod modal;
pub mod open;
mod picker;
pub mod popover;
pub mod prose;
pub mod resizable;
pub mod day_view;
pub mod month_view;
pub mod schedule_event;
mod schedule_grid;
pub mod schedule_toolbar;
pub mod week_view;
pub mod sheet;
pub mod sidebar;
pub mod sortable;
pub mod icon_button;
pub mod page_header;
pub mod pix_payment;
pub mod progress;
pub mod qr_code;
pub mod separator;
pub mod skeleton;
pub mod input;
pub mod input_date;
pub mod input_date_range;
pub mod input_email;
pub mod input_file;
pub mod input_mask;
pub mod input_multi_select;
pub mod input_number;
pub mod input_otp;
pub mod input_password;
pub mod input_search;
pub mod input_select;
pub mod input_tel;
pub mod input_text_area;
pub mod input_url;
pub mod send_matrix;
pub mod sparkline;
pub mod spectrum;
pub mod spinner;
pub mod stepper;
pub mod table;
pub mod strip;
pub mod tab_bar;
pub mod tabs;
pub mod tile_picker;
pub mod timeline;
pub mod toggle;
pub mod toggle_group;
pub mod toolbar;
pub mod toaster;
pub mod tooltip;
pub mod tree;
pub mod stat;
pub mod typography;
pub mod transport;
pub mod waveform;
pub mod xy_pad;

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Size {
    Sm,
    #[default]
    Md,
    Lg,
}

/// What a status means. It always comes with a word or an icon.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Tone {
    #[default]
    Neutral,
    Info,
    Success,
    Warning,
    Danger,
}

/// What an action means. `Danger` is only for actions that cannot be undone.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum ActionTone {
    #[default]
    Neutral,
    Danger,
}
