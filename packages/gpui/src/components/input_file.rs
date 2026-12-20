use super::button::{Button, ButtonVariant};
use super::field::Field;
use super::icon::Icon;
use super::icon_button::IconButton;
use super::progress::Progress;
use crate::Size;
use crate::core::files::{Accept, Reject, Rules, admit, file_size};
use crate::icon_name::IconName;
use crate::shared::{focus_ring, tabular};
use crate::strings::ActiveStrings;
use crate::styled::StyledExt;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens::{self, SPACE_1, SPACE_2, SPACE_3, SPACE_4, SPACE_6};
use gpui::{
    AnyElement, App, CursorStyle, ElementId, ExternalPaths, FocusHandle, FontWeight,
    InteractiveElement, IntoElement, ParentElement, PathPromptOptions, RenderOnce, Role,
    SharedString, StatefulInteractiveElement, Styled, Window, div, prelude::*, px,
};
use gpui_base::A11yDisabledExt;
use std::path::PathBuf;
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&Vec<PickedFile>, &mut Window, &mut App)>;
type Ingest = Rc<dyn Fn(Vec<PathBuf>, &mut Window, &mut App)>;

/// A file the person chose: its name, its size in bytes and where it is, if it is on this
/// computer. The app keeps the list, so it can also hold files it got from somewhere else.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PickedFile {
    pub name: SharedString,
    pub size: u64,
    pub path: Option<PathBuf>,
}

impl PickedFile {
    /// A file that is not on this computer, such as one already uploaded.
    pub fn new(name: impl Into<SharedString>, size: u64) -> Self {
        Self {
            name: name.into(),
            size,
            path: None,
        }
    }

    /// The file at `path`, or `None` when it cannot be read or is not a file.
    pub fn from_path(path: impl Into<PathBuf>) -> Option<Self> {
        let path = path.into();
        let metadata = std::fs::metadata(&path)
            .ok()
            .filter(|metadata| metadata.is_file())?;
        let name = path.file_name()?.to_string_lossy().into_owned();

        Some(Self {
            name: name.into(),
            size: metadata.len(),
            path: Some(path),
        })
    }
}

/// Where an upload that the app runs is.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Stage {
    Uploading,
    Done,
    Failed,
}

/// What the app tells about the upload of one file, matched by name: a bar and a percentage
/// while it runs, then "Uploaded" or the failure. Giving only a percentage counts as uploading.
#[derive(Clone, Debug, PartialEq)]
pub struct FileProgress {
    message: Option<SharedString>,
    percent: Option<f32>,
    stage: Option<Stage>,
}

impl FileProgress {
    /// Running, from 0 to 100.
    pub fn uploading(percent: f32) -> Self {
        Self {
            message: None,
            percent: Some(percent),
            stage: Some(Stage::Uploading),
        }
    }

    pub fn done() -> Self {
        Self {
            message: None,
            percent: None,
            stage: Some(Stage::Done),
        }
    }

    pub fn failed() -> Self {
        Self {
            message: None,
            percent: None,
            stage: Some(Stage::Failed),
        }
    }

    /// Replaces "Uploaded" or "Failed" with the app's own words.
    pub fn message(mut self, message: impl Into<SharedString>) -> Self {
        self.message = Some(message.into());
        self
    }

    fn is_busy(&self) -> bool {
        self.stage == Some(Stage::Uploading) || (self.stage.is_none() && self.percent.is_some())
    }
}

/// The messages of the files the last try did not take.
/// What the field holds and whether it is frozen as of the last frame, for a file dialog that
/// answers after the app changed either.
#[derive(Default)]
struct Latest {
    held: Vec<PickedFile>,
    frozen: bool,
}

struct Rejected(Vec<SharedString>);

/// A dashed drop zone with a "browse" button, and a joined list of the chosen files below it.
/// Files dropped on the zone and files from the system dialog go through the same checks of
/// `accept`, `max_size` and `max_files`; the ones that fail are named in a message and not added.
/// `accept` is a convenience, not security: check the type and size again where the file lands.
/// The system dialog does not filter by `accept`.
#[derive(IntoElement)]
pub struct InputFile {
    id: ElementId,
    accept: Accept,
    button: bool,
    default_rejected: Vec<SharedString>,
    disabled: bool,
    error: Option<SharedString>,
    hint: Option<SharedString>,
    label: Option<SharedString>,
    locked: bool,
    max_files: Option<usize>,
    max_size: Option<u64>,
    multiple: bool,
    on_value_change: Option<ChangeHandler>,
    progress: Vec<(SharedString, FileProgress)>,
    value: Vec<PickedFile>,
}

