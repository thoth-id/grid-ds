use super::button::{ButtonPaint, ButtonVariant};
use super::icon::Icon;
use super::input::Metrics;
use super::spinner::Spinner;
use super::{ActionTone, Size};
use crate::icon_name::IconName;
use crate::shared::focus_ring;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, AsyncWindowContext, Context, CursorStyle, ElementId, FontWeight, IntoElement, MouseButton,
    RenderOnce, Role, SharedString, Task, Window, div, prelude::*, px, relative,
};
use gpui_base::A11yDisabledExt;
use std::path::PathBuf;
use std::rc::Rc;
use std::time::Duration;

const DONE_FOR: Duration = Duration::from_secs(2);

/// What the app gives back when the file is ready.
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum DownloadOutcome {
    /// The app saved the file itself.
    Saved,
    /// The content of the file. The button asks where to save it and writes it there.
    Bytes(Vec<u8>),
    /// Shows the error and "Retry".
    Failed,
}

type Download = Rc<dyn Fn(&mut Window, &mut App) -> Task<DownloadOutcome>>;

/// A button that gets a file and shows what happened: a spinner or a bar while it works, a check
/// when it is done, and an error with "Retry" when it failed.
///
/// The app gets the file in [`on_download`](Self::on_download) and passes the progress. There is
/// no URL to save, as in a browser: the app fetches the bytes or writes the file itself.
#[derive(IntoElement)]
pub struct DownloadButton {
    id: ElementId,
    auto_start: bool,
    disabled: bool,
    error_text: Option<SharedString>,
    filename: Option<SharedString>,
    label: Option<SharedString>,
    on_download: Option<Download>,
    progress: Option<f32>,
    size: Size,
    size_label: Option<SharedString>,
    tone: ActionTone,
    variant: ButtonVariant,
}

impl DownloadButton {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            auto_start: false,
            disabled: false,
            error_text: None,
            filename: None,
            label: None,
            on_download: None,
            progress: None,
            size: Size::default(),
            size_label: None,
            tone: ActionTone::default(),
            variant: ButtonVariant::default(),
        }
    }

    /// Starts the download once, when the button first shows, as if it was clicked. For examples
    /// that show the working or error state.
    pub fn auto_start(mut self, auto_start: bool) -> Self {
        self.auto_start = auto_start;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Replaces "Download failed".
    pub fn error_text(mut self, error_text: impl Into<SharedString>) -> Self {
        self.error_text = Some(error_text.into());
        self
    }

    /// Sets the name offered in the save dialog when the app gives [`DownloadOutcome::Bytes`].
    pub fn filename(mut self, filename: impl Into<SharedString>) -> Self {
        self.filename = Some(filename.into());
        self
    }

    /// Sets the idle label. Defaults to "Download".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Starts the download and returns its outcome. Clicks are ignored while the task runs.
    pub fn on_download(
        mut self,
        handler: impl Fn(&mut Window, &mut App) -> Task<DownloadOutcome> + 'static,
    ) -> Self {
        self.on_download = Some(Rc::new(handler));
        self
    }

    /// 0 to 100, shown in the label and as a bar while the download runs.
    pub fn progress(mut self, progress: f32) -> Self {
        self.progress = Some(progress);
        self
    }

    pub fn size(mut self, size: Size) -> Self {
        self.size = size;
        self
    }

    /// Shown beside the label, such as "PDF, 1.2 MB".
    pub fn size_label(mut self, size_label: impl Into<SharedString>) -> Self {
        self.size_label = Some(size_label.into());
        self
    }

    pub fn tone(mut self, tone: ActionTone) -> Self {
        self.tone = tone;
        self
    }

    pub fn variant(mut self, variant: ButtonVariant) -> Self {
        self.variant = variant;
        self
    }
}

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
enum Status {
    #[default]
    Idle,
    Working,
    Done,
    Error,
}

#[derive(Default)]
struct DownloadState {
    auto_started: bool,
    status: Status,
    _reset: Option<Task<()>>,
    _run: Option<Task<()>>,
}

impl DownloadState {
    fn start(
        &mut self,
        work: Task<DownloadOutcome>,
        filename: Option<SharedString>,
        window: &Window,
        cx: &mut Context<Self>,
    ) {
        self.status = Status::Working;
        self._reset = None;
        self._run = Some(cx.spawn_in(window, async move |this, cx| {
            let status = match work.await {
                DownloadOutcome::Failed => Status::Error,
                DownloadOutcome::Saved => Status::Done,
                DownloadOutcome::Bytes(bytes) => save(bytes, filename, cx).await,
            };

            this.update(cx, |state, cx| state.settle(status, cx)).ok();
        }));
        cx.notify();
    }

    fn settle(&mut self, status: Status, cx: &mut Context<Self>) {
        self.status = status;
        self._reset = (status == Status::Done).then(|| {
            cx.spawn(async move |this, cx| {
                cx.background_executor().timer(DONE_FOR).await;
                this.update(cx, |state, cx| {
                    state.status = Status::Idle;
                    cx.notify();
                })
                .ok();
            })
        });
        cx.notify();
    }
}

/// Asks where to save `bytes` and writes them. Closing the dialog leaves the button idle.
async fn save(
    bytes: Vec<u8>,
    filename: Option<SharedString>,
    cx: &mut AsyncWindowContext,
) -> Status {
    let folder = std::env::var_os("HOME")
        .map(|home| PathBuf::from(home).join("Downloads"))
        .filter(|downloads| downloads.is_dir())
        .or_else(|| std::env::current_dir().ok())
        .unwrap_or_default();
    let Ok(choice) = cx.update(|_, cx| cx.prompt_for_new_path(&folder, filename.as_deref())) else {
        return Status::Error;
    };

    match choice.await {
        Ok(Ok(Some(path))) => {
            let written = cx
                .background_spawn(async move { std::fs::write(path, bytes) })
                .await;

            if written.is_ok() {
                Status::Done
            } else {
                Status::Error
            }
        }
        Ok(Ok(None)) => Status::Idle,
        _ => Status::Error,
    }
}

