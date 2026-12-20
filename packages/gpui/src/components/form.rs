use super::Tone;
use super::alert::{Alert, AlertTitle};
use super::button::{Button, ButtonVariant};
use super::input::{Input, InputEvent, InputState};
use super::input_email::InputEmail;
use super::input_mask::InputMask;
use super::input_number::InputNumber;
use super::input_otp::InputOtp;
use super::input_password::InputPassword;
use super::input_search::InputSearch;
use super::input_tel::InputTel;
use super::input_text_area::InputTextArea;
use super::input_url::InputUrl;
use super::typography::Link;
use crate::StyledExt;
use crate::core::forms::{Failure, Rules};
use crate::core::masks::{MaskDefinition, MaskMessage};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, Context, ElementId, Entity, FocusHandle, Focusable, IntoElement,
    ParentElement, RenderOnce, SharedString, Subscription, Task, Window, div, prelude::*,
};
use std::fmt::Debug;
use std::rc::Rc;
use std::time::Duration;

pub use crate::core::forms::{Bound, FieldValue, Rule};

/// What names a field of a form: a small `Copy` enum with one variant per field, so a field cannot
/// be misspelled. Lists and groups of fields can use a variant that carries an index.
pub trait FieldKey: Copy + Eq + Debug + 'static {}

impl<K: Copy + Eq + Debug + 'static> FieldKey for K {}

/// The values of the fields of a form, in the order the fields were added.
#[derive(Clone, Debug)]
pub struct FormValues<K> {
    entries: Vec<(K, FieldValue)>,
}

impl<K: FieldKey> FormValues<K> {
    pub fn get(&self, key: K) -> Option<&FieldValue> {
        self.entries
            .iter()
            .find(|(candidate, _)| *candidate == key)
            .map(|(_, value)| value)
    }

    /// Returns the text of a text field, or the text of any other value. Empty for a field that is
    /// not in the form.
    pub fn text(&self, key: K) -> SharedString {
        self.get(key).map(FieldValue::to_text).unwrap_or_default()
    }

    /// Returns the number of a number field. `None` while it is empty.
    pub fn number(&self, key: K) -> Option<f64> {
        match self.get(key) {
            Some(FieldValue::Number(number)) => *number,
            _ => None,
        }
    }

    pub fn bool(&self, key: K) -> bool {
        matches!(self.get(key), Some(FieldValue::Bool(true)))
    }

    pub fn items(&self, key: K) -> &[SharedString] {
        match self.get(key) {
            Some(FieldValue::Items(items)) => items,
            _ => &[],
        }
    }

    pub fn iter(&self) -> impl Iterator<Item = &(K, FieldValue)> {
        self.entries.iter()
    }
}

/// What `on_submit` reports when the server refused the form. An error with nothing in it shows
/// the generic message.
#[derive(Clone, Debug)]
pub struct SubmitError<K> {
    fields: Vec<(K, SharedString)>,
    form: Option<SharedString>,
}

impl<K> Default for SubmitError<K> {
    fn default() -> Self {
        Self {
            fields: Vec::new(),
            form: None,
        }
    }
}

impl<K> SubmitError<K> {
    pub fn new() -> Self {
        Self::default()
    }

    /// Sets a message under one field. It clears when the field changes.
    pub fn field(mut self, key: K, message: impl Into<SharedString>) -> Self {
        self.fields.push((key, message.into()));
        self
    }

    /// Sets a message for the whole form.
    pub fn form(mut self, message: impl Into<SharedString>) -> Self {
        self.form = Some(message.into());
        self
    }
}

type Validator<K> = Rc<dyn Fn(&FieldValue, &FormValues<K>) -> Option<SharedString>>;
type AsyncValidator<K> =
    Rc<dyn Fn(FieldValue, FormValues<K>, &mut App) -> Task<Option<SharedString>>>;
type CrossRule<K> = Rc<dyn Fn(&FormValues<K>) -> Vec<(K, SharedString)>>;
type Submit<K> =
    Rc<dyn Fn(FormValues<K>, &mut Window, &mut App) -> Task<Result<(), SubmitError<K>>>>;

enum Source {
    Text(Entity<InputState>),
    Number(Entity<InputState>),
    Value(FieldValue),
}

/// One field of a [`FormState`]: where its value lives and the rules it must pass.
pub struct FormField<K> {
    key: K,
    source: Source,
    focus: Option<FocusHandle>,
    initial: Option<FieldValue>,
    label: Option<SharedString>,
    rules: Rules,
    validate: Option<Validator<K>>,
    validate_async: Option<AsyncValidator<K>>,
}

