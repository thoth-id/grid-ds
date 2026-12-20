use super::button::{Button, ButtonVariant};
use super::field::Field;
use super::icon::Icon;
use super::input_file::PickedFile;
use crate::core::files::Accept;
use crate::icon_name::IconName;
use crate::strings::ActiveStrings;
use crate::styled::StyledExt;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens::{self, SPACE_2, SPACE_3};
use gpui::{
    App, CursorStyle, ElementId, InteractiveElement, IntoElement, ObjectFit, ParentElement,
    PathPromptOptions, RenderOnce, Role, SharedString, Styled, Window, div, img, prelude::*, px,
};
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&Option<PickedFile>, &mut Window, &mut App)>;

/// Shown at most this wide, as the frame of a photo keeps a 4 to 3 shape.
const MAX_WIDTH: f32 = 360.0;

/// The message of the last photo that could not be used.
struct Problem(Option<SharedString>);

/// A photo in a 4 to 3 frame. The system camera is out of reach of a GPUI app, so "Take photo"
/// opens the system dialog for an image file instead of a live preview: choosing the file is
/// the capture, and there is no step to confirm it. With a photo the frame shows it, cropped to
/// fill, with "Retake" and "Remove photo" below.
#[derive(IntoElement)]
pub struct InputPhoto {
    id: ElementId,
    disabled: bool,
    error: Option<SharedString>,
    hint: Option<SharedString>,
    label: Option<SharedString>,
    locked: bool,
    on_value_change: Option<ChangeHandler>,
    value: Option<PickedFile>,
}

impl InputPhoto {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            disabled: false,
            error: None,
            hint: None,
            label: None,
            locked: false,
            on_value_change: None,
            value: None,
        }
    }

    /// Greyed out, and the buttons do nothing.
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

    /// Shows the photo but "Retake" and "Remove photo" do nothing.
    pub fn locked(mut self, locked: bool) -> Self {
        self.locked = locked;
        self
    }

    /// Runs with the photo chosen, and with `None` when it is removed. A photo without a `path`
    /// shows as a message instead of the image.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&Option<PickedFile>, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    pub fn value(mut self, value: Option<PickedFile>) -> Self {
        self.value = value;
        self
    }
}

impl RenderOnce for InputPhoto {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let problem =
            window.use_keyed_state((self.id.clone(), "problem"), cx, |_, _| Problem(None));
        let frozen = self.disabled || self.locked;
        let latest = window.use_keyed_state((self.id.clone(), "frozen"), cx, |_, _| false);

        latest.update(cx, |latest, _| *latest = frozen);