impl InputFile {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            accept: Accept::default(),
            button: false,
            default_rejected: Vec::new(),
            disabled: false,
            error: None,
            hint: None,
            label: None,
            locked: false,
            max_files: None,
            max_size: None,
            multiple: false,
            on_value_change: None,
            progress: Vec::new(),
            value: Vec::new(),
        }
    }

    /// Extensions (`.pdf`), types (`image/png`) and families (`image/*`). `*` or none accepts any.
    pub fn accept(mut self, rules: impl IntoIterator<Item = impl AsRef<str>>) -> Self {
        self.accept = Accept::new(rules);
        self
    }

    /// Sets a compact button with the name of the chosen file beside it, instead of the drop zone.
    pub fn button(mut self, button: bool) -> Self {
        self.button = button;
        self
    }

    /// Messages of refused files to show before the first drop or pick, as a field that already
    /// had one. The next drop or pick replaces them.
    pub fn default_rejected(
        mut self,
        messages: impl IntoIterator<Item = impl Into<SharedString>>,
    ) -> Self {
        self.default_rejected = messages.into_iter().map(Into::into).collect();
        self
    }

    /// Greyed out and out of the tab order.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Replaces the hint, in the danger colour.
    pub fn error(mut self, error: impl Into<SharedString>) -> Self {
        self.error = Some(error.into());
        self
    }

    pub fn hint(mut self, hint: impl Into<SharedString>) -> Self {
        self.hint = Some(hint.into());
        self
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Keeps focus on the button but browsing, dropping and removing do nothing.
    pub fn locked(mut self, locked: bool) -> Self {
        self.locked = locked;
        self
    }

    /// The most files a field with `multiple` holds. Default any number.
    pub fn max_files(mut self, max_files: usize) -> Self {
        self.max_files = Some(max_files);
        self
    }

    /// Sets the largest file, in bytes.
    pub fn max_size(mut self, bytes: u64) -> Self {
        self.max_size = Some(bytes);
        self
    }

    /// Holds several files. Otherwise a new file replaces the one held.
    pub fn multiple(mut self, multiple: bool) -> Self {
        self.multiple = multiple;
        self
    }

    /// Runs with all the files held after files are added or removed. Removing the last gives
    /// an empty list.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&Vec<PickedFile>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// Sets the state of the upload of the file called `name`.
    pub fn progress(mut self, name: impl Into<SharedString>, progress: FileProgress) -> Self {
        self.progress.push((name.into(), progress));
        self
    }

    pub fn value(mut self, files: impl IntoIterator<Item = PickedFile>) -> Self {
        self.value = files.into_iter().collect();
        self
    }
}

fn status(progress: &FileProgress, cx: &App) -> AnyElement {
    let colors = &cx.theme().colors;
    let color = match progress.stage {
        Some(Stage::Done) => colors.success,
        Some(Stage::Failed) => colors.danger,
        _ => colors.ink_muted,
    };

    div()
        .flex()
        .items_center()
        .gap(SPACE_1)
        .flex_none()
        .text_color(color)
        .text_style(tokens::TEXT_CAPTION)
        .whitespace_nowrap()
        .when(progress.is_busy(), |status| {
            status.when_some(progress.percent, |status, percent| {
                status.child(
                    div()
                        .font_family(tokens::FONT_MONO)
                        .font_features(tabular())
                        .child(format!("{}%", percent.round())),
                )
            })
        })
        .when(progress.stage == Some(Stage::Done), |status| {
            status
                .child(Icon::new(IconName::Check).size(px(14.0)))
                .child(
                    progress
                        .message
                        .clone()
                        .unwrap_or_else(|| cx.text(Text::FileInputUploaded)),
                )
        })
        .when(progress.stage == Some(Stage::Failed), |status| {
            status.child(
                progress
                    .message
                    .clone()
                    .unwrap_or_else(|| cx.text(Text::FileInputFailed)),
            )
        })
        .into_any_element()
}

struct Row<'a> {
    disabled: bool,
    file: &'a PickedFile,
    id: &'a ElementId,
    index: usize,
    locked: bool,
    on_remove: Rc<dyn Fn(usize, &mut Window, &mut App)>,
    progress: Option<&'a FileProgress>,
}