impl<K: FieldKey> FormField<K> {
    fn from_source(key: K, source: Source) -> Self {
        Self {
            key,
            source,
            focus: None,
            initial: None,
            label: None,
            rules: Rules::default(),
            validate: None,
            validate_async: None,
        }
    }

    /// Returns a text control. Its value is [`InputState::value`], so a mask gives the characters
    /// without separators.
    pub fn text(key: K, state: &Entity<InputState>) -> Self {
        Self::from_source(key, Source::Text(state.clone()))
    }

    /// Returns an [`InputNumber`]. Its value is [`InputState::number`].
    pub fn number(key: K, state: &Entity<InputState>) -> Self {
        Self::from_source(key, Source::Number(state.clone()))
    }

    /// Returns a control whose value the app owns, such as a checkbox, a select or a date. The form
    /// keeps the value the app reports with [`FormState::set_value`], and shows its error as soon
    /// as it changes, since there is no typing to wait for.
    pub fn value(key: K, initial: impl Into<FieldValue>) -> Self {
        Self::from_source(key, Source::Value(initial.into()))
    }

    /// Names the field in the error summary. Defaults to the name of the key.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// The control that takes focus when the form moves to this field. Text controls need none.
    pub fn focus(mut self, focus: &FocusHandle) -> Self {
        self.focus = Some(focus.clone());
        self
    }

    /// The value the field starts with, and returns to on reset.
    pub fn initial(mut self, initial: impl Into<FieldValue>) -> Self {
        self.initial = Some(initial.into());
        self
    }

    /// Empty text, no number, `false` and an empty list fail.
    pub fn required(mut self, required: bool) -> Self {
        self.rules.required = required;
        self
    }

    pub fn min_length(mut self, length: usize) -> Self {
        self.rules.min_length = Some(length);
        self
    }

    pub fn max_length(mut self, length: usize) -> Self {
        self.rules.max_length = Some(length);
        self
    }

    /// Sets a number, or text such as an ISO date, compared as text.
    pub fn min(mut self, bound: impl Into<Bound>) -> Self {
        self.rules.min = Some(bound.into());
        self
    }

    pub fn max(mut self, bound: impl Into<Bound>) -> Self {
        self.rules.max = Some(bound.into());
        self
    }

    /// Requires the text to pass `matches`. Use it where React takes a regular expression.
    pub fn pattern(mut self, matches: impl Fn(&str) -> bool + 'static) -> Self {
        self.rules.pattern = Some(Rc::new(matches));
        self
    }

    pub fn email(mut self, email: bool) -> Self {
        self.rules.email = email;
        self
    }

    /// Checks the characters with the validation of a mask, such as [`MaskDefinition::cpf`].
    pub fn mask(mut self, mask: &MaskDefinition) -> Self {
        self.rules.mask = mask.validate.clone();
        self
    }

    /// Replaces the built-in message of a rule.
    pub fn message(mut self, rule: Rule, message: impl Into<SharedString>) -> Self {
        self.rules
            .messages
            .retain(|(candidate, _)| *candidate != rule);
        self.rules.messages.push((rule, message.into()));

        self
    }

    /// A check of your own that returns the message, or nothing when the value is valid. It sees
    /// the values of the whole form and runs on every change, so keep it quick.
    pub fn validate(
        mut self,
        validate: impl Fn(&FieldValue, &FormValues<K>) -> Option<SharedString> + 'static,
    ) -> Self {
        self.validate = Some(Rc::new(validate));
        self
    }

    /// Sets a check that waits, such as asking a server. It starts after the last change (see
    /// [`FormState::validate_delay`]) and at once when the field loses focus or the form is
    /// submitted, and only the latest answer counts. "Checking..." shows in the hint meanwhile.
    pub fn validate_async(
        mut self,
        validate: impl Fn(FieldValue, FormValues<K>, &mut App) -> Task<Option<SharedString>> + 'static,
    ) -> Self {
        self.validate_async = Some(Rc::new(validate));
        self
    }
}

struct Entry<K> {
    field: FormField<K>,
    value: FieldValue,
    initial: FieldValue,
    async_result: Option<(FieldValue, Option<SharedString>)>,
    debouncing: bool,
    dirty: bool,
    revealed: bool,
    server_error: Option<SharedString>,
    token: u64,
    validating: bool,
    _job: Option<Task<()>>,
    _subscription: Option<Subscription>,
}

impl<K: FieldKey> Entry<K> {
    fn value(&self, cx: &App) -> FieldValue {
        match &self.field.source {
            Source::Text(state) => FieldValue::Text(state.read(cx).value()),
            Source::Number(state) => FieldValue::Number(state.read(cx).number()),
            Source::Value(_) => self.value.clone(),
        }
    }

