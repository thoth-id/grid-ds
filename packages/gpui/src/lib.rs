//! The Grid design system for GPUI: square shapes, shared 1px borders, neutral colours, three
//! densities.
//!
//! Call [`init`] once when the app starts, then read the theme with [`ActiveTheme::theme`].

mod components;
mod core;
mod density;
mod fonts;
mod icon_name;
mod roving;
mod shared;
mod shortcuts;
mod strings;
mod styled;
mod text;
mod theme;
pub mod tokens;

pub use crate::core::shortcuts::ShortcutIssue;
pub use components::{ActionTone, Size, Tone};
pub use density::Density;
pub use icon_name::IconName;
pub use shared::keyboard_focus;
pub use shortcuts::{RunShortcut, ShortcutCatalog, ShortcutDef, ShortcutsExt, format_shortcut};
pub use strings::{ActiveStrings, Language, Strings};
pub use styled::StyledExt;
pub use text::Text;
pub use theme::{ActiveTheme, Appearance, Theme};

// One line per component, so branches merge cleanly.
pub use crate::core::brazil::{
    Mask, MaskToken, Tokens, format_cep, format_cnpj, format_cpf, format_phone, is_cnpj, is_cpf,
};
pub use crate::core::masks::{MaskDefinition, MaskMessage};
pub use crate::core::pix::{PixError, PixPayload};
pub use components::accordion::{Accordion, AccordionItem};
pub use components::action_sheet::{ActionSheet, SheetAction};
pub use components::agenda::Agenda;
pub use components::alert::{Alert, AlertContent, AlertRole, AlertTitle};
pub use components::alert_dialog::{ActionResult, AlertDialog};
pub use components::anchor::{Anchor, AnchorMode, AnchorSide};
pub use components::app_bar::{AppBar, AppBarAction};
pub use components::app_shell::{
    AppShell, AppShellActions, AppShellAside, AppShellContent, AppShellFooter, AppShellHeader,
    AppShellPart, AppShellSearch, AppShellTabBar,
};
pub use components::avatar::Avatar;
pub use components::badge::Badge;
pub use components::banner::{Banner, BannerContent, BannerTitle, BannerTone};
pub use components::bar_chart::{BarChart, BarSeries};
pub use components::bottom_sheet::{BottomSheet, Snap};
pub use components::breadcrumb::{Breadcrumb, BreadcrumbItem};
pub use components::button::{Button, ButtonVariant};
pub use components::calendar::Calendar;
pub use components::card::{Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle};
pub use components::card_grid::CardGrid;
pub use components::carousel::Carousel;
pub use components::chart::{ChartThreshold, ThresholdTone};
pub use components::chat_composer::{ChatComposer, ChatComposerContext};
pub use components::chat_message::{ChatAttachment, ChatMessage, ChatStatus};
pub use components::chat_thread::{
    AnnounceLevel, Announcement, ChatEntry, ChatRow, ChatThread, ChatThreadEmpty, ChatThreadFooter,
    ChatThreadPart,
};
pub use components::code_block::CodeBlock;
pub use components::code_editor::{CodeEditor, CodeEditorState, CodeTone};
pub use components::command::{Command, CommandDialog, CommandGroup, CommandItem};
pub use components::context_menu::ContextMenu;
pub use components::data_list::DataList;
pub use components::day_view::DayView;
pub use components::dialog::{
    Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogSide, DialogTitle,
    close_dialog,
};
pub use components::download_button::{DownloadButton, DownloadOutcome};
pub use components::dropdown_menu::DropdownMenu;
pub use components::empty_state::{
    EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateTitle,
};
pub use components::fader::{Fader, FaderUnit};
pub use components::field::Field;
pub use components::flow_graph::{
    FlowAlign, FlowColumn, FlowEdge, FlowEdgeStyle, FlowGraph, FlowLegendItem, FlowNode, FlowTone,
};
pub use components::form::{
    Bind, Bound, BoundControl, FieldError, FieldKey, FieldValue, Form, FormControl, FormField,
    FormReset, FormState, FormSubmit, FormValues, Rule, SubmitError,
};
pub use components::group::Group;
pub use components::hold_button::{HoldButton, HoldButtonVariant, HoldHow};
pub use components::hover_card::HoverCard;
pub use components::icon::Icon;
pub use components::icon_button::IconButton;
pub use components::input::{Input, InputEvent, InputState};
pub use components::input_checkbox::InputCheckbox;
pub use components::input_choice::{InputChoice, InputChoiceOption};
pub use components::input_color::InputColor;
pub use components::input_combobox::InputCombobox;
pub use components::input_date::InputDate;
pub use components::input_date_range::{DateRangePreset, InputDateRange};
pub use components::input_email::InputEmail;
pub use components::input_file::{FileProgress, InputFile, PickedFile};
pub use components::input_mask::InputMask;
pub use components::input_multi_select::InputMultiSelect;
pub use components::input_number::InputNumber;
pub use components::input_otp::{InputOtp, OtpPattern};
pub use components::input_password::InputPassword;
pub use components::input_photo::InputPhoto;
pub use components::input_radio::{InputRadio, InputRadioOption};
pub use components::input_search::InputSearch;
pub use components::input_select::{InputOption, InputSelect};
pub use components::input_slider::InputSlider;
pub use components::input_switch::InputSwitch;
pub use components::input_tel::InputTel;
pub use components::input_text_area::InputTextArea;
pub use components::input_time::InputTime;
pub use components::input_url::InputUrl;
pub use components::kanban::{Kanban, KanbanColumn, KanbanMove, KanbanPosition};
pub use components::keyboard_shortcuts::{
    KeyboardShortcuts, KeyboardShortcutsGroup, KeyboardShortcutsItem,
};
pub use components::knob::{Knob, KnobLayout, KnobSize};
pub use components::line_chart::{LineChart, LinePoint, LineSeries};
pub use components::list::{List, ListActions, ListLeading, ListPart, ListRow, ListTrailing};
pub use components::log_view::{LogEntry, LogView};
pub use components::menu::MenuItem;
pub use components::menubar::{Menubar, MenubarMenu};
pub use components::meter::{Meter, MeterUnit, MeterValue, PeakStyle};
pub use components::month_view::MonthView;
pub use components::navigation_menu::{NavigationItem, NavigationLink, NavigationMenu};
pub use components::notification_bell::NotificationBell;
pub use components::notification_center::{
    NotificationCenter, NotificationFilter, NotificationItem,
};
pub use components::open::OpenHandle;
pub use components::orientation::Orientation;
pub use components::pad::{Pad, PadGrid};
pub use components::page_header::{PageHeader, PageHeaderDescription, PageHeaderTitle};
pub use components::pagination::Pagination;
pub use components::pix_payment::{PixCode, PixPayment, PixStatus};
pub use components::popover::{Align, Popover};
pub use components::progress::Progress;
pub use components::prose::{Inline, Prose, ProseItem, ProseTable};
pub use components::qr_code::QrCode;
pub use components::resizable::{Resizable, ResizableDirection, ResizablePanel};
pub use components::schedule_event::{
    ScheduleChange, ScheduleEvent, ScheduleResource, ScheduleSlot,
};
pub use components::schedule_toolbar::ScheduleToolbar;
pub use components::segmented_control::{SegmentedControl, SegmentedControlItem};
pub use components::send_matrix::{
    SendCell, SendColumn, SendControl, SendMatrix, SendRow, SendUnit, SendValues,
};
pub use components::separator::Separator;
pub use components::sheet::Sheet;
pub use components::sidebar::{
    Sidebar, SidebarFooter, SidebarHeader, SidebarItem, SidebarPart, SidebarSection,
};
pub use components::skeleton::Skeleton;
pub use components::sortable::{Sortable, SortableLayout};
pub use components::sparkline::Sparkline;
pub use components::spectrum::{Spectrum, SpectrumMode};
pub use components::spinner::Spinner;
pub use components::stat::{Stat, StatGood, StatTrend};
pub use components::stepper::{Stepper, StepperStep};
pub use components::strip::ChannelStrip;
pub use components::tab_bar::{TabBar, TabBarItem};
pub use components::table::{
    SortDir, SortValue, Table, TableAlign, TableColumn, TableEmpty, TableFilter, TableSort,
    TableToolbar,
};
pub use components::tabs::{TabItem, Tabs};
pub use components::tile_picker::{TileItem, TilePicker};
pub use components::timeline::{Timeline, TimelineItem, TimelineStatus};
pub use components::toaster::{Toast, ToastId, dismiss_toast, toast};
pub use components::toggle::Toggle;
pub use components::toggle_group::{ToggleGroup, ToggleGroupItem};
pub use components::toolbar::Toolbar;
pub use components::tooltip::{Tooltip, TooltipSide};
pub use components::transport::{Transport, TransportControl};
pub use components::tree::{Tree, TreeNode};
pub use components::typography::{Code, Kbd, Link, Quote, Shortcut};
pub use components::waveform::{Waveform, WaveformFormat, WaveformSelection};
pub use components::week_view::WeekView;
pub use components::xy_pad::{XyPad, XyValue};
pub use core::dates::{Date, DateRange, Time, Weekday};
pub use core::logs::LogFilter;
pub use core::schedule::{DateTime, ScheduleView};

use gpui::{App, Result};

/// Loads the Grid fonts and key bindings and sets the theme. Call it before opening a window,
/// and make [`gpui_base::Root`] the root view of each window.
pub fn init(theme: Theme, cx: &mut App) -> Result<()> {
    fonts::load(cx)?;
    gpui_base::init(cx);
    cx.default_global::<Strings>();
    shortcuts::track_keys(cx);
    theme.apply(cx);
    gpui_base::Root::register_plugin(cx, components::toaster::Toaster::build);

    Ok(())
}
