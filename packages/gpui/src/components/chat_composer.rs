use super::button::ButtonVariant;
use super::icon_button::IconButton;
use super::input::{InputState, Options, Variation, text_field, watch};
use crate::icon_name::IconName;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, Entity, InteractiveElement, IntoElement, KeyDownEvent, RenderOnce,
    SharedString, Window, div, prelude::*,
};
use std::rc::Rc;

type SendFn = Rc<dyn Fn(&mut Window, &mut App)>;
type OnSend = Rc<dyn Fn(SharedString, &mut Window, &mut App)>;
type ActionFn = Box<dyn FnOnce(ChatComposerContext, &mut Window, &mut App) -> AnyElement>;

/// What a custom [`ChatComposer::action`] knows about the composer.
#[derive(Clone)]
pub struct ChatComposerContext {
    /// The composer is disabled.
    pub disabled: bool,
    /// The text is blank.
    pub empty: bool,
    /// The text as typed, not trimmed.
    pub value: SharedString,
    send: SendFn,
}

impl ChatComposerContext {
    /// Sends the trimmed text and clears the box, as Enter does. Nothing happens while the text is
    /// blank, the composer is disabled or it has no `on_send`.
    pub fn send(&self, window: &mut Window, cx: &mut App) {
        (self.send)(window, cx);
    }
}

/// A message box: a text area that grows with its text, buttons around it and a send button that
/// stays disabled while the text is blank.
///
/// The app owns the text: create the state with [`InputState::multi_line`]. Enter sends and
/// Shift+Enter breaks the line, but Enter does not send while an input method is composing. The
/// box is cleared before `on_send` runs, so the app can put the text back when sending fails.
///
/// Without `on_send` nothing can send: the send button is disabled, Enter does nothing and the
/// text stays.
#[derive(IntoElement)]
pub struct ChatComposer {
    id: ElementId,
    action: Option<ActionFn>,
    attach: Option<Rc<dyn Fn(&mut Window, &mut App)>>,
    disabled: bool,
    label: Option<SharedString>,
    leading: Vec<AnyElement>,
    max_rows: usize,
    on_send: Option<OnSend>,
    placeholder: Option<SharedString>,
    state: Entity<InputState>,
    trailing: Vec<AnyElement>,
}

impl ChatComposer {
    pub fn new(id: impl Into<ElementId>, state: &Entity<InputState>) -> Self {
        Self {
            id: id.into(),
            action: None,
            attach: None,
            disabled: false,
            label: None,
            leading: Vec::new(),
            max_rows: 6,
            on_send: None,
            placeholder: None,
            state: state.clone(),
            trailing: Vec::new(),
        }
    }

    /// Replaces the send button: a stop button while a reply streams, a microphone, a save button.
    /// The function gets the context to call `send` from its own button.
    pub fn action<E: IntoElement>(
        mut self,
        action: impl FnOnce(ChatComposerContext, &mut Window, &mut App) -> E + 'static,
    ) -> Self {
        self.action = Some(Box::new(move |context, window, cx| {
            action(context, window, cx).into_any_element()
        }));
        self
    }