    fn label(&self) -> SharedString {
        self.field
            .label
            .clone()
            .unwrap_or_else(|| format!("{:?}", self.field.key).into())
    }

    fn write(&mut self, value: &FieldValue, window: &mut Window, cx: &mut App) {
        match &self.field.source {
            Source::Text(state) => {
                let text = value.to_text();

                state.update(cx, |state, cx| state.set_value(text, window, cx));
            }
            Source::Number(state) => {
                let number = match value {
                    FieldValue::Number(number) => *number,
                    other => other.to_text().trim().parse().ok(),
                };

                state.update(cx, |state, cx| state.set_number(number, window, cx));
            }
            Source::Value(_) => self.value = value.clone(),
        }
    }

    fn untouch(&self, cx: &mut App) {
        match &self.field.source {
            Source::Text(state) | Source::Number(state) => {
                state.update(cx, |state, cx| state.untouch(cx));
            }
            Source::Value(_) => {}
        }
    }
}

/// The fields of a form, their rules and where they stand: what was changed, what shows an
/// error, whether it is being sent. Create it once, add the fields and render the controls inside
/// a [`Form`] with [`Bind::bind`]:
///
/// ```ignore
/// let form = cx.new(|cx| {
///     FormState::new()
///         .field(FormField::text(Field::Name, &name).label("Name").required(true), window, cx)
///         .on_submit(|values, _, cx| save(values.text(Field::Name), cx))
/// });
/// ```
pub struct FormState<K> {
    busy: bool,
    cross: Vec<(K, SharedString)>,
    cross_rule: Option<CrossRule<K>>,
    delay: Duration,
    entries: Vec<Entry<K>>,
    form_error: Option<SharedString>,
    generation: u64,
    on_submit: Option<Submit<K>>,
    submit_count: usize,
    submitting: bool,
    _send: Option<Task<()>>,
    _settle: Option<Task<()>>,
}

impl<K: FieldKey> Default for FormState<K> {
    fn default() -> Self {
        Self::new()
    }
}

impl<K: FieldKey> FormState<K> {
    pub fn new() -> Self {
        Self {
            busy: false,
            cross: Vec::new(),
            cross_rule: None,
            delay: Duration::from_millis(300),
            entries: Vec::new(),
            form_error: None,
            generation: 0,
            on_submit: None,
            submit_count: 0,
            submitting: false,
            _send: None,
            _settle: None,
        }
    }

