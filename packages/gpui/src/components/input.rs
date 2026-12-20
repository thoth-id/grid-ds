use super::Size;
use super::field::Field;
use super::icon::Icon;
use super::input_number::NumberRules;
use super::input_otp::OtpRules;
use super::pointer::memo;
use crate::core::brazil;
use crate::core::masks::{self, MaskDefinition};
use crate::core::numbers::Parsed;
use crate::icon_name::IconName;
use crate::shared::{Fade, Glow, focus_ring, raised, raised_ring, tabular};
use crate::strings::ActiveStrings;
use crate::theme::ActiveTheme;
use crate::tokens::{self, Colors};
use gpui::{
    AnyElement, AnyView, App, AppContext, Context, CursorStyle, Div, Edges, ElementId, Empty,
    Entity, EventEmitter, FocusHandle, Focusable, FontWeight, InteractiveElement, IntoElement,
    MouseButton, ParentElement, PathBuilder, Pixels, Render, RenderOnce, Role, SharedString,
    StatefulInteractiveElement, Styled, Subscription, TextAlign, Window, accesskit::Toggled,
    canvas, div, point, prelude::*, px, relative,
};
use gpui_base::A11yDisabledExt;
use gpui_base::input::{
    InputAccessibility, InputEvent as EditorEvent, InputState as LineState, TextareaState,
};
use std::rc::Rc;

/// What an [`InputState`] tells the app. Subscribe with `cx.subscribe`.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum InputEvent {
    /// The value changed by typing, pasting, stepping or clearing. Setting it from code is silent.
    Change,
    /// Enter was pressed in a single-line field.
    Enter,
    Focus,
    Blur,
    /// An [`InputOtp`](super::input_otp::InputOtp) got all its characters.
    Complete,
}

enum Editor {
    Line(Entity<LineState>),
    Area(Entity<TextareaState>),
}

macro_rules! on_editor {
    ($editor:expr, $state:ident => $body:expr) => {
        match $editor {
            Editor::Line($state) => $body,
            Editor::Area($state) => $body,
        }
    };
}

#[derive(Clone, Copy)]
enum Delete {
    Backward,
    Forward,
}

/// The text of a form control, owned by the app so it can read, set and focus it.
/// Create it once, pass it to any `Input*` component and read it back:
///
/// ```ignore
/// let name = cx.new(|cx| InputState::new(window, cx));
/// Input::new("name", &name).label("Name")
/// name.read(cx).value()
/// name.update(cx, |state, cx| state.set_value("Ana", window, cx))
/// ```
pub struct InputState {
    editor: Editor,
    focus: FocusHandle,
    text: SharedString,
    touched: bool,
    masked: bool,
    centered: bool,
    grow: Option<usize>,
    placeholder: SharedString,
    mask: Option<MaskDefinition>,
    pending_delete: Option<Delete>,
    number: Option<f64>,
    number_rules: Option<NumberRules>,
    otp_active: usize,
    _subscription: Subscription,
}

impl EventEmitter<InputEvent> for InputState {}

impl Focusable for InputState {
    fn focus_handle(&self, _cx: &App) -> FocusHandle {
        self.focus.clone()
    }
}

impl InputState {
    /// Returns a single-line field, for every component but
    /// [`InputTextArea`](super::input_text_area::InputTextArea).
    pub fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let line = cx.new(|cx| LineState::new(window, cx));
        let subscription = cx.subscribe_in(&line, window, |state, _, event, window, cx| {
            state.on_editor_event(event, window, cx);
        });

