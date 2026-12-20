use super::button::{Button, ButtonVariant};
use super::dialog::{
    DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, close_dialog,
};
use super::modal::{self, Modal};
use super::open::{OpenProps, open_api};
use super::{ActionTone, Size};
use crate::icon_name::IconName;
use crate::shared::floating;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, Entity, IntoElement, ParentElement, Pixels, RenderOnce,
    SharedString, Task, Window, div, prelude::*, px,
};
use std::rc::Rc;

type Action = Rc<dyn Fn(&mut Window, &mut App) -> ActionResult>;

/// What the confirm action of an [`AlertDialog`] does next.
pub enum ActionResult {
    /// It is done: the dialog closes.
    Done,
    /// It is running. The dialog stays open, with the button busy and Cancel and Esc off, until
    /// the task ends. An `Err` shows its message inside the dialog and puts focus on Cancel.
    Wait(Task<Result<(), SharedString>>),
}

#[derive(Default)]
struct Progress {
    busy: bool,
    error: Option<SharedString>,
    focus_cancel: bool,
    task: Option<Task<()>>,
}

/// A modal that interrupts for a decision that matters, with its buttons built in. Focus starts
/// on Cancel. Esc and Cancel close it; a click on the scrim does not.
#[derive(IntoElement)]
pub struct AlertDialog {
    id: ElementId,
    action_label: Option<SharedString>,
    cancel_label: Option<SharedString>,
    children: Vec<AnyElement>,
    description: SharedString,
    destructive: bool,
    on_action: Option<Action>,
    open: OpenProps,
    title: SharedString,
    trigger: Option<AnyElement>,
    width: Option<Pixels>,
}

impl AlertDialog {
    /// `title` and `description` say what will happen and what will be lost.
    pub fn new(
        id: impl Into<ElementId>,
        title: impl Into<SharedString>,
        description: impl Into<SharedString>,
    ) -> Self {
        Self {
            id: id.into(),
            action_label: None,
            cancel_label: None,
            children: Vec::new(),
            description: description.into(),
            destructive: false,
            on_action: None,
            open: OpenProps::default(),
            title: title.into(),
            trigger: None,
            width: None,
        }
    }

    /// Name the action with the verb, such as "Delete project". Default "Confirm".
    pub fn action_label(mut self, label: impl Into<SharedString>) -> Self {
        self.action_label = Some(label.into());
        self
    }

    pub fn cancel_label(mut self, label: impl Into<SharedString>) -> Self {
        self.cancel_label = Some(label.into());
        self
    }

    /// Makes the confirm button a danger button.
    pub fn destructive(mut self, destructive: bool) -> Self {
        self.destructive = destructive;
        self
    }

    /// Runs on the confirm button. Return [`ActionResult::Wait`] for work that takes time.
    pub fn on_action(
        mut self,
        handler: impl Fn(&mut Window, &mut App) -> ActionResult + 'static,
    ) -> Self {
        self.on_action = Some(Rc::new(handler));
        self
    }

    pub fn trigger(mut self, trigger: impl IntoElement) -> Self {
        self.trigger = Some(trigger.into_any_element());
        self
    }

    pub fn width(mut self, width: Pixels) -> Self {
        self.width = Some(width);
        self
    }

    open_api!(open);
}