    /// Adds a field, for use right after [`FormState::new`]. Fields are checked and focused in the
    /// order they were added, so add them in the order they appear.
    pub fn field(
        mut self,
        field: FormField<K>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> Self {
        self.add_field(field, window, cx);
        self
    }

    /// Sets a check across fields. It returns the fields that fail with their messages, and runs on
    /// every change, so keep it quick.
    pub fn validate(
        mut self,
        validate: impl Fn(&FormValues<K>) -> Vec<(K, SharedString)> + 'static,
    ) -> Self {
        self.cross_rule = Some(Rc::new(validate));
        self
    }

    /// Sets how long to wait after the last change before an async check runs. Defaults to 300ms.
    pub fn validate_delay(mut self, delay: Duration) -> Self {
        self.delay = delay;
        self
    }

    /// Runs when every field is valid, with the values. While the task runs the controls are
    /// disabled and [`FormSubmit`] shows a spinner. Return the errors of the server with
    /// `Err(SubmitError)`.
    pub fn on_submit(
        mut self,
        on_submit: impl Fn(FormValues<K>, &mut Window, &mut App) -> Task<Result<(), SubmitError<K>>>
        + 'static,
    ) -> Self {
        self.on_submit = Some(Rc::new(on_submit));
        self
    }

    /// Adds a field to a form that is already on screen, such as the item of a list.
    pub fn add_field(&mut self, field: FormField<K>, window: &mut Window, cx: &mut Context<Self>) {
        let key = field.key;
        let subscription = match &field.source {
            Source::Text(state) | Source::Number(state) => Some(cx.subscribe_in(
                state,
                window,
                move |form, _, event: &InputEvent, window, cx| {
                    form.on_input(key, *event, window, cx)
                },
            )),
            Source::Value(_) => None,
        };
        let mut entry = Entry {
            value: match &field.source {
                Source::Value(value) => value.clone(),
                _ => FieldValue::Text(SharedString::default()),
            },
            initial: FieldValue::Text(SharedString::default()),
            field,
            async_result: None,
            debouncing: false,
            dirty: false,
            revealed: false,
            server_error: None,
            token: 0,
            validating: false,
            _job: None,
            _subscription: subscription,
        };

        if let Some(initial) = entry.field.initial.clone() {
            entry.write(&initial, window, cx);
        }

        entry.initial = entry.value(cx);
        self.entries.retain(|existing| existing.field.key != key);
        self.entries.push(entry);
        self.refresh_cross(cx);
        cx.notify();
    }

    /// Adds a field before another, so the order of the checks and of the focus follows the order
    /// on screen when an item is added in the middle of the form. It goes last when `anchor` is
    /// not in the form.
    pub fn add_field_before(
        &mut self,
        anchor: K,
        field: FormField<K>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let key = field.key;

        self.add_field(field, window, cx);

        if let (Some(from), Some(to)) = (self.index(key), self.index(anchor)) {
            let entry = self.entries.remove(from);

            self.entries.insert(to.min(self.entries.len()), entry);
        }
    }

    pub fn remove_field(&mut self, key: K, cx: &mut Context<Self>) {
        self.entries.retain(|entry| entry.field.key != key);
        self.refresh_cross(cx);
        cx.notify();
    }

    fn index(&self, key: K) -> Option<usize> {
        self.entries.iter().position(|entry| entry.field.key == key)
    }

    pub fn values(&self, cx: &App) -> FormValues<K> {
        FormValues {
            entries: self
                .entries
                .iter()
                .map(|entry| (entry.field.key, entry.value(cx)))
                .collect(),
        }
    }

    pub fn value(&self, key: K, cx: &App) -> Option<FieldValue> {
        self.entries
            .iter()
            .find(|entry| entry.field.key == key)
            .map(|entry| entry.value(cx))
    }

    /// Sets the value of a field and counts it as a change, as typing does. This is how the app
    /// reports a control it owns, such as a checkbox.
    pub fn set_value(
        &mut self,
        key: K,
        value: impl Into<FieldValue>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        let Some(index) = self.index(key) else {
            return;
        };
        let value = value.into();

        self.entries[index].write(&value, window, cx);
        self.changed(index, cx);
    }

    /// The app-owned control of this field lost focus. Text controls report it themselves.
    pub fn blur(&mut self, key: K, cx: &mut Context<Self>) {
        if let Some(index) = self.index(key) {
            self.blurred(index, cx);
        }
    }

    /// Shows a message under a field until it changes, as a server answer does.
    pub fn set_field_error(
        &mut self,
        key: K,
        message: Option<SharedString>,
        cx: &mut Context<Self>,
    ) {
        if let Some(index) = self.index(key) {
            self.entries[index].server_error = message;
            cx.notify();
        }
    }

    pub fn set_form_error(&mut self, message: Option<SharedString>, cx: &mut Context<Self>) {
        self.form_error = message;
        cx.notify();
    }

    pub fn form_error(&self) -> Option<&SharedString> {
        self.form_error.as_ref()
    }

    pub fn is_submitting(&self) -> bool {
        self.submitting
    }

    pub fn submit_count(&self) -> usize {
        self.submit_count
    }

    /// Whether any field differs from the value it started with.
    pub fn is_dirty(&self, cx: &App) -> bool {
        self.entries
            .iter()
            .any(|entry| entry.value(cx) != entry.initial)
    }

    /// The message that shows under a field now. Nothing shows while the person types for the
    /// first time; after a change it shows when the field loses focus (at once for a control the
    /// app owns); after a submit it shows and updates on every change.
    pub fn error(&self, key: K, cx: &App) -> Option<SharedString> {
        let entry = &self.entries[self.index(key)?];
        let message = self.message(entry, cx)?;

        (self.is_open(entry) || entry.server_error.is_some()).then_some(message)
    }

    /// Whether an async check of the field is running and nothing else is wrong with it.
    pub fn is_checking(&self, key: K, cx: &App) -> bool {
        self.index(key).is_some_and(|index| {
            let entry = &self.entries[index];

            entry.validating && self.is_open(entry) && self.error(key, cx).is_none()
        })
    }

    /// The fields that show an error, with the label of each, in the order they were added.
    pub fn errors(&self, cx: &App) -> Vec<(K, SharedString, SharedString)> {
        self.entries
            .iter()
            .filter_map(|entry| {
                let message = self.error(entry.field.key, cx)?;

                Some((entry.field.key, entry.label(), message))
            })
            .collect()
    }

    fn is_open(&self, entry: &Entry<K>) -> bool {
        self.submit_count > 0 || entry.revealed
    }

    fn message(&self, entry: &Entry<K>, cx: &App) -> Option<SharedString> {
        if let Some(message) = &entry.server_error {
            return Some(message.clone());
        }

        let value = entry.value(cx);

        self.rule_error(entry, &value, cx).or_else(|| {
            entry
                .async_result
                .as_ref()
                .filter(|(checked, _)| *checked == value)
                .and_then(|(_, message)| message.clone())
        })
    }

    /// What the rules, the check of the field and the checks across fields say about `value`.
    fn rule_error(&self, entry: &Entry<K>, value: &FieldValue, cx: &App) -> Option<SharedString> {
        let rules = &entry.field.rules;

        rules
            .check(value)
            .map(|failure| failure_text(rules, &failure, cx))
            .or_else(|| {
                let validate = entry.field.validate.as_ref()?;

                validate(value, &self.values(cx))
            })
            .or_else(|| {
                self.cross
                    .iter()
                    .find(|(key, _)| *key == entry.field.key)
                    .map(|(_, message)| message.clone())
            })
    }

    fn refresh_cross(&mut self, cx: &App) {
        self.cross = match &self.cross_rule {
            Some(rule) => rule(&self.values(cx)),
            None => Vec::new(),
        };
    }

    fn on_input(&mut self, key: K, event: InputEvent, window: &mut Window, cx: &mut Context<Self>) {
        let Some(index) = self.index(key) else {
            return;
        };

        match event {
            InputEvent::Change | InputEvent::Complete => self.changed(index, cx),
            InputEvent::Blur => self.blurred(index, cx),
            InputEvent::Enter => self.submit(window, cx),
            InputEvent::Focus => {}
        }
    }

    fn changed(&mut self, index: usize, cx: &mut Context<Self>) {
        let entry = &mut self.entries[index];
        let is_pick = matches!(entry.field.source, Source::Value(_));

        entry.dirty = true;
        entry.server_error = None;
        entry.revealed |= is_pick;
        self.refresh_cross(cx);
        self.schedule(index, false, cx);
        cx.notify();
    }

    fn blurred(&mut self, index: usize, cx: &mut Context<Self>) {
        let entry = &mut self.entries[index];

        if entry.dirty {
            entry.revealed = true;
        }

        if entry.debouncing {
            self.schedule(index, true, cx);
        }

        cx.notify();
    }

    /// Starts the async check of a field after the delay, or at once. A later call replaces it.
    fn schedule(&mut self, index: usize, now: bool, cx: &mut Context<Self>) {
        let delay = self.delay;
        let value = self.entries[index].value(cx);
        let has_sync_error = self.rule_error(&self.entries[index], &value, cx).is_some();
        let entry = &mut self.entries[index];

        entry._job = None;
        entry.debouncing = false;

        if entry.field.validate_async.is_none() {
            return;
        }

        entry.token += 1;

        if has_sync_error {
            entry.validating = false;

            return;
        }

        let (key, token) = (entry.field.key, entry.token);

        entry.validating = true;
        entry.debouncing = !now;
        entry._job = Some(cx.spawn(async move |this, cx| {
            if !now {
                cx.background_executor().timer(delay).await;
            }

            let Ok(Some(check)) = this.update(cx, |form, cx| form.start_check(key, token, cx))
            else {
                return;
            };
            let message = check.await;

            this.update(cx, |form, cx| {
                form.finish_check(key, token, value, message, cx)
            })
            .ok();
        }));
    }

    fn start_check(
        &mut self,
        key: K,
        token: u64,
        cx: &mut Context<Self>,
    ) -> Option<Task<Option<SharedString>>> {
        let index = self.index(key)?;

        if self.entries[index].token != token {
            return None;
        }

        let value = self.entries[index].value(cx);

        self.entries[index].debouncing = false;

        if self.rule_error(&self.entries[index], &value, cx).is_some() {
            self.entries[index].validating = false;
            cx.notify();

            return None;
        }

        let validate = self.entries[index].field.validate_async.clone()?;
        let values = self.values(cx);

        Some(validate(value, values, cx))
    }

    fn finish_check(
        &mut self,
        key: K,
        token: u64,
        value: FieldValue,
        message: Option<SharedString>,
        cx: &mut Context<Self>,
    ) {
        let Some(index) = self.index(key) else {
            return;
        };
        let entry = &mut self.entries[index];

        if entry.token == token {
            entry.async_result = Some((value, message));
            entry.validating = false;
            cx.notify();
        }
    }

    fn stop_checks(&mut self) {
        for entry in &mut self.entries {
            entry._job = None;
            entry.debouncing = false;
            entry.token += 1;
        }
    }

    /// Checks every field and, when all pass, runs `on_submit`. Pressing Enter in a single-line
    /// field and [`FormSubmit`] do this. Focus goes to the first field with an error.
    pub fn submit(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        if self.busy {
            return;
        }

        self.busy = true;
        self.stop_checks();
        self.submit_count += 1;
        self.form_error = None;
        self.submitting = true;

        for entry in &mut self.entries {
            entry.server_error = None;
        }

        self.refresh_cross(cx);

        let generation = self.generation;
        let values = self.values(cx);
        let failed: Vec<K> = self
            .entries
            .iter()
            .filter(|entry| self.rule_error(entry, &entry.value(cx), cx).is_some())
            .map(|entry| entry.field.key)
            .collect();
        let checks: Vec<(K, FieldValue, Task<Option<SharedString>>)> = self
            .entries
            .iter()
            .filter(|entry| !failed.contains(&entry.field.key))
            .filter_map(|entry| {
                let validate = entry.field.validate_async.clone()?;
                let value = entry.value(cx);

                Some((
                    entry.field.key,
                    value.clone(),
                    validate(value, values.clone(), cx),
                ))
            })
            .collect();

        cx.notify();
        self._settle = Some(cx.spawn_in(window, async move |this, cx| {
            let mut answers = Vec::new();

            for (key, value, check) in checks {
                answers.push((key, value, check.await));
            }

            this.update_in(cx, |form, window, cx| {
                form.settle(generation, failed, answers, values, window, cx);
            })
            .ok();
        }));
    }

    fn settle(
        &mut self,
        generation: u64,
        mut failed: Vec<K>,
        answers: Vec<(K, FieldValue, Option<SharedString>)>,
        values: FormValues<K>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        if self.generation != generation {
            return;
        }

        for (key, value, message) in answers {
            let Some(index) = self.index(key) else {
                continue;
            };

            if message.is_some() && !failed.contains(&key) {
                failed.push(key);
            }

            self.entries[index].async_result = Some((value, message));
            self.entries[index].validating = false;
        }

        if !failed.is_empty() {
            self.busy = false;
            self.submitting = false;
            self.focus_first(&failed, window, cx);
            cx.notify();

            return;
        }

        let task = match &self.on_submit {
            Some(on_submit) => on_submit(values, window, cx),
            None => Task::ready(Ok(())),
        };

        self._send = Some(cx.spawn_in(window, async move |this, cx| {
            let result = task.await;

            this.update_in(cx, |form, window, cx| {
                form.finish(generation, result, window, cx)
            })
            .ok();
        }));
    }

    fn finish(
        &mut self,
        generation: u64,
        result: Result<(), SubmitError<K>>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        if self.generation != generation {
            return;
        }

        self.busy = false;
        self.submitting = false;

        if let Err(error) = result {
            let mut known = Vec::new();
            let mut rest: Vec<SharedString> = Vec::new();

            for (key, message) in error.fields {
                match self.index(key) {
                    Some(index) => {
                        self.entries[index].server_error = Some(message);
                        known.push(key);
                    }
                    None => rest.push(message),
                }
            }

            let has_details = !known.is_empty() || !rest.is_empty() || error.form.is_some();

            self.form_error = error
                .form
                .or_else(|| {
                    let joined = rest
                        .iter()
                        .map(SharedString::as_ref)
                        .collect::<Vec<_>>()
                        .join(" ");

                    (!joined.is_empty()).then(|| joined.into())
                })
                .or_else(|| (!has_details).then(|| cx.text(Text::FormErrorGeneric)));
            self.focus_first(&known, window, cx);
        }

        cx.notify();
    }

    /// Moves focus to the first of `keys` in the order the fields were added.
    fn focus_first(&mut self, keys: &[K], window: &mut Window, cx: &mut Context<Self>) {
        let first = self
            .entries
            .iter()
            .map(|entry| entry.field.key)
            .find(|key| keys.contains(key));

        if let Some(key) = first {
            self.focus_field(key, window, cx);
        }
    }

    pub fn focus_field(&self, key: K, window: &mut Window, cx: &mut App) {
        let Some(entry) = self.entries.iter().find(|entry| entry.field.key == key) else {
            return;
        };

        match (&entry.field.source, &entry.field.focus) {
            (_, Some(handle)) => handle.focus(window, cx),
            (Source::Text(state) | Source::Number(state), None) => {
                let handle = state.read(cx).focus_handle(cx);

                handle.focus(window, cx);
            }
            (Source::Value(_), None) => {}
        }
    }

    /// Returns every field to the value it started with and forgets what was changed, sent and
    /// shown. Pending checks and a submit in flight are dropped.
    pub fn reset(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        self.generation += 1;
        self.busy = false;
        self.submitting = false;
        self.submit_count = 0;
        self.form_error = None;
        self._send = None;
        self._settle = None;

        for entry in &mut self.entries {
            let initial = entry.initial.clone();

            entry.write(&initial, window, cx);
            entry.untouch(cx);
            entry._job = None;
            entry.async_result = None;
            entry.debouncing = false;
            entry.dirty = false;
            entry.revealed = false;
            entry.server_error = None;
            entry.token += 1;
            entry.validating = false;
        }

        self.refresh_cross(cx);
        cx.notify();
    }
}

fn failure_text(rules: &Rules, failure: &Failure, cx: &App) -> SharedString {
    if let Some(message) = rules.message(failure.rule()) {
        return message.clone();
    }

    match failure {
        Failure::Required => cx.text(Text::FormRequired),
        Failure::MinLength(n) => cx.text_with(Text::FormMinLength, &[("n", n)]),
        Failure::MaxLength(n) => cx.text_with(Text::FormMaxLength, &[("n", n)]),
        Failure::Min(bound) => cx.text_with(Text::FormMin, &[("n", bound)]),
        Failure::Max(bound) => cx.text_with(Text::FormMax, &[("n", bound)]),
        Failure::Pattern => cx.text(Text::FormPattern),
        Failure::Email => cx.text(Text::FormEmail),
        Failure::Mask(MaskMessage::Text(text)) => cx.text(*text),
        Failure::Mask(MaskMessage::Custom(message)) => message.clone(),
    }
}

/// A text control that shows what a [`FormState`] says about its field. Use it through [`Bind`].
pub trait FormControl: Sized {
    /// Sets the message under the field, the hint that says an async check is running, and
    /// whether the control is disabled while the form is sent.
    fn with_form_state(
        self,
        error: Option<SharedString>,
        hint: Option<SharedString>,
        disabled: bool,
    ) -> Self;
}

macro_rules! form_controls {
    ($($control:ty),* $(,)?) => {
        $(
            impl FormControl for $control {
                fn with_form_state(
                    mut self,
                    error: Option<SharedString>,
                    hint: Option<SharedString>,
                    disabled: bool,
                ) -> Self {
                    if let Some(error) = error {
                        self = self.error(error);
                    }

                    if let Some(hint) = hint {
                        self = self.hint(hint);
                    }

                    if disabled {
                        self = self.disabled(true);
                    }

                    self
                }
            }
        )*
    };
}

form_controls!(
    Input,
    InputEmail,
    InputMask,
    InputNumber,
    InputOtp,
    InputPassword,
    InputSearch,
    InputTel,
    InputTextArea,
    InputUrl,
);

/// A control tied to a field of a form, made by [`Bind::bind`].
#[derive(IntoElement)]
pub struct BoundControl<C: FormControl + IntoElement + 'static, K: FieldKey> {
    control: C,
    form: Entity<FormState<K>>,
    key: K,
}