        Self::with_editor(Editor::Line(line), subscription, cx)
    }

    /// Returns a field with several lines, for
    /// [`InputTextArea`](super::input_text_area::InputTextArea).
    pub fn multi_line(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let area = cx.new(|cx| TextareaState::new(window, cx).rows(4));
        let subscription = cx.subscribe_in(&area, window, |state, _, event, window, cx| {
            state.on_editor_event(event, window, cx);
        });

        Self::with_editor(Editor::Area(area), subscription, cx)
    }

    fn with_editor(editor: Editor, subscription: Subscription, cx: &mut Context<Self>) -> Self {
        let focus = on_editor!(&editor, state => state.read(cx).focus_handle(cx));

        Self {
            editor,
            focus,
            text: SharedString::default(),
            touched: false,
            masked: false,
            centered: false,
            grow: None,
            placeholder: SharedString::default(),
            mask: None,
            pending_delete: None,
            number: None,
            number_rules: None,
            otp_active: 0,
            _subscription: subscription,
        }
    }

    /// Starts with a value, for use right after [`InputState::new`].
    pub fn with_value(
        mut self,
        value: impl Into<SharedString>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> Self {
        self.set_value(value, window, cx);
        self
    }

    /// What the app uses: the text, except for an [`InputMask`](super::input_mask::InputMask),
    /// which gives the characters without separators.
    pub fn value(&self) -> SharedString {
        match &self.mask {
            Some(definition) => brazil::clean(
                &definition.mask,
                &self.text,
                definition.uppercase,
                &definition.tokens,
            )
            .into(),
            None => self.text.clone(),
        }
    }

    /// What the field shows, with the separators of a mask.
    pub fn text(&self) -> &SharedString {
        &self.text
    }

    /// The value of an [`InputNumber`](super::input_number::InputNumber): `None` while it is empty.
    pub fn number(&self) -> Option<f64> {
        self.number
    }

    /// Replaces the text. It does not send [`InputEvent::Change`] and clears the undo history.
    pub fn set_value(
        &mut self,
        value: impl Into<SharedString>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let value: SharedString = value.into();
        let text = match &self.mask {
            Some(definition) => brazil::format(
                &definition.mask,
                &value,
                definition.uppercase,
                &definition.tokens,
            )
            .into(),
            None => value,
        };

        self.write(text, window, cx);

        if let Some(rules) = self.number_rules {
            if let Parsed::Value(number) = rules.parse(&self.text) {
                self.number = Some(number);
            } else if self.text.is_empty() {
                self.number = None;
            }
        }

        cx.notify();
    }

    /// Sets the number of an [`InputNumber`](super::input_number::InputNumber), written as the
    /// locale does. It does not send [`InputEvent::Change`].
    pub fn set_number(&mut self, number: Option<f64>, window: &mut Window, cx: &mut Context<Self>) {
        self.number = number;
        let text = self.number_text();
        self.write(text, window, cx);
        cx.notify();
    }

    pub fn focus(&self, window: &mut Window, cx: &mut Context<Self>) {
        self.focus.focus(window, cx);
    }

    pub fn is_focused(&self, window: &Window) -> bool {
        self.focus.is_focused(window)
    }

    /// Whether the field has lost focus at least once. Errors of the format only show from then on.
    pub fn is_touched(&self) -> bool {
        self.touched
    }

    /// Forgets that the field lost focus, as a form reset does.
    pub(crate) fn untouch(&mut self, cx: &mut Context<Self>) {
        self.touched = false;
        cx.notify();
    }

    fn write(&mut self, text: SharedString, window: &mut Window, cx: &mut Context<Self>) {
        let content = text.to_string();

        on_editor!(&self.editor, state => state.update(cx, |state, cx| {
            state.set_value(content, window, cx);
        }));
        self.text = text;
    }

    fn editor_text(&self, cx: &App) -> SharedString {
        on_editor!(&self.editor, state => state.read(cx).value())
    }

    fn cursor(&self, cx: &App) -> usize {
        on_editor!(&self.editor, state => state.read(cx).cursor())
    }

    fn select(&self, offset: usize, cx: &mut Context<Self>) {
        on_editor!(&self.editor, state => state.update(cx, |state, cx| {
            state.set_selected_range(offset..offset, cx);
        }));
    }

    fn on_editor_event(
        &mut self,
        event: &EditorEvent,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        match event {
            EditorEvent::Change => self.on_typed(window, cx),
            EditorEvent::PressEnter { .. } => {
                if matches!(self.editor, Editor::Line(_)) {
                    cx.emit(InputEvent::Enter);
                }
            }
            EditorEvent::Focus => {
                cx.emit(InputEvent::Focus);
                cx.notify();
            }
            EditorEvent::Blur => self.on_blur(window, cx),
        }
    }

    fn on_typed(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let typed = self.editor_text(cx);

        if self.mask.is_some() {
            self.apply_mask(typed, window, cx);
        } else {
            self.text = typed;
        }

        if let Some(rules) = self.number_rules {
            let before = self.number;

            match rules.parse(&self.text) {
                Parsed::Empty => self.number = None,
                Parsed::Value(number) => self.number = Some(number),
                Parsed::Invalid => {}
            }

            if before != self.number {
                cx.emit(InputEvent::Change);
            }
        } else {
            cx.emit(InputEvent::Change);
        }

        cx.notify();
    }

    fn on_blur(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        self.touched = true;

        if self.number_rules.is_some() {
            self.commit_number(window, cx);
        }

        cx.emit(InputEvent::Blur);
        cx.notify();
    }

    fn apply_mask(&mut self, typed: SharedString, window: &mut Window, cx: &mut Context<Self>) {
        let Some(definition) = self.mask.clone() else {
            return;
        };
        let MaskDefinition {
            mask,
            tokens,
            uppercase,
            sanitize,
            ..
        } = &definition;
        let previous = brazil::clean(mask, &self.text, *uppercase, tokens);
        let pasted = typed.chars().count() > self.text.chars().count() + 1;
        let cleaned = match sanitize {
            Some(sanitize) => sanitize(&typed, pasted),
            None => typed.to_string(),
        };
        let mut next: Vec<char> = brazil::clean(mask, &cleaned, *uppercase, tokens)
            .chars()
            .collect();
        let mut position = next.len();

        if cleaned == *typed {
            let cursor = self.cursor(cx).min(typed.len());
            let before = typed.get(..cursor).unwrap_or(&typed);

            position = brazil::clean(mask, before, *uppercase, tokens)
                .chars()
                .count();

            let deleted = typed.chars().count() < self.text.chars().count();

            if deleted && next.iter().collect::<String>() == previous {
                match self.pending_delete {
                    Some(Delete::Backward) if position > 0 => {
                        next.remove(position - 1);
                        position -= 1;
                    }
                    Some(Delete::Forward) if position < next.len() => {
                        next.remove(position);
                    }
                    _ => {}
                }
            }
        }

        self.pending_delete = None;

        let raw: String = next.iter().collect();
        let formatted = brazil::format(mask, &raw, *uppercase, tokens);
        let caret = masks::caret(mask, &raw, position, tokens);
        let offset = formatted
            .char_indices()
            .nth(caret)
            .map_or(formatted.len(), |(index, _)| index);

        if formatted != *typed {
            self.write(formatted.into(), window, cx);
        } else {
            self.text = typed;
        }

        self.select(offset, cx);
    }

    /// Remembers which key is about to delete, since a mask needs it to skip separators.
    pub(crate) fn mark_delete(&mut self, backward: bool) {
        self.pending_delete = Some(if backward {
            Delete::Backward
        } else {
            Delete::Forward
        });
    }

    /// Applies the mask to the current text. A mask written after the text was set formats it.
    pub(crate) fn sync_mask(
        &mut self,
        definition: &MaskDefinition,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        self.mask = Some(definition.clone());

        let formatted = brazil::format(
            &definition.mask,
            &self.text,
            definition.uppercase,
            &definition.tokens,
        );

        if formatted != *self.text {
            self.write(formatted.into(), window, cx);
        }
    }

    fn number_text(&self) -> SharedString {
        match (self.number, self.number_rules) {
            (Some(number), Some(rules)) => rules.format(number).into(),
            (Some(number), None) => NumberRules::default().format(number).into(),
            (None, _) => SharedString::default(),
        }
    }

    /// Sets the rules of a number field. While nobody is typing, the text follows the number.
    pub(crate) fn sync_number(
        &mut self,
        rules: NumberRules,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        self.number_rules = Some(rules);

        if !self.focus.is_focused(window) {
            let text = self.number_text();

            if text != self.text {
                self.write(text, window, cx);
            }
        }
    }

    fn set_number_from_ui(
        &mut self,
        number: Option<f64>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let changed = number != self.number;

        self.number = number;
        let text = self.number_text();
        self.write(text, window, cx);

        if changed {
            cx.emit(InputEvent::Change);
        }

        cx.notify();
    }

    /// Moves the number by `count` steps, as the arrow keys and the buttons do.
    /// Returns false when it did not move, such as at a bound.
    pub(crate) fn step_number(
        &mut self,
        count: f64,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> bool {
        let Some(rules) = self.number_rules else {
            return false;
        };
        let next = rules.clamp(rules.snap(self.number.unwrap_or(0.0) + count * rules.step));
        let moved = self.number != Some(next);

        self.set_number_from_ui(Some(next), window, cx);

        moved
    }

    /// Jumps to a bound, as Home and End do.
    pub(crate) fn jump_number(&mut self, number: f64, window: &mut Window, cx: &mut Context<Self>) {
        self.set_number_from_ui(Some(number), window, cx);
    }

    fn commit_number(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let Some(rules) = self.number_rules else {
            return;
        };

        match rules.parse(&self.text) {
            Parsed::Empty => self.set_number_from_ui(None, window, cx),
            Parsed::Invalid => {
                let text = self.number_text();
                self.write(text, window, cx);
            }
            Parsed::Value(number) => {
                let target = if rules.precision.is_some() {
                    rules.snap(number)
                } else {
                    number
                };

                self.set_number_from_ui(Some(rules.clamp(target)), window, cx);
            }
        }
    }

    /// Writes a text into the cells of a code field, starting at the active one.
    /// Returns false when nothing in it fits the code.
    pub(crate) fn otp_insert(
        &mut self,
        typed: &str,
        rules: OtpRules,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> bool {
        let text = rules.clean(typed);

        if text.is_empty() {
            return false;
        }

        let mut chars: Vec<char> = self.text.chars().collect();
        let position = self.otp_active.min(chars.len());
        let inserted: Vec<char> = text.chars().collect();
        let end = (position + inserted.len()).min(chars.len());

        chars.splice(position..end, inserted.iter().copied());
        chars.truncate(rules.length);
        self.otp_active = (position + inserted.len()).min(rules.length - 1);
        self.otp_update(chars.into_iter().collect(), rules, window, cx);

        true
    }

    /// Removes the character of the active cell, or the one before when it is empty.
    pub(crate) fn otp_backspace(
        &mut self,
        rules: OtpRules,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let mut chars: Vec<char> = self.text.chars().collect();

        if self.otp_active < chars.len() {
            chars.remove(self.otp_active);
        } else if self.otp_active > 0 {
            self.otp_active -= 1;
            chars.truncate(self.otp_active);
        } else {
            return;
        }

        self.otp_update(chars.into_iter().collect(), rules, window, cx);
    }

    fn otp_update(
        &mut self,
        text: String,
        rules: OtpRules,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let complete = text.chars().count() == rules.length;

        self.write(text.into(), window, cx);
        cx.emit(InputEvent::Change);

        if complete {
            cx.emit(InputEvent::Complete);
        }

        cx.notify();
    }

    /// Moves the active cell, never past the first empty one.
    pub(crate) fn otp_move(&mut self, delta: isize, rules: OtpRules, cx: &mut Context<Self>) {
        let last = self.text.chars().count().min(rules.length - 1);

        self.otp_active = self.otp_active.saturating_add_signed(delta).min(last);
        cx.notify();
    }

    pub(crate) fn focus_handle_for_otp(&self) -> FocusHandle {
        self.focus.clone()
    }

    pub(crate) fn otp_active(&self) -> usize {
        self.otp_active
    }

    pub(crate) fn otp_activate(&mut self, index: usize, rules: OtpRules, cx: &mut Context<Self>) {
        let last = self.text.chars().count().min(rules.length - 1);

        self.otp_active = index.min(last);
        cx.notify();
    }

    /// Clears the text and tells the app, as a clear button does.
    pub(crate) fn clear(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        self.write(SharedString::default(), window, cx);
        cx.emit(InputEvent::Change);
        cx.notify();
        self.focus(window, cx);
    }

    fn configure(&mut self, settings: &Settings, window: &mut Window, cx: &mut Context<Self>) {
        let accessibility = InputAccessibility::new(Some(settings.role))
            .with_label(settings.label.clone())
            .with_placeholder(Some(settings.placeholder.clone()))
            .with_value_exposed(!settings.masked);

        if self.placeholder != settings.placeholder {
            self.placeholder = settings.placeholder.clone();
            let placeholder = settings.placeholder.clone();

            on_editor!(&self.editor, state => state.update(cx, |state, cx| {
                state.set_placeholder(placeholder, window, cx);
            }));
        }

        if self.centered != settings.centered {
            self.centered = settings.centered;

            if let Editor::Line(line) = &self.editor {
                let align = if settings.centered {
                    TextAlign::Center
                } else {
                    TextAlign::Left
                };

                line.update(cx, |state, cx| state.set_text_align(align, cx));
            }
        }

        if self.masked != settings.masked {
            self.masked = settings.masked;

            if let Editor::Line(line) = &self.editor {
                line.update(cx, |state, cx| {
                    state.set_masked(settings.masked, window, cx)
                });
            }
        }

        on_editor!(&self.editor, state => state.update(cx, |state, cx| {
            state.set_readonly(settings.locked, cx);
            state.set_accessibility(accessibility);
        }));

        if let (Editor::Area(area), Some(paddings)) = (&self.editor, settings.paddings) {
            area.update(cx, |state, _| state.set_editor_paddings(paddings));
        }

        if let (Editor::Area(area), Some(max_rows)) = (&self.editor, settings.grow)
            && self.grow != settings.grow
        {
            self.grow = settings.grow;
            area.update(cx, |state, cx| {
                state.set_auto_grow(1, max_rows, cx);
                state.set_submit_on_enter(true, cx);
            });
        }
    }

    fn view(&self) -> AnyView {
        match &self.editor {
            Editor::Line(line) => line.clone().into(),
            Editor::Area(area) => area.clone().into(),
        }
    }

    fn is_single_line(&self) -> bool {
        matches!(self.editor, Editor::Line(_))
    }

    /// Whether an input method is composing text, such as a Japanese syllable not yet chosen.
    pub(crate) fn is_composing(&self, cx: &App) -> bool {
        on_editor!(&self.editor, state => state.read(cx).is_composing())
    }

    /// Starts an input method composition in a text area, as typing the first key of a
    /// Japanese syllable does.
    #[cfg(test)]
    pub(crate) fn start_composing(&self, text: &str, window: &mut Window, cx: &mut Context<Self>) {
        use gpui::EntityInputHandler;

        if let Editor::Area(area) = &self.editor {
            area.update(cx, |area, cx| {
                area.replace_and_mark_text_in_range(None, text, None, window, cx);
            });
        }
    }
}

struct Settings {
    centered: bool,
    grow: Option<usize>,
    label: Option<SharedString>,
    locked: bool,
    masked: bool,
    paddings: Option<Edges<Pixels>>,
    placeholder: SharedString,
    role: Role,
}

/// What the form controls share: the texts around the box, its state and its size.
#[derive(Clone, Default)]
pub(crate) struct Options {
    pub aria_label: Option<SharedString>,
    pub disabled: bool,
    pub error: Option<SharedString>,
    pub hint: Option<SharedString>,
    pub label: Option<SharedString>,
    pub locked: bool,
    pub placeholder: Option<SharedString>,
    pub prefix: Option<SharedString>,
    pub required: bool,
    /// Shows the required message once the field is empty and has lost focus. Nothing turns it
    /// on yet: React only shows it through a form.
    pub required_message: bool,
    pub size: Size,
    pub suffix: Option<SharedString>,
}

/// The builder methods every text control has, on a struct with an `options` field.
macro_rules! input_options {
    () => {
        /// Names the field for screen readers when it has no visible `label`.
        pub fn aria_label(mut self, label: impl Into<gpui::SharedString>) -> Self {
            self.options.aria_label = Some(label.into());
            self
        }

        /// Replaces the hint and turns the border into the danger colour.
        pub fn error(mut self, error: impl Into<gpui::SharedString>) -> Self {
            self.options.error = Some(error.into());
            self
        }

        /// Not focusable, not editable, faded text.
        pub fn disabled(mut self, disabled: bool) -> Self {
            self.options.disabled = disabled;
            self
        }

        pub fn hint(mut self, hint: impl Into<gpui::SharedString>) -> Self {
            self.options.hint = Some(hint.into());
            self
        }

        pub fn label(mut self, label: impl Into<gpui::SharedString>) -> Self {
            self.options.label = Some(label.into());
            self
        }

        /// The value cannot change, but the field keeps focus and can be selected and copied.
        /// Use it instead of a read-only field, which looks editable.
        pub fn locked(mut self, locked: bool) -> Self {
            self.options.locked = locked;
            self
        }

        pub fn placeholder(mut self, placeholder: impl Into<gpui::SharedString>) -> Self {
            self.options.placeholder = Some(placeholder.into());
            self
        }

        /// Marks the field as required. A form will check it.
        pub fn required(mut self, required: bool) -> Self {
            self.options.required = required;
            self
        }

        /// Same scale as `Button`. `Md` follows the density.
        pub fn size(mut self, size: $crate::Size) -> Self {
            self.options.size = size;
            self
        }
    };
}

/// The same, plus a text joined to each side of the box, for units and currencies.
macro_rules! input_affixes {
    () => {
        pub fn prefix(mut self, prefix: impl Into<gpui::SharedString>) -> Self {
            self.options.prefix = Some(prefix.into());
            self
        }

        pub fn suffix(mut self, suffix: impl Into<gpui::SharedString>) -> Self {
            self.options.suffix = Some(suffix.into());
            self
        }
    };
}

pub(crate) use input_affixes;
pub(crate) use input_options;

/// Height, side padding and text size of a box.
#[derive(Clone, Copy)]
pub(crate) struct Metrics {
    pub height: Pixels,
    pub padding: Pixels,
    pub text_size: Pixels,
}

impl Metrics {
    pub fn new(size: Size, cx: &App) -> Self {
        let density = cx.theme().density;

        match size {
            Size::Sm => Self {
                height: tokens::CONTROL_SM,
                padding: px(10.0),
                text_size: px(13.0),
            },
            Size::Md => Self {
                height: density.control_height(),
                padding: density.control_padding(),
                text_size: density.text_size(),
            },
            Size::Lg => Self {
                height: tokens::CONTROL_LG,
                padding: px(16.0),
                text_size: density.text_size(),
            },
        }
    }
}

struct Watcher {
    _subscription: Subscription,
}

/// Redraws the view that renders a control whenever its state changes.
pub(crate) fn watch(id: &ElementId, state: &Entity<InputState>, window: &mut Window, cx: &mut App) {
    window.use_keyed_state((id.clone(), "watch"), cx, |_, cx| Watcher {
        _subscription: cx.observe(state, |_, _, cx| cx.notify()),
    });
}

/// The box around the editor, and what joins it: addons on both sides and buttons at the end.
pub(crate) struct Chrome {
    pub body: AnyElement,
    pub error: Option<SharedString>,
    pub focus: FocusHandle,
    /// Lets the box wrap and grow past its height, with a little padding around what it holds.
    pub wraps: bool,
    /// Shows the text in the mono family, for codes.
    pub mono: bool,
    /// A box that is as tall as its text, at least the height of the control. It shows no label:
    /// the label is only its accessible name.
    pub grows: bool,
    /// Set for a box with several lines, which pads its text itself.
    pub height: Option<Pixels>,
    pub id: ElementId,
    pub leading: Vec<AnyElement>,
    pub metrics: Metrics,
    pub options: Options,
    /// Drawn over the box, such as a resize handle.
    pub overlay: Option<AnyElement>,
    /// Wraps the box, for a popup that opens under it.
    pub surround: Option<Box<dyn FnOnce(AnyElement) -> AnyElement>>,
    pub trailing: Vec<AnyElement>,
}

impl Chrome {
    pub fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let Self {
            body,
            error,
            focus,
            wraps,
            grows,
            height,
            id,
            leading,
            mono,
            metrics,
            options,
            overlay,
            surround,
            trailing,
        } = self;
        let Options {
            disabled,
            hint,
            label,
            locked,
            ..
        } = options;
        let focused = !disabled && focus.is_focused(window);
        let multi_line = height.is_some();
        let invalid = error.is_some();
        let joined = !leading.is_empty() || !trailing.is_empty();
        let border = if locked && !joined && !focused {
            colors.line
        } else {
            colors.line_strong
        };
        let ring = if invalid { colors.danger } else { colors.focus };
        let filled = disabled || locked;
        let fade = Fade::keyed(
            (id.clone(), "fade"),
            usize::from(focused || filled),
            window,
            cx,
        );
        let ring_glow = memo::<Glow>((id.clone(), "ring"), window, cx);
        let ring_fill = ring_glow
            .borrow_mut()
            .colour(focused, ring.opacity(0.0), ring, window, cx);

        let cell = div()
            .relative()
            .flex()
            .flex_1()
            .min_w_0()
            .items_center()
            .when(wraps, |cell| cell.p(px(4.0)))
            .when(!wraps, |cell| cell.h_full())
            .when(!multi_line && !wraps, |cell| cell.px(metrics.padding))
            .when(filled, |cell| cell.bg(colors.surface))
            .when(disabled, |cell| {
                cell.cursor(CursorStyle::OperationNotAllowed)
            })
            .when(!disabled, |cell| {
                let focus = focus.clone();

                cell.on_mouse_down(MouseButton::Left, move |_, window, cx| {
                    focus.focus(window, cx);
                })
            })
            .child(body)
            // The editor of a joined box has a lighter border when locked, as the React input does:
            // its top and bottom edges are drawn over the border of the row.
            .when(locked && joined && !focused, |cell| {
                cell.child(
                    div()
                        .absolute()
                        .top(px(-1.0))
                        .left_0()
                        .right_0()
                        .h(px(1.0))
                        .bg(colors.line),
                )
                .child(
                    div()
                        .absolute()
                        .bottom(px(-1.0))
                        .left_0()
                        .right_0()
                        .h(px(1.0))
                        .bg(colors.line),
                )
            })
            .when(ring_fill.a > 0.0, |cell| {
                cell.child(raised_ring(
                    div()
                        .absolute()
                        .inset(px(-1.0))
                        .border_2()
                        .border_color(ring_fill),
                ))
            });
        let row = fade
            .track(div().id(id))
            .relative()
            .flex()
            .w_full()
            .map(|row| match (height, grows || wraps) {
                (Some(height), _) => row.h(height),
                (None, true) => row.min_h(metrics.height),
                (None, false) => row.h(metrics.height),
            })
            .border_1()
            .border_color(fade.color(if focused || filled {
                [border; 3]
            } else {
                [border, colors.ink_muted, colors.ink_muted]
            }))
            .bg(colors.bg)
            .text_color(if disabled {
                colors.ink_subtle
            } else {
                colors.ink
            })
            .font_family(if mono {
                tokens::FONT_MONO
            } else {
                tokens::FONT_SANS
            })
            .text_size(metrics.text_size)
            .line_height(if grows || multi_line {
                px(20.0).into()
            } else {
                relative(1.2)
            })
            .children(leading)
            .child(cell)
            .children(trailing)
            .children(overlay)
            .when(invalid && !focused, |row| {
                row.child(raised(
                    div()
                        .absolute()
                        .inset(px(-1.0))
                        .border_1()
                        .border_color(colors.danger),
                ))
            })
            .a11y_disabled(disabled);
        let row = match surround {
            Some(surround) => surround(row.into_any_element()),
            None => row.into_any_element(),
        };

        Field::new()
            .when(!disabled, |field| field.target(&focus))
            .when_some(label.filter(|_| !grows), |field, label| field.label(label))
            .when_some(error.or(hint), |field, text| {
                if invalid {
                    field.error(text)
                } else {
                    field.hint(text)
                }
            })
            .child(row)
    }
}

/// A box joined to the editor that holds text or an icon, such as a currency or a magnifier.
pub(crate) fn addon(
    content: impl IntoElement,
    trailing: bool,
    metrics: Metrics,
    colors: &Colors,
) -> AnyElement {
    div()
        .flex()
        .flex_none()
        .items_center()
        .px(metrics.padding)
        .h_full()
        .bg(colors.surface)
        .text_color(colors.ink_muted)
        .whitespace_nowrap()
        .map(|addon| {
            if trailing {
                addon.border_l_1()
            } else {
                addon.border_r_1()
            }
        })
        .border_color(colors.line_strong)
        .child(content)
        .into_any_element()
}

/// A square button joined to the end of the box.
pub(crate) struct AffixButton {
    /// Buttons that only repeat a key, such as the steppers of a number, stay out of the tab order.
    pub focusable: bool,
    pub icon: IconName,
    pub id: ElementId,
    pub label: SharedString,
    pub on_click: Option<Box<dyn Fn(&mut Window, &mut App)>>,
    /// Runs on mouse down, for a button that repeats while it is held.
    pub on_press: Option<Box<dyn Fn(&mut Window, &mut App)>>,
    /// Runs when the mouse is released, over the button or not.
    pub on_release: Option<Rc<dyn Fn(&mut Window, &mut App)>>,
    pub pressed: Option<bool>,
}

impl AffixButton {
    pub fn render(
        self,
        trailing: bool,
        disabled: bool,
        metrics: Metrics,
        window: &mut Window,
        cx: &mut App,
    ) -> AnyElement {
        let focus = window
            .use_keyed_state(self.id.clone(), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let colors = cx.theme().colors.clone();
        let shows_focus = self.focusable
            && !disabled
            && focus.is_focused(window)
            && crate::shared::keyboard_focus(window, cx);
        let release = self.on_release;

        div()
            .id(self.id)
            .role(Role::Button)
            .aria_label(self.label)
            .when_some(self.pressed, |button, pressed| {
                button.aria_toggled(if pressed {
                    Toggled::True
                } else {
                    Toggled::False
                })
            })
            .relative()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .h_full()
            .w(metrics.height - px(1.0))
            .bg(colors.bg)
            .text_color(if disabled {
                colors.ink_subtle
            } else {
                colors.ink
            })
            .map(|button| {
                if trailing {
                    button.border_l_1()
                } else {
                    button.border_r_1()
                }
            })
            .border_color(colors.line_strong)
            .when(!disabled, |button| {
                button
                    .when(self.focusable, |button| {
                        button.track_focus(&focus.tab_stop(true))
                    })
                    .cursor_pointer()
                    .hover(|style| style.bg(colors.surface_hover))
                    .active(|style| style.bg(colors.surface_pressed))
                    .when_some(self.on_click, |button, on_click| {
                        button.on_click(move |_, window, cx| on_click(window, cx))
                    })
                    .when_some(self.on_press, |button, on_press| {
                        button.on_mouse_down(MouseButton::Left, move |_, window, cx| {
                            on_press(window, cx);
                        })
                    })
                    .when_some(release, |button, release| {
                        let outside = release.clone();

                        button
                            .on_mouse_up(MouseButton::Left, move |_, window, cx| {
                                release(window, cx);
                            })
                            .on_mouse_up_out(MouseButton::Left, move |_, window, cx| {
                                outside(window, cx);
                            })
                    })
            })
            .when(disabled, |button| {
                button.cursor(CursorStyle::OperationNotAllowed)
            })
            .child(Icon::new(self.icon))
            .when(shows_focus, |button| button.child(focus_ring(px(1.0), cx)))
            .a11y_disabled(disabled)
            .into_any_element()
    }
}

/// What a variation adds to the plain text field.
#[derive(Default)]
pub(crate) struct Variation {
    pub centered: bool,
    pub error: Option<SharedString>,
    /// A box that grows with what it holds, such as tags that wrap, instead of one line.
    pub wraps: bool,
    /// Shows the text in the mono family, for codes.
    pub mono: bool,
    /// Inside the box, before the text, such as a magnifier or tags.
    pub inner: Vec<AnyElement>,
    /// Makes a text area as tall as its text, up to this many lines. Enter does not break the
    /// line: the owner decides what it does.
    pub grow: Option<usize>,
    pub leading: Vec<AnyElement>,
    pub masked: bool,
    /// Wraps the box, for a popup that opens under it.
    pub surround: Option<Box<dyn FnOnce(AnyElement) -> AnyElement>>,
    /// Figures all as wide as each other, for columns of numbers.
    pub tabular: bool,
    pub trailing: Vec<AnyElement>,
    /// Adds the listeners of a variation to the element around the field.
    pub wrap: Option<Box<dyn FnOnce(Div) -> Div>>,
}

/// The message of a required field that was left empty, for a form to turn on.
pub(crate) fn required_error(
    options: &Options,
    state: &InputState,
    cx: &App,
) -> Option<SharedString> {
    (options.required
        && options.required_message
        && state.touched
        && state.value().is_empty()
        && !options.locked)
        .then(|| cx.text(crate::Text::FormRequired))
}

/// A field shows one message. The one the app set, which a form fills in, comes first; the
/// message a control finds in its own value, such as a bad address, shows only without it, as in
/// React where a control checks its format only while it has no `error`. The required message
/// comes last.
fn one_message(
    set: Option<SharedString>,
    own: Option<SharedString>,
    required: Option<SharedString>,
) -> Option<SharedString> {
    set.or(own).or(required)
}

/// Height of a text area with four lines, and the least it can be dragged down to.
const TEXT_AREA_HEIGHT: Pixels = px(98.0);
const TEXT_AREA_MIN_HEIGHT: Pixels = px(88.0);

/// The height a person gave a text area, and where the drag that gave it started.
#[derive(Default)]
struct Resize {
    anchor: Option<(Pixels, Pixels)>,
    height: Option<Pixels>,
}

/// Returns the height after the pointer moved from `start` to `now`, never under the minimum.
fn dragged_height(from: Pixels, start: Pixels, now: Pixels) -> Pixels {
    (from + now - start).max(TEXT_AREA_MIN_HEIGHT)
}

/// The drag of a text area grip, with the id of the text area that owns it.
struct ResizeDrag(ElementId);

struct NoGhost;

impl Render for NoGhost {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        Empty
    }
}

/// Returns the grip in the bottom right corner of a text area. Dragging it changes the height.
fn resize_handle(
    id: &ElementId,
    resize: Entity<Resize>,
    height: Pixels,
    colors: &Colors,
) -> AnyElement {
    let color = colors.ink_subtle;
    let (moving, releasing, releasing_out) = (resize.clone(), resize.clone(), resize.clone());
    let owner = id.clone();

    div()
        .id((id.clone(), "grip"))
        .absolute()
        .right_0()
        .bottom_0()
        .size(px(14.0))
        .cursor(CursorStyle::ResizeUpDown)
        .on_mouse_down(MouseButton::Left, move |event, _, cx| {
            resize.update(cx, |resize, _| {
                resize.anchor = Some((event.position.y, height));
            });
        })
        .on_mouse_up(MouseButton::Left, move |_, _, cx| {
            releasing.update(cx, |resize, _| resize.anchor = None);
        })
        .on_mouse_up_out(MouseButton::Left, move |_, _, cx| {
            releasing_out.update(cx, |resize, _| resize.anchor = None);
        })
        .on_drag(ResizeDrag(id.clone()), |_, _, _, cx| cx.new(|_| NoGhost))
        .on_drag_move::<ResizeDrag>(move |event, window, cx| {
            if event.drag(cx).0 != owner {
                return;
            }

            moving.update(cx, |resize, _| {
                if let Some((start, from)) = resize.anchor {
                    resize.height = Some(dragged_height(from, start, event.event.position.y));
                }
            });
            window.refresh();
        })
        .child(
            canvas(
                |_, _, _| (),
                move |bounds, _, window, _| {
                    for (from, to) in [((12.0, 4.0), (4.0, 12.0)), ((12.0, 8.0), (8.0, 12.0))] {
                        let mut line = PathBuilder::stroke(px(1.0));

                        line.move_to(bounds.origin + point(px(from.0), px(from.1)));
                        line.line_to(bounds.origin + point(px(to.0), px(to.1)));

                        if let Ok(path) = line.build() {
                            window.paint_path(path, color);
                        }
                    }
                },
            )
            .size_full(),
        )
        .into_any_element()
}

/// Renders a text field: the box, the editor inside it and the texts around.
pub(crate) fn text_field(
    id: ElementId,
    state: &Entity<InputState>,
    options: Options,
    variation: Variation,
    window: &mut Window,
    cx: &mut App,
) -> Div {
    watch(&id, state, window, cx);

    let metrics = Metrics::new(options.size, cx);
    let colors = cx.theme().colors.clone();
    let placeholder = options.placeholder.clone().unwrap_or_default();
    let single = state.read(cx).is_single_line();
    let grows = variation.grow.is_some();
    let paddings = (!single && !grows).then(|| Edges {
        top: px(8.0),
        right: metrics.padding,
        bottom: px(8.0),
        left: metrics.padding,
    });
    let settings = Settings {
        centered: variation.centered,
        grow: variation.grow,
        label: options.label.clone().or(options.aria_label.clone()),
        locked: options.locked,
        masked: variation.masked,
        paddings,
        placeholder: placeholder.clone(),
        role: if variation.masked {
            Role::PasswordInput
        } else {
            Role::TextInput
        },
    };

    state.update(cx, |state, cx| state.configure(&settings, window, cx));

    let focus = state.read(cx).focus.clone();
    let text_padding = (metrics.height - px(22.0)) / 2.0;
    let error = one_message(
        options.error.clone(),
        variation.error,
        required_error(&options, state.read(cx), cx),
    );
    let has_inner = !variation.inner.is_empty();
    let body = if options.disabled {
        let text = state.read(cx).text.clone();
        let (shown, color) = if text.is_empty() {
            (placeholder, colors.ink_subtle)
        } else if variation.masked {
            ("•".repeat(text.chars().count()).into(), colors.ink_subtle)
        } else {
            (text, colors.ink_subtle)
        };

        div()
            .flex()
            .flex_1()
            .items_center()
            .gap(tokens::SPACE_2)
            .min_w_0()
            .overflow_hidden()
            .when(!grows, |body| body.whitespace_nowrap())
            .when(grows, |body| body.py(text_padding))
            .text_color(color)
            .when(variation.wraps, |body| body.flex_wrap().gap(px(4.0)))
            .children(variation.inner)
            .when(!(variation.wraps && has_inner), |body| body.child(shown))
            .into_any_element()
    } else {
        div()
            .flex_1()
            .min_w_0()
            .when(!grows, |body| body.h_full())
            .when(grows, |body| body.py(text_padding))
            .flex()
            .items_center()
            .font_weight(FontWeight::NORMAL)
            .when(variation.tabular, |body| body.font_features(tabular()))
            .gap(tokens::SPACE_2)
            .when(variation.wraps, |body| body.flex_wrap().gap(px(4.0)))
            .children(variation.inner)
            .child(if variation.wraps {
                div()
                    .flex()
                    .flex_1()
                    .items_center()
                    .min_w(px(64.0))
                    .h(metrics.height - px(10.0))
                    .px(metrics.padding - px(6.0))
                    .child(state.read(cx).view())
                    .into_any_element()
            } else {
                state.read(cx).view().into_any_element()
            })
            .into_any_element()
    };
    let mut leading = variation.leading;
    let mut trailing = Vec::new();

    if let Some(prefix) = options.prefix.clone() {
        leading.push(addon(prefix, false, metrics, &colors));
    }

    if let Some(suffix) = options.suffix.clone() {
        trailing.push(addon(suffix, true, metrics, &colors));
    }

    trailing.extend(variation.trailing);

    let resize = (!single && !grows)
        .then(|| window.use_keyed_state((id.clone(), "resize"), cx, |_, _| Resize::default()));
    let tall = resize
        .as_ref()
        .map(|resize| resize.read(cx).height.unwrap_or(TEXT_AREA_HEIGHT));
    let overlay =
        resize.map(|resize| resize_handle(&id, resize, tall.unwrap_or_default(), &colors));
    let field = Chrome {
        body,
        error,
        focus,
        wraps: variation.wraps,
        mono: variation.mono,
        grows,
        height: tall,
        id,
        leading,
        metrics,
        options,
        overlay,
        surround: variation.surround,
        trailing,
    }
    .render(window, cx);
    let wrapper = div().w_full().min_w_0().child(field);

    match variation.wrap {
        Some(wrap) => wrap(wrapper),
        None => wrapper,
    }
}

/// A plain text field.
#[derive(IntoElement)]
pub struct Input {
    id: ElementId,
    state: Entity<InputState>,
    pub(crate) options: Options,
}

impl Input {
    pub fn new(id: impl Into<ElementId>, state: &Entity<InputState>) -> Self {
        Self {
            id: id.into(),
            state: state.clone(),
            options: Options::default(),
        }
    }

    input_options!();
    input_affixes!();
}

impl RenderOnce for Input {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        text_field(
            self.id,
            &self.state,
            self.options,
            Variation::default(),
            window,
            cx,
        )
    }
}