impl RenderOnce for DownloadButton {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let state = window.use_keyed_state((self.id.clone(), "download"), cx, |_, _| {
            DownloadState::default()
        });
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();

        if let (true, false, Some(on_download)) = (
            self.auto_start,
            state.read(cx).auto_started,
            &self.on_download,
        ) {
            let work = on_download(window, cx);
            let filename = self.filename.clone();

            state.update(cx, |state, cx| {
                state.auto_started = true;
                state.start(work, filename, window, cx);
            });
        }

        let status = state.read(cx).status;
        let is_working = status == Status::Working;
        let is_enabled = !self.disabled && !is_working;
        let metrics = Metrics::new(self.size, cx);
        let colors = cx.theme().colors.clone();
        let paint = ButtonPaint::new(self.variant, self.tone, &colors);
        let shows_focus =
            is_enabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let progress = self.progress.filter(|_| is_working);
        let label = match (status, progress) {
            (Status::Done, _) => cx.text(Text::DownloadDone),
            (Status::Error, _) => cx.text(Text::DownloadRetry),
            (Status::Working, Some(progress)) => {
                cx.text_with(Text::DownloadProgress, &[("n", &progress.round())])
            }
            _ => self
                .label
                .clone()
                .unwrap_or_else(|| cx.text(Text::DownloadLabel)),
        };
        let icon = match status {
            Status::Done => IconName::Check,
            Status::Error => IconName::Refresh,
            Status::Idle | Status::Working => IconName::Download,
        };
        let filename = self.filename.clone();
        let on_download = self.on_download.clone();
        let click_state = state.clone();

        let button = div()
            .id(self.id.clone())
            .role(Role::Button)
            .aria_label(label.clone())
            .flex()
            .items_center()
            .justify_center()
            .gap(tokens::SPACE_2)
            .h(metrics.height)
            .px(metrics.padding)
            .overflow_hidden()
            .relative()
            .border_1()
            .border_color(paint.rest.border)
            .bg(paint.rest.background)
            .text_color(paint.rest.text)
            .font_family(tokens::FONT_SANS)
            .font_weight(FontWeight::MEDIUM)
            .text_size(metrics.text_size)
            .line_height(metrics.text_size)
            .whitespace_nowrap()
            .when(is_enabled, |button| {
                button
                    .track_focus(&focus.tab_stop(true))
                    .cursor_pointer()
                    .hover(|style| {
                        style
                            .border_color(paint.hover.border)
                            .bg(paint.hover.background)
                            .text_color(paint.hover.text)
                    })
                    .active(|style| {
                        style
                            .border_color(paint.pressed.border)
                            .bg(paint.pressed.background)
                            .text_color(paint.pressed.text)
                    })
                    .on_click(move |_, window, cx| {
                        let Some(on_download) = &on_download else {
                            return;
                        };
                        let work = on_download(window, cx);
                        let filename = filename.clone();

                        click_state.update(cx, |state, cx| state.start(work, filename, window, cx));
                    })
            })
            .when(!is_enabled, |button| {
                button.on_mouse_down(MouseButton::Left, |_, _, cx| cx.stop_propagation())
            })
            .when(self.disabled, |button| {
                button
                    .cursor(CursorStyle::OperationNotAllowed)
                    .opacity(0.45)
            })
            .when(is_working, |button| button.cursor(CursorStyle::Arrow))
            .child(if is_working {
                Spinner::new("spinner")
                    .decorative()
                    .size(Size::Sm)
                    .color(paint.rest.text)
                    .into_any_element()
            } else {
                Icon::new(icon).into_any_element()
            })
            .child(label)
            .when_some(
                self.size_label.filter(|_| status == Status::Idle),
                |button, size_label| {
                    button.child(
                        div()
                            .pl(tokens::SPACE_2)
                            .border_l_1()
                            .border_color(paint.rest.text)
                            .font_family(tokens::FONT_MONO)
                            .font_weight(FontWeight::NORMAL)
                            .text_size(px(12.0))
                            .opacity(0.75)
                            .child(size_label),
                    )
                },
            )
            .when_some(progress, |button, progress| {
                button.child(
                    div()
                        .absolute()
                        .left_0()
                        .bottom_0()
                        .h(px(2.0))
                        .w(relative(progress.clamp(0.0, 100.0) / 100.0))
                        .bg(paint.rest.text),
                )
            })
            .a11y_disabled(!is_enabled);

        div()
            .flex()
            .items_center()
            .gap(tokens::SPACE_3)
            .child(
                div()
                    .relative()
                    .flex_none()
                    .child(button)
                    .when(shows_focus, |frame| frame.child(focus_ring(px(1.0), cx))),
            )
            .when(status == Status::Error, |row| {
                row.child(
                    div()
                        .id("error")
                        .role(Role::Alert)
                        .text_size(px(12.0))
                        .line_height(px(16.0))
                        .text_color(colors.danger)
                        .child(
                            self.error_text
                                .unwrap_or_else(|| cx.text(Text::DownloadFailed)),
                        ),
                )
            })
            .when(status == Status::Done, |row| {
                row.child(
                    div()
                        .id("done")
                        .role(Role::Status)
                        .absolute()
                        .aria_label(cx.text(Text::DownloadDone)),
                )
            })
    }
}