impl<C: FormControl + IntoElement + 'static, K: FieldKey> RenderOnce for BoundControl<C, K> {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let form = self.form.read(cx);
        let error = form.error(self.key, cx);
        let hint = form
            .is_checking(self.key, cx)
            .then(|| cx.text(Text::FormChecking));

        self.control
            .with_form_state(error, hint, form.is_submitting())
    }
}

/// Ties a text control to a field of a [`FormState`]: the form puts its message under the control
/// and disables it while the form is sent. Render it inside a [`Form`].
pub trait Bind: FormControl {
    fn bind<K: FieldKey>(self, form: &Entity<FormState<K>>, key: K) -> BoundControl<Self, K>
    where
        Self: IntoElement + 'static,
    {
        BoundControl {
            control: self,
            form: form.clone(),
            key,
        }
    }
}

impl<C: FormControl> Bind for C {}

/// The message of a field under a control the app owns, such as a checkbox, which has no place of
/// its own for it. Render it inside a [`Form`].
#[derive(IntoElement)]
pub struct FieldError<K: FieldKey> {
    form: Entity<FormState<K>>,
    key: K,
}

impl<K: FieldKey> FieldError<K> {
    pub fn new(form: &Entity<FormState<K>>, key: K) -> Self {
        Self {
            form: form.clone(),
            key,
        }
    }
}