/// A state that was focused and then left, in a window that is active, for tests of messages.
#[cfg(test)]
pub(crate) fn blurred<'a>(
    value: &str,
    touched: bool,
    cx: &'a mut gpui::TestAppContext,
) -> (Entity<InputState>, &'a mut gpui::VisualTestContext) {
    struct Pair(Entity<InputState>, Entity<InputState>);

    impl Render for Pair {
        fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
            div()
                .child(Input::new("first", &self.0))
                .child(Input::new("second", &self.1))
        }
    }

    cx.update(|cx| {
        crate::init(
            crate::Theme::new(crate::Appearance::Light, crate::Density::Default),
            cx,
        )
        .expect("fonts load");
    });

    let (pair, cx) = cx.add_window_view(|window, cx| {
        Pair(
            cx.new(|cx| InputState::new(window, cx)),
            cx.new(|cx| InputState::new(window, cx)),
        )
    });
    let (state, other) = pair.read_with(cx, |pair, _| (pair.0.clone(), pair.1.clone()));

    cx.update(|window, _| window.activate_window());
    cx.run_until_parked();
    cx.update(|window, cx| {
        state.update(cx, |state, cx| {
            state.set_value(value.to_string(), window, cx);
            state.focus(window, cx);
        });
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));

    if touched {
        cx.update(|window, cx| other.update(cx, |other, cx| other.focus(window, cx)));
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }

    (state, cx)
}