fn row(row: Row, cx: &App) -> AnyElement {
    let theme = cx.theme();
    let colors = &theme.colors;
    let Row {
        disabled,
        file,
        id,
        index,
        locked,
        on_remove,
        progress,
    } = row;
    let busy = progress.is_some_and(FileProgress::is_busy);

    div()
        .flex()
        .flex_wrap()
        .items_center()
        .gap_x(SPACE_3)
        .min_h(theme.density.control_height() + px(8.0))
        .py(px(4.0))
        .pl(theme.density.control_padding())
        .pr(px(4.0))
        .border_1()
        .border_color(colors.line_strong)
        .when(index > 0, |row| row.mt(px(-1.0)))
        .text_size(theme.density.text_size())
        .child(
            div()
                .flex()
                .items_center()
                .w_full()
                .gap(SPACE_3)
                .child(
                    div()
                        .flex_none()
                        .text_color(colors.ink_muted)
                        .child(Icon::new(IconName::Description)),
                )
                .child(
                    div()
                        .flex_1()
                        .min_w_0()
                        .overflow_hidden()
                        .text_ellipsis()
                        .whitespace_nowrap()
                        .child(file.name.clone()),
                )
                .child(
                    div()
                        .flex_none()
                        .text_color(colors.ink_muted)
                        .font_family(tokens::FONT_MONO)
                        .text_size(px(12.0))
                        .child(file_size(file.size)),
                )
                // Empty cells keep their gap, like the empty columns of the React grid.
                .child(match progress {
                    Some(progress) => status(progress, cx),
                    None => div().flex_none().into_any_element(),
                })
                .child(if locked {
                    div().flex_none().into_any_element()
                } else {
                    IconButton::new(
                        (id.clone(), format!("remove-{index}")),
                        cx.text_with(Text::FileInputRemove, &[("name", &file.name)]),
                        IconName::Close,
                    )
                    .size(Size::Sm)
                    .variant(ButtonVariant::Ghost)
                    .disabled(disabled)
                    .on_click(move |_, window, cx| on_remove(index, window, cx))
                    .into_any_element()
                }),
        )
        .when(busy, |row| {
            row.child(div().w_full().pt(px(2.0)).pb(px(4.0)).pr(px(4.0)).child({
                let bar = Progress::new((id.clone(), format!("bar-{index}")))
                    .label(cx.text_with(Text::FileInputUploading, &[("name", &file.name)]));

                match progress.and_then(|progress| progress.percent) {
                    Some(percent) => bar.value(percent),
                    None => bar,
                }
            }))
        })
        .into_any_element()
}