impl<K: FieldKey> RenderOnce for FieldError<K> {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let error = self.form.read(cx).error(self.key, cx);

        div().when_some(error, |message, error| {
            message
                .text_style(tokens::TEXT_CAPTION)
                .text_color(cx.theme().colors.danger)
                .child(error)
        })
    }
}

/// The primary button that submits the form. It shows a spinner while the form is sent.
#[derive(IntoElement)]
pub struct FormSubmit<K: FieldKey> {
    id: ElementId,
    form: Entity<FormState<K>>,
    label: Option<SharedString>,
}

impl<K: FieldKey> FormSubmit<K> {
    pub fn new(id: impl Into<ElementId>, form: &Entity<FormState<K>>) -> Self {
        Self {
            id: id.into(),
            form: form.clone(),
            label: None,
        }
    }

    /// Defaults to "Submit".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }
}

impl<K: FieldKey> RenderOnce for FormSubmit<K> {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let form = self.form.clone();
        let label = self.label.unwrap_or_else(|| cx.text(Text::FormSubmit));

        Button::new(self.id, label)
            .variant(ButtonVariant::Primary)
            .loading(self.form.read(cx).is_submitting())
            .on_click(move |_, window, cx| form.update(cx, |form, cx| form.submit(window, cx)))
    }
}

