use gpui::{App, AppContext, ElementId, Entity, FocusHandle, Task, Window};
use std::rc::Rc;
use std::time::Duration;

pub(crate) type Callback = Rc<dyn Fn(&mut Window, &mut App)>;

#[derive(Default)]
pub(crate) struct OpenState {
    open: bool,
    controlled: bool,
    focus_pending: bool,
    open_at_press: bool,
    by_user: bool,
    restore: Option<FocusHandle>,
    content: Option<FocusHandle>,
    on_open: Option<Callback>,
    on_close: Option<Callback>,
}

/// Opens and closes a layer from code. Make one with [`OpenHandle::new`], give it to the layer
/// with `.handle(...)` and keep a clone where the app needs it.
#[derive(Clone)]
pub struct OpenHandle(Entity<OpenState>);

impl OpenHandle {
    pub fn new(cx: &mut App) -> Self {
        Self(cx.new(|_| OpenState::default()))
    }

    /// Opens the layer and, like a click on its trigger, moves focus into it.
    pub fn open(&self, window: &mut Window, cx: &mut App) {
        request(&self.0, true, window, cx);
    }

    /// Closes the layer and returns focus to where it was, when it was inside the layer.
    pub fn close(&self, window: &mut Window, cx: &mut App) {
        request(&self.0, false, window, cx);
    }

    pub fn is_open(&self, cx: &App) -> bool {
        self.0.read(cx).open
    }
}

/// The open state of a layer for one frame: its own, the app's handle, or the app's `open`.
#[derive(Clone)]
pub(crate) struct Layer {
    model: Entity<OpenState>,
}

/// What a layer was given to decide when it is open.
#[derive(Default)]
pub(crate) struct OpenProps {
    pub default_open: bool,
    pub handle: Option<OpenHandle>,
    pub open: Option<bool>,
    pub on_close: Option<Callback>,
    pub on_open: Option<Callback>,
}

impl OpenProps {
    pub fn bind(self, id: &ElementId, window: &mut Window, cx: &mut App) -> Layer {
        let model = match self.handle {
            Some(handle) => handle.0,
            None => window.use_keyed_state((id.clone(), "open"), cx, |_, _| OpenState {
                open: self.default_open,
                focus_pending: self.default_open,
                ..OpenState::default()
            }),
        };
        window.use_keyed_state((id.clone(), "watch"), cx, |window, cx| {
            let view = window.current_view();

            window.observe(&model, cx, move |_, _, cx| cx.notify(view))
        });

        let restore = model.update(cx, |state, cx| {
            let mut restore = None;

            if let Some(open) = self.open
                && open != state.open
            {
                if open {
                    if !state.focus_pending {
                        enter(state, window, cx);
                    }
                } else {
                    restore = leave(state, window, cx);
                }

                state.open = open;
            }

            state.controlled = self.open.is_some();
            state.on_open = self.on_open;
            state.on_close = self.on_close;

            restore
        });

        restore_focus(restore, window, cx);

        Layer { model }
    }
}

impl Layer {
    pub fn is_open(&self, cx: &App) -> bool {
        self.model.read(cx).open
    }

    /// Asks to open or close, as a click on the trigger or the Esc key does.
    pub fn set(&self, open: bool, window: &mut Window, cx: &mut App) {
        request(&self.model, open, window, cx);
    }

    /// Remembers whether the layer was open when a press began, before a press outside closed it.
    pub fn note_press(&self, cx: &mut App) {
        self.model.update(cx, |state, _| state.open_at_press = state.open);
    }

    /// Opens or closes after a click on the trigger, from the state `note_press` saw.
    pub fn click_trigger(&self, window: &mut Window, cx: &mut App) {
        let was_open = self.model.read(cx).open_at_press;

        request(&self.model, !was_open, window, cx);
    }

    pub fn toggle(&self, window: &mut Window, cx: &mut App) {
        let open = self.is_open(cx);

        request(&self.model, !open, window, cx);
    }

    /// Tells the layer which element holds its content, so that closing returns the focus only
    /// when the focus is inside it.
    pub fn track_content(&self, content: &FocusHandle, cx: &mut App) {
        self.model.update(cx, |state, _| {
            state.content = Some(content.clone());
        });
    }

    /// Whether the user, or the app through a handle, opened it, rather than `default_open`.
    pub fn opened_by_user(&self, cx: &App) -> bool {
        self.model.read(cx).by_user
    }