        let report = {
            let on_change = self.on_value_change.clone();

            Rc::new(
                move |value: Option<PickedFile>, window: &mut Window, cx: &mut App| {
                    if let Some(on_change) = &on_change {
                        on_change(&value, window, cx);
                    }
                },
            )
        };
        let choose = {
            let (problem, report, latest) = (problem.clone(), report.clone(), latest.clone());

            Rc::new(move |window: &mut Window, cx: &mut App| {
                if *latest.read(cx) {
                    return;
                }

                let chosen = cx.prompt_for_paths(PathPromptOptions {
                    files: true,
                    directories: false,
                    multiple: false,
                    prompt: None,
                });
                let (problem, report, latest) = (problem.clone(), report.clone(), latest.clone());

                window
                    .spawn(cx, async move |cx| {
                        let Ok(Ok(Some(paths))) = chosen.await else {
                            return;
                        };

                        cx.update(|window, cx| {
                            if *latest.read(cx) {
                                return;
                            }

                            let photo = paths.into_iter().next().and_then(PickedFile::from_path);
                            let message = match &photo {
                                None => Some(cx.text(Text::PhotoFailed)),
                                Some(photo) if !Accept::new(["image/*"]).allows(&photo.name) => {
                                    Some(cx.text_with(
                                        Text::FileInputRejectType,
                                        &[("name", &photo.name)],
                                    ))
                                }
                                Some(_) => None,
                            };
                            let accepted = message.is_none();

                            problem.update(cx, |problem, cx| {
                                problem.0 = message;
                                cx.notify();
                            });

                            if let Some(photo) = photo.filter(|_| accepted) {
                                report(Some(photo), window, cx);
                            }
                        })
                        .ok();
                    })
                    .detach();
            })
        };
        let theme = cx.theme();
        let colors = theme.colors.clone();
        let disabled = self.disabled;
        let take = move |id: ElementId,
                         label: SharedString,
                         variant: ButtonVariant,
                         icon: Option<IconName>| {
            let choose = choose.clone();
            let button = Button::new(id, label)
                .variant(variant)
                .disabled(disabled)
                .on_click(move |_, window, cx| choose(window, cx));

            match icon {
                Some(icon) => button.icon(icon),
                None => button,
            }
        };
        let source = self.value.as_ref().map(|photo| photo.path.clone());
        let frame = div()
            .id((self.id.clone(), "frame"))
            .relative()
            .w_full()
            .aspect_ratio(4.0 / 3.0)
            .overflow_hidden()
            .border_1()
            .border_color(colors.line_strong)
            .bg(colors.surface);
        let frame = match source {
            Some(path) => {
                let failed = cx.text(Text::PhotoFailed);
                let muted = colors.ink_muted;
                let fallback = move || {
                    div()
                        .size_full()
                        .flex()
                        .items_center()
                        .justify_center()
                        .text_color(muted)
                        .child(failed.clone())
                        .into_any_element()
                };

                frame
                    .role(Role::Image)
                    .aria_label(cx.text(Text::PhotoAlt))
                    .when(self.locked, |frame| frame.border_color(colors.line))
                    .child(match path {
                        Some(path) => img(path)
                            .size_full()
                            .object_fit(ObjectFit::Cover)
                            .with_fallback(fallback)
                            .into_any_element(),
                        None => fallback(),
                    })
            }
            None => frame
                .border_dashed()
                .bg(colors.bg)
                .when(self.locked, |frame| {
                    frame.border_color(colors.line).bg(colors.surface)
                })
                .when(self.disabled, |frame| {
                    frame
                        .bg(colors.surface)
                        .cursor(CursorStyle::OperationNotAllowed)
                })
                .child(
                    div()
                        .absolute()
                        .size_full()
                        .flex()
                        .flex_col()
                        .items_center()
                        .justify_center()
                        .gap(SPACE_3)
                        .text_color(if self.disabled {
                            colors.ink_subtle
                        } else {
                            colors.ink_muted
                        })
                        .child(Icon::new(IconName::PhotoCamera).size(px(32.0)))
                        .child(take(
                            (self.id.clone(), "take").into(),
                            cx.text(Text::PhotoTake),
                            ButtonVariant::Secondary,
                            None,
                        )),
                ),
        };
        let bar = self.value.is_some().then(|| {
            let remove = {
                let (problem, report, locked) = (problem.clone(), report.clone(), self.locked);

                move |_: &gpui::ClickEvent, window: &mut Window, cx: &mut App| {
                    if locked {
                        return;
                    }

                    problem.update(cx, |problem, cx| {
                        problem.0 = None;
                        cx.notify();
                    });
                    report(None, window, cx);
                }
            };

            div()
                .flex()
                .flex_wrap()
                .items_center()
                .gap(SPACE_2)
                .child(take(
                    (self.id.clone(), "retake").into(),
                    cx.text(Text::PhotoRetake),
                    ButtonVariant::Secondary,
                    Some(IconName::Replay),
                ))
                .when(!self.locked, |bar| {
                    bar.child(
                        Button::new((self.id.clone(), "remove"), cx.text(Text::PhotoRemove))
                            .variant(ButtonVariant::Ghost)
                            .icon(IconName::Delete)
                            .disabled(self.disabled)
                            .on_click(remove),
                    )
                })
        });
        let message = problem.read(cx).0.clone();
        let mut field = Field::new();

        if let Some(label) = self.label.clone() {
            field = field.label(label);
        }

        if let Some(error) = self.error.clone() {
            field = field.error(error);
        } else if let Some(hint) = self.hint.clone() {
            field = field.hint(hint);
        }

        div().w_full().max_w(px(MAX_WIDTH)).child(
            field.child(
                div()
                    .flex()
                    .flex_col()
                    .gap(SPACE_2)
                    .child(frame)
                    .children(bar)
                    .when_some(message, |column, message| {
                        column.child(
                            div()
                                .id((self.id.clone(), "problem"))
                                .role(Role::Alert)
                                .text_style(tokens::TEXT_CAPTION)
                                .text_color(colors.danger)
                                .child(message),
                        )
                    }),
            ),
        )
    }
}