/// The button that returns every field to the value it started with. It is disabled while the
/// form is sent.
#[derive(IntoElement)]
pub struct FormReset<K: FieldKey> {
    id: ElementId,
    form: Entity<FormState<K>>,
    label: Option<SharedString>,
}

impl<K: FieldKey> FormReset<K> {
    pub fn new(id: impl Into<ElementId>, form: &Entity<FormState<K>>) -> Self {
        Self {
            id: id.into(),
            form: form.clone(),
            label: None,
        }
    }

    /// Defaults to "Reset".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }
}

impl<K: FieldKey> RenderOnce for FormReset<K> {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let form = self.form.clone();
        let label = self.label.unwrap_or_else(|| cx.text(Text::FormReset));

        Button::new(self.id, label)
            .disabled(self.form.read(cx).is_submitting())
            .on_click(move |_, window, cx| form.update(cx, |form, cx| form.reset(window, cx)))
    }
}

struct Watcher {
    _subscription: Subscription,
}

/// The column of fields of a form, with the message of the form and the summary of errors on top.
/// Put the controls, [`FormSubmit`] and [`FormReset`] inside it. A summary lists the errors with
/// a link to each field once a submit leaves three or more; a message of the whole form shows
/// there, or alone when there are fewer.
#[derive(IntoElement)]
pub struct Form<K: FieldKey> {
    id: ElementId,
    children: Vec<AnyElement>,
    form: Entity<FormState<K>>,
}