    /// True once after the user, or the app through a handle, opened the layer. The layer then
    /// moves focus into its content.
    pub fn take_focus(&self, cx: &mut App) -> bool {
        self.model
            .update(cx, |state, _| std::mem::take(&mut state.focus_pending))
    }

    pub fn focus_into(&self, target: &FocusHandle, window: &mut Window, cx: &mut App) {
        if self.take_focus(cx) {
            let target = target.clone();

            window.defer(cx, move |window, cx| target.focus(window, cx));
        }
    }
}

/// The pending delayed change of a layer that opens on hover or focus. A newer one replaces it.
pub(crate) struct Delay(Option<Task<()>>);

impl Delay {
    pub fn keyed(id: &ElementId, window: &mut Window, cx: &mut App) -> Entity<Self> {
        window.use_keyed_state((id.clone(), "delay"), cx, |_, _| Self(None))
    }
}

impl Layer {
    /// Opens or closes after `delay`, unless something replaces the change first.
    pub fn set_after(
        &self,
        open: bool,
        delay: Duration,
        pending: &Entity<Delay>,
        window: &mut Window,
        cx: &mut App,
    ) {
        if delay.is_zero() {
            pending.update(cx, |pending, _| pending.0 = None);
            self.set(open, window, cx);

            return;
        }

        let layer = self.clone();
        let task = window.spawn(cx, async move |cx| {
            cx.background_executor().timer(delay).await;
            cx.update(|window, cx| layer.set(open, window, cx)).ok();
        });

        pending.update(cx, |pending, _| pending.0 = Some(task));
    }

    /// Forgets the change that was waiting.
    pub fn cancel_delay(&self, pending: &Entity<Delay>, cx: &mut App) {
        pending.update(cx, |pending, _| pending.0 = None);
    }
}

fn request(model: &Entity<OpenState>, open: bool, window: &mut Window, cx: &mut App) {
    let (callback, restore) = model.update(cx, |state, cx| {
        if state.open == open {
            return (None, None);
        }

        let mut restore = None;
        let callback = if open {
            enter(state, window, cx);
            state.on_open.clone()
        } else {
            restore = leave(state, window, cx);
            state.on_close.clone()
        };

        if !state.controlled {
            state.open = open;
            cx.notify();
        }

        (callback, restore)
    });

    restore_focus(restore, window, cx);

    if let Some(callback) = callback {
        callback(window, cx);
    }
}

/// Remembers where the focus was and asks the layer to take it.
fn enter(state: &mut OpenState, window: &Window, cx: &App) {
    state.restore = window.focused(cx);
    state.focus_pending = true;
    state.by_user = true;
}

/// What to focus after the layer closed: `Some` only when the focus was inside it.
fn leave(state: &mut OpenState, window: &Window, cx: &App) -> Option<Option<FocusHandle>> {
    state.focus_pending = false;
    state.by_user = false;

    let inside = state
        .content
        .as_ref()
        .is_some_and(|content| content.contains_focused(window, cx));
    let previous = state.restore.take();

    inside.then_some(previous)
}

fn restore_focus(restore: Option<Option<FocusHandle>>, window: &mut Window, cx: &mut App) {
    match restore {
        Some(Some(previous)) => previous.focus(window, cx),
        Some(None) => window.blur(cx),
        None => {}
    }
}

/// The `open` API every layer shares, written once: `default_open`, `handle`, `open`, `on_open`
/// and `on_close`.
macro_rules! open_api {
    ($field:ident) => {
        /// Starts open. Ignored when the app passes `open` or a `handle` that is already open.
        pub fn default_open(mut self, default_open: bool) -> Self {
            self.$field.default_open = default_open;
            self
        }

        /// Lets the app open and close it from code.
        pub fn handle(mut self, handle: &$crate::OpenHandle) -> Self {
            self.$field.handle = Some(handle.clone());
            self
        }

        /// The app keeps the state: pass it here and change it in `on_open` and `on_close`,
        /// which run when the user asks, not when `open` changes.
        pub fn open(mut self, open: bool) -> Self {
            self.$field.open = Some(open);
            self
        }

        pub fn on_close(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
            self.$field.on_close = Some(std::rc::Rc::new(handler));
            self
        }

        pub fn on_open(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
            self.$field.on_open = Some(std::rc::Rc::new(handler));
            self
        }
    };
}

pub(crate) use open_api;