#[cfg(test)]
mod tests {
    use super::{TEXT_AREA_HEIGHT, TEXT_AREA_MIN_HEIGHT, dragged_height, one_message};
    use gpui::px;

    #[test]
    fn a_field_shows_one_message_and_the_one_the_app_set_wins() {
        let message = |text: &'static str| Some(text.into());

        assert_eq!(
            one_message(message("form"), message("control"), message("required")),
            message("form")
        );
        assert_eq!(
            one_message(None, message("control"), message("required")),
            message("control")
        );
        assert_eq!(
            one_message(None, None, message("required")),
            message("required")
        );
        assert_eq!(one_message(None, None, None), None);
    }

    #[test]
    fn dragging_down_grows_the_text_area() {
        assert_eq!(
            dragged_height(TEXT_AREA_HEIGHT, px(200.0), px(250.0)),
            px(148.0)
        );
    }

    #[test]
    fn dragging_up_stops_at_the_minimum() {
        assert_eq!(
            dragged_height(TEXT_AREA_HEIGHT, px(200.0), px(190.0)),
            px(88.0)
        );
        assert_eq!(
            dragged_height(TEXT_AREA_HEIGHT, px(200.0), px(0.0)),
            TEXT_AREA_MIN_HEIGHT
        );
    }
}