impl<K: FieldKey> Form<K> {
    pub fn new(id: impl Into<ElementId>, form: &Entity<FormState<K>>) -> Self {
        Self {
            id: id.into(),
            children: Vec::new(),
            form: form.clone(),
        }
    }
}

impl<K: FieldKey> ParentElement for Form<K> {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl<K: FieldKey> RenderOnce for Form<K> {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let form = self.form.clone();

        window.use_keyed_state((self.id.clone(), "watch"), cx, |_, cx| Watcher {
            _subscription: cx.observe(&form, |_, _, cx| cx.notify()),
        });

        let state = self.form.read(cx);
        let errors = state.errors(cx);
        let form_error = state.form_error().cloned();
        let shows_list = state.submit_count() > 0 && errors.len() >= 3;
        let summary = (shows_list || form_error.is_some()).then(|| {
            let mut alert = Alert::new().tone(Tone::Danger);

            if shows_list {
                alert = alert.child(AlertTitle::new(
                    cx.text_count(Text::FormSummaryTitle, errors.len()),
                ));
            }

            if let (true, Some(message)) = (shows_list, form_error.clone()) {
                alert = alert.child(div().pb(tokens::SPACE_2).child(message));
            }

            match (shows_list, form_error) {
                (true, _) => {
                    let rows =
                        errors
                            .into_iter()
                            .enumerate()
                            .map(|(index, (key, label, message))| {
                                let form = self.form.clone();

                                div()
                                    .flex()
                                    .gap(tokens::SPACE_2)
                                    .child(div().flex_none().child("•"))
                                    .child(
                                        Link::new(
                                            (SharedString::from("form-error"), index),
                                            format!("{label}: {message}"),
                                        )
                                        .on_click(
                                            move |_, window, cx| {
                                                form.update(cx, |form, cx| {
                                                    form.focus_field(key, window, cx)
                                                });
                                            },
                                        ),
                                    )
                            });

                    alert.child(
                        div()
                            .flex()
                            .flex_col()
                            .gap(tokens::SPACE_1)
                            .pl(tokens::SPACE_2)
                            .children(rows),
                    )
                }
                (false, Some(message)) => alert.child(div().child(message)),
                (false, None) => alert,
            }
        });

        div()
            .id(self.id)
            .key_context("Form")
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .min_w_0()
            .children(summary)
            .children(self.children)
    }
}