impl RenderOnce for InputFile {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let browse_focus = window
            .use_keyed_state((self.id.clone(), "browse"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let initial = self.default_rejected.clone();
        let rejected =
            window.use_keyed_state((self.id.clone(), "rejected"), cx, |_, _| Rejected(initial));
        let frozen = self.disabled || self.locked;
        let latest =
            window.use_keyed_state((self.id.clone(), "latest"), cx, |_, _| Latest::default());

        latest.update(cx, |latest, _| {
            latest.held = self.value.clone();
            latest.frozen = frozen;
        });

        let limit = if self.multiple {
            self.max_files
        } else {
            Some(1)
        };
        let commit: Rc<dyn Fn(Vec<PickedFile>, &mut Window, &mut App)> = {
            let on_change = self.on_value_change.clone();

            Rc::new(move |files, window, cx| {
                if let Some(on_change) = &on_change {
                    on_change(&files, window, cx);
                }
            })
        };
        let ingest: Ingest = {
            let (accept, max_size, multiple) = (self.accept.clone(), self.max_size, self.multiple);
            let (latest, rejected, commit) = (latest.clone(), rejected.clone(), commit.clone());

            Rc::new(move |paths, window, cx| {
                let (held, frozen) = {
                    let latest = latest.read(cx);

                    (latest.held.clone(), latest.frozen)
                };

                if frozen {
                    return;
                }

                let incoming: Vec<PickedFile> = paths
                    .into_iter()
                    .filter_map(PickedFile::from_path)
                    .collect();
                let base = if multiple { held } else { Vec::new() };
                let pairs = |files: &[PickedFile]| -> Vec<(String, u64)> {
                    files
                        .iter()
                        .map(|file| (file.name.to_string(), file.size))
                        .collect()
                };
                let rules = Rules {
                    accept: &accept,
                    limit,
                    max_size,
                };
                let (accepted, refused) = admit(&rules, &pairs(&base), &pairs(&incoming));
                let messages = refused
                    .iter()
                    .map(|&(index, reason)| {
                        let name = &incoming[index].name;

                        match reason {
                            Reject::Type => {
                                cx.text_with(Text::FileInputRejectType, &[("name", name)])
                            }
                            Reject::Size => cx.text_with(
                                Text::FileInputRejectSize,
                                &[
                                    ("name", name),
                                    ("size", &file_size(max_size.unwrap_or_default())),
                                ],
                            ),
                            Reject::One => {
                                cx.text_with(Text::FileInputRejectOne, &[("name", name)])
                            }
                            Reject::Limit => cx.text_with(
                                Text::FileInputRejectLimit,
                                &[("name", name), ("n", &limit.unwrap_or_default())],
                            ),
                        }
                    })
                    .collect();

                rejected.update(cx, |rejected, cx| {
                    rejected.0 = messages;
                    cx.notify();
                });

                if accepted.is_empty() {
                    return;
                }

                let mut files = base;

                files.extend(accepted.into_iter().map(|index| incoming[index].clone()));
                commit(files, window, cx);
            })
        };
        let browse: Rc<dyn Fn(&mut Window, &mut App)> = {
            let (ingest, multiple) = (ingest.clone(), self.multiple);

            Rc::new(move |window: &mut Window, cx: &mut App| {
                if frozen {
                    return;
                }

                let chosen = cx.prompt_for_paths(PathPromptOptions {
                    files: true,
                    directories: false,
                    multiple,
                    prompt: None,
                });
                let ingest = ingest.clone();

                window
                    .spawn(cx, async move |cx| {
                        if let Ok(Ok(Some(paths))) = chosen.await {
                            cx.update(|window, cx| ingest(paths, window, cx)).ok();
                        }
                    })
                    .detach();
            })
        };
        let remove: Rc<dyn Fn(usize, &mut Window, &mut App)> = {
            let (held, rejected, commit, locked) = (
                self.value.clone(),
                rejected.clone(),
                commit.clone(),
                self.locked,
            );

            Rc::new(move |index, window, cx| {
                if locked {
                    return;
                }

                rejected.update(cx, |rejected, cx| {
                    rejected.0.clear();
                    cx.notify();
                });

                let files = held
                    .iter()
                    .enumerate()
                    .filter(|&(position, _)| position != index)
                    .map(|(_, file)| file.clone())
                    .collect();

                commit(files, window, cx);
            })
        };
        let clear_all: Rc<dyn Fn(&mut Window, &mut App)> = {
            let (rejected, commit, locked) = (rejected.clone(), commit.clone(), self.locked);

            Rc::new(move |window: &mut Window, cx: &mut App| {
                if locked {
                    return;
                }

                rejected.update(cx, |rejected, cx| {
                    rejected.0.clear();
                    cx.notify();
                });
                commit(Vec::new(), window, cx);
            })
        };
        let theme = cx.theme();
        let colors = theme.colors.clone();
        let (density, shows_ring) = (
            theme.density,
            browse_focus.is_focused(window) && crate::shared::keyboard_focus(window, cx),
        );
        let browse_label = cx.text(Text::FileInputBrowse);
        let control = if self.button {
            self.compact(&browse_focus, &browse, &clear_all, cx)
        } else {
            let press = browse.clone();
            let key_press = browse.clone();
            let drop = ingest.clone();
            let trigger = div()
                .id((self.id.clone(), "browse"))
                .role(Role::Button)
                .aria_label(browse_label.clone())
                .relative()
                .text_color(if self.disabled {
                    colors.ink_subtle
                } else {
                    colors.ink
                })
                .font_weight(FontWeight::MEDIUM)
                .underline()
                .when(!self.disabled, |trigger| {
                    trigger.track_focus(&browse_focus.clone().tab_stop(true))
                })
                .when(self.disabled, |trigger| {
                    trigger.cursor(CursorStyle::OperationNotAllowed)
                })
                .when(!frozen, |trigger| {
                    trigger
                        .cursor_pointer()
                        .on_click(move |_, window, cx| press(window, cx))
                        .on_key_down(move |event, window, cx| {
                            if matches!(event.keystroke.key.as_str(), "enter" | "space") {
                                key_press(window, cx);
                                cx.stop_propagation();
                            }
                        })
                })
                .child(browse_label)
                .when(shows_ring, |trigger| trigger.child(focus_ring(px(0.0), cx)))
                .a11y_disabled(self.locked || self.disabled);

            div()
                .id((self.id.clone(), "drop"))
                .flex()
                .flex_col()
                .items_center()
                .gap(SPACE_2)
                .py(SPACE_6)
                .px(SPACE_4)
                .border_1()
                .when(!self.locked, |zone| zone.border_dashed())
                .border_color(colors.line_strong)
                .bg(colors.bg)
                .text_color(colors.ink_muted)
                .text_size(density.text_size())
                .when(self.locked, |zone| {
                    zone.border_color(colors.line).bg(colors.surface)
                })
                .when(self.disabled, |zone| {
                    zone.bg(colors.surface)
                        .text_color(colors.ink_subtle)
                        .cursor(CursorStyle::OperationNotAllowed)
                })
                .when(!frozen, |zone| {
                    zone.on_drop(move |paths: &ExternalPaths, window, cx| {
                        drop(paths.paths().to_vec(), window, cx)
                    })
                    .drag_over::<ExternalPaths>(move |style, _, _, _| {
                        style
                            .border_color(colors.focus)
                            .bg(colors.surface)
                            .text_color(colors.ink)
                    })
                })
                .child(Icon::new(IconName::Upload).size(px(24.0)))
                .child(
                    div()
                        .flex()
                        .items_center()
                        .gap(px(4.0))
                        .child(cx.text(Text::FileInputDrop))
                        .child(trigger),
                )
                .into_any_element()
        };
        let messages = rejected.read(cx).0.clone();
        let list = (!self.button && !self.value.is_empty()).then(|| {
            div()
                .id((self.id.clone(), "files"))
                .role(Role::List)
                .aria_label(cx.text(Text::FileInputList))
                .children(self.value.iter().enumerate().map(|(index, file)| {
                    row(
                        Row {
                            disabled: self.disabled,
                            file,
                            id: &self.id,
                            index,
                            locked: self.locked,
                            on_remove: remove.clone(),
                            progress: self
                                .progress
                                .iter()
                                .find(|(name, _)| *name == file.name)
                                .map(|(_, state)| state),
                        },
                        cx,
                    )
                }))
        });
        let mut field = Field::new();

        if !self.disabled {
            field = field.target(&browse_focus);
        }

        if let Some(label) = self.label.clone() {
            field = field.label(label);
        }

        if let Some(error) = self.error.clone() {
            field = field.error(error);
        } else if let Some(hint) = self.hint.clone() {
            field = field.hint(hint);
        }

        field
            .child(control)
            .when(!messages.is_empty(), |field| {
                field.child(
                    div()
                        .id((self.id.clone(), "rejected"))
                        .role(Role::Alert)
                        .text_style(tokens::TEXT_CAPTION)
                        .text_color(colors.danger)
                        .children(messages),
                )
            })
            .children(list)
    }
}

impl InputFile {
    fn compact(
        &self,
        focus: &FocusHandle,
        browse: &Rc<dyn Fn(&mut Window, &mut App)>,
        clear_all: &Rc<dyn Fn(&mut Window, &mut App)>,
        cx: &mut App,
    ) -> AnyElement {
        let colors = cx.theme().colors.clone();
        let (name, remove_label) = match self.value.as_slice() {
            [] => (
                cx.text(Text::FileInputNone),
                cx.text(Text::FileInputRemoveAll),
            ),
            [file] => (
                file.name.clone(),
                cx.text_with(Text::FileInputRemove, &[("name", &file.name)]),
            ),
            files => (
                cx.text_with(Text::FileInputCount, &[("n", &files.len())]),
                cx.text(Text::FileInputRemoveAll),
            ),
        };
        let press = browse.clone();
        let clear = clear_all.clone();
        let count = self.value.len();
        let label = cx.text(if self.multiple {
            Text::FileInputChooseMany
        } else {
            Text::FileInputChooseOne
        });

        div()
            .flex()
            .items_center()
            .gap(SPACE_3)
            .min_w_0()
            .child(
                Button::new((self.id.clone(), "browse"), label)
                    .icon(IconName::Upload)
                    .variant(ButtonVariant::Secondary)
                    .disabled(self.disabled)
                    .focus_handle(focus)
                    .on_click(move |_, window, cx| press(window, cx)),
            )
            .child(
                div()
                    .min_w_0()
                    .overflow_hidden()
                    .text_ellipsis()
                    .whitespace_nowrap()
                    .text_color(if count == 0 {
                        colors.ink_muted
                    } else {
                        colors.ink
                    })
                    .child(name),
            )
            .when(count > 0 && !self.locked, |row| {
                row.child(
                    IconButton::new((self.id.clone(), "clear"), remove_label, IconName::Close)
                        .size(Size::Sm)
                        .variant(ButtonVariant::Ghost)
                        .disabled(self.disabled)
                        .on_click(move |_, window, cx| clear(window, cx)),
                )
            })
            .into_any_element()
    }
}