impl ParentElement for AlertDialog {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

fn confirm(
    progress: &Entity<Progress>,
    layer: &super::open::Layer,
    on_action: Option<&Action>,
    window: &mut Window,
    cx: &mut App,
) {
    progress.update(cx, |progress, cx| {
        progress.error = None;
        cx.notify();
    });

    let result = on_action.map_or(ActionResult::Done, |action| action(window, cx));
    let ActionResult::Wait(task) = result else {
        layer.set(false, window, cx);

        return;
    };

    progress.update(cx, |progress, cx| {
        progress.busy = true;
        cx.notify();
    });

    let (layer, progress_done) = (layer.clone(), progress.clone());
    let waiting = window.spawn(cx, async move |cx| {
        let outcome = task.await;

        cx.update(|window, cx| {
            progress_done.update(cx, |progress, cx| {
                progress.busy = false;
                progress.error = outcome.clone().err();
                progress.focus_cancel = outcome.is_err();
                cx.notify();
            });

            if outcome.is_ok() {
                layer.set(false, window, cx);
            }
        })
        .ok();
    });

    progress.update(cx, |progress, _| progress.task = Some(waiting));
}

impl RenderOnce for AlertDialog {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let cancel_focus = window
            .use_keyed_state((self.id.clone(), "cancel"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let progress = window.use_keyed_state((self.id.clone(), "progress"), cx, |_, _| {
            Progress::default()
        });
        let (busy, error) = {
            let progress = progress.read(cx);

            (progress.busy, progress.error.clone())
        };

        if !layer.is_open(cx) && error.is_some() {
            progress.update(cx, |progress, _| progress.error = None);
        }

        if progress.update(cx, |progress, _| std::mem::take(&mut progress.focus_cancel)) {
            let cancel_focus = cancel_focus.clone();

            window.defer(cx, move |window, cx| cancel_focus.focus(window, cx));
        }

        let theme = cx.theme();
        let colors = theme.colors.clone();
        let cancel_label = self
            .cancel_label
            .unwrap_or_else(|| cx.text(Text::ExtrasAlertDialogCancel));
        let action_label = self
            .action_label
            .unwrap_or_else(|| cx.text(Text::ExtrasAlertDialogConfirm));
        let tone = if self.destructive {
            ActionTone::Danger
        } else {
            ActionTone::Neutral
        };
        let on_action = self.on_action;
        let confirm_layer = layer.clone();
        let confirm_progress = progress.clone();
        let density = theme.density;
        let alert = error.map(|message| {
            div()
                .flex()
                .items_start()
                .gap(tokens::SPACE_3)
                .px(tokens::SPACE_4)
                .py(tokens::SPACE_3)
                .border_1()
                .border_color(colors.line)
                .bg(colors.danger_bg)
                .text_color(colors.ink)
                .child(
                    div()
                        .mt((density.line_height() - px(16.0)) / 2.0)
                        .text_color(colors.danger)
                        .child(super::icon::Icon::new(IconName::Error)),
                )
                .child(div().flex_1().min_w_0().child(message))
        });

        let panel = floating(cx)
            .id((self.id.clone(), "panel"))
            .flex()
            .flex_col()
            .w(self.width.unwrap_or(px(440.0)))
            .max_w_full()
            .text_size(density.text_size())
            .line_height(density.line_height())
            .child(
                DialogHeader::new()
                    .without_close_space()
                    .child(DialogTitle::new(self.title.clone())),
            )
            .child(
                DialogContent::new()
                    .child(DialogDescription::new(self.description))
                    .children(self.children)
                    .children(alert),
            )
            .child(
                DialogFooter::new()
                    .child(
                        Button::new((self.id.clone(), "cancel-button"), cancel_label)
                            .focus_handle(&cancel_focus)
                            .size(Size::Md)
                            .disabled(busy)
                            .on_click(|_, window, cx| close_dialog(window, cx)),
                    )
                    .child(
                        Button::new((self.id.clone(), "action-button"), action_label)
                            .variant(ButtonVariant::Primary)
                            .tone(tone)
                            .loading(busy)
                            .on_click(move |_, window, cx| {
                                confirm(
                                    &confirm_progress,
                                    &confirm_layer,
                                    on_action.as_ref(),
                                    window,
                                    cx,
                                )
                            }),
                    ),
            );

        let trigger = self
            .trigger
            .map(|trigger| modal::trigger((self.id.clone(), "trigger").into(), &layer, trigger));

        div().children(trigger).child(
            Modal::new((self.id, "modal"), &layer, &focus, panel)
                .alert(true)
                .blocked(busy)
                .initial_focus(Some(cancel_focus))
                .label(Some(self.title)),
        )
    }
}