    /// Adds an attach button before everything else. Prefer [`ChatComposer::leading`] for
    /// anything new.
    pub fn on_attach(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.attach = Some(Rc::new(handler));
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Sets the accessible name of the text area. Default "Message".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Before the text area, after the attach button. Add several for several controls.
    pub fn leading(mut self, child: impl IntoElement) -> Self {
        self.leading.push(child.into_any_element());
        self
    }

    /// Sets how many lines the text area grows to before it scrolls. Default 6.
    pub fn max_rows(mut self, max_rows: usize) -> Self {
        self.max_rows = max_rows.max(1);
        self
    }

    /// Gets the trimmed text, after the box was cleared.
    pub fn on_send(
        mut self,
        handler: impl Fn(SharedString, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_send = Some(Rc::new(handler));
        self
    }

    /// Default "Write a message".
    pub fn placeholder(mut self, placeholder: impl Into<SharedString>) -> Self {
        self.placeholder = Some(placeholder.into());
        self
    }

    /// After the text area, before the action.
    pub fn trailing(mut self, child: impl IntoElement) -> Self {
        self.trailing.push(child.into_any_element());
        self
    }
}

impl RenderOnce for ChatComposer {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        watch(&self.id, &self.state, window, cx);

        let colors = cx.theme().colors.clone();
        let control = cx.theme().density.control_height();
        let value = self.state.read(cx).value();
        let empty = value.trim().is_empty();
        let sendable = !self.disabled && !empty && self.on_send.is_some();
        let send: SendFn = {
            let (state, on_send) = (self.state.clone(), self.on_send.clone());

            Rc::new(move |window, cx| {
                let Some(on_send) = &on_send else {
                    return;
                };
                let text: SharedString = state.read(cx).value().trim().to_string().into();

                if !sendable || text.is_empty() {
                    return;
                }

                state.update(cx, |state, cx| state.set_value("", window, cx));
                on_send(text, window, cx);
            })
        };
        let options = Options {
            disabled: self.disabled,
            label: Some(
                self.label
                    .unwrap_or_else(|| cx.text(Text::ExtrasChatMessage)),
            ),
            placeholder: Some(
                self.placeholder
                    .unwrap_or_else(|| cx.text(Text::ExtrasChatPlaceholder)),
            ),
            ..Options::default()
        };
        let input = text_field(
            (self.id.clone(), "text").into(),
            &self.state,
            options,
            Variation {
                grow: Some(self.max_rows),
                ..Variation::default()
            },
            window,
            cx,
        );
        let on_enter = {
            let (state, send) = (self.state.clone(), send.clone());

            move |event: &KeyDownEvent, window: &mut Window, cx: &mut App| {
                let key = &event.keystroke;
                let typing = state.read(cx).is_focused(window) && !state.read(cx).is_composing(cx);

                if key.key == "enter" && !key.modifiers.shift && typing {
                    send(window, cx);
                    cx.stop_propagation();
                }
            }
        };
        let action = match self.action {
            Some(action) => action(
                ChatComposerContext {
                    disabled: self.disabled,
                    empty,
                    value,
                    send: send.clone(),
                },
                window,
                cx,
            ),
            None => IconButton::new(
                (self.id.clone(), "send"),
                cx.text(Text::ExtrasChatSend),
                IconName::Send,
            )
            .variant(ButtonVariant::Primary)
            .disabled(!sendable)
            .on_click(move |_, window, cx| send(window, cx))
            .into_any_element(),
        };
        let slot = |children: Vec<AnyElement>| {
            (!children.is_empty()).then(|| {
                div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .gap(tokens::SPACE_2)
                    .min_h(control)
                    .children(children)
            })
        };
        let attach = self.attach.map(|attach| {
            IconButton::new(
                (self.id.clone(), "attach"),
                cx.text(Text::ExtrasChatAttach),
                IconName::AttachFile,
            )
            .disabled(self.disabled)
            .on_click(move |_, window, cx| attach(window, cx))
        });

        div()
            .id(self.id)
            .capture_key_down(on_enter)
            .flex()
            .items_end()
            .gap(tokens::SPACE_2)
            .p(tokens::SPACE_3)
            .border_t_1()
            .border_color(colors.line)
            .bg(colors.surface)
            .children(attach)
            .children(slot(self.leading))
            .child(div().flex_1().min_w_0().child(input))
            .children(slot(self.trailing))
            .child(action)
    }
}

#[cfg(test)]
mod tests {
    use super::ChatComposer;
    use crate::components::input::InputState;
    use crate::{Appearance, Density, Theme};
    use gpui::{
        AppContext, Context, Entity, IntoElement, Render, TestAppContext, Window, div, prelude::*,
    };
    use std::cell::RefCell;
    use std::rc::Rc;

    struct View {
        state: Entity<InputState>,
        sent: Rc<RefCell<Vec<String>>>,
    }

    impl Render for View {
        fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
            let sent = self.sent.clone();

            div().child(
                ChatComposer::new("composer", &self.state)
                    .on_send(move |text, _, _| sent.borrow_mut().push(text.to_string())),
            )
        }
    }

    #[gpui::test]
    fn enter_does_not_send_while_an_input_method_is_composing(cx: &mut TestAppContext) {
        cx.update(|cx| {
            crate::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
        });

        let sent = Rc::new(RefCell::new(Vec::new()));
        let log = sent.clone();
        let (view, cx) = cx.add_window_view(move |window, cx| View {
            state: cx.new(|cx| InputState::multi_line(window, cx)),
            sent: log,
        });
        let state = view.read_with(cx, |view, _| view.state.clone());

        cx.update(|window, cx| {
            window.activate_window();
            state.update(cx, |state, cx| state.focus(window, cx));
            window.draw(cx).clear(cx);
        });
        cx.simulate_input("hi");
        cx.update(|window, cx| {
            state.update(cx, |state, cx| state.start_composing("に", window, cx));
        });
        assert!(state.read_with(cx, |state, cx| state.is_composing(cx)));

        cx.simulate_keystrokes("enter");
        assert!(
            sent.borrow().is_empty(),
            "Enter picks the candidate, it does not send"
        );
    }
}
