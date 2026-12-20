//! The shortcut catalog (ADR 0016): an app declares its shortcuts once, binds them to GPUI's keymap
//! and runs them with [`ShortcutsExt::on_shortcut`].

use crate::core::shortcuts::{Keys, ShortcutIssue, conflict};
use crate::shared::{LAYER_CONTEXTS, TYPING_CONTEXTS, is_typing};
use gpui::{
    Action, App, Context, Div, Global, InteractiveElement, IntoElement, KeyBinding,
    KeyBindingContextPredicate, KeyContext, KeystrokeEvent, NoAction, Render, SharedString,
    Stateful, Window, div,
};
use gpui_base::{Root, RootPlugin};
use std::collections::HashMap;
use std::rc::Rc;
use std::time::{Duration, Instant};

/// The only action of the catalog: every binding carries the id of its entry, and
/// [`ShortcutsExt::on_shortcut`] runs the handler of that id.
#[derive(Action, Clone, Debug, PartialEq)]
#[action(namespace = grid, no_json)]
pub struct RunShortcut {
    pub id: SharedString,
}

/// A key that goes down again less than this after its last down, with no key up in between, is a
/// held key repeating. Operating system repeats come every 30 to 90 ms, so a press after a pause
/// is never taken for one, even when its key up was lost. The first repeat after the initial delay
/// (250 ms or more) can run once more.
const REPEAT_WINDOW: Duration = Duration::from_millis(150);

const MODIFIER_KEYS: [&str; 5] = ["shift", "control", "alt", "platform", "function"];

/// The keys that are down, to tell a held key from a new press: GPUI runs a binding on every repeat
/// of a held key and its actions carry no event.
#[derive(Default)]
struct Held {
    down: HashMap<String, Instant>,
    repeat: bool,
}

impl Global for Held {}

/// Starts to follow the key presses of every window and registers the plugin that reports the key
/// ups. Called by [`crate::init`], before any hotkey of the crate, which are interceptors added
/// later and run after this one.
///
/// The key ups come from the root surface of each window, where every focus path passes, so the
/// windows of an app that uses catalog shortcuts must have a [`gpui_base::Root`] as root view
/// (every Grid window does). Without a Root the catalog does not run at all, and a held key is told
/// apart by time alone.
pub(crate) fn track_keys(cx: &mut App) {
    cx.default_global::<Held>();
    Root::register_plugin(cx, KeyUps::build);
    cx.intercept_keystrokes(|event, _, cx| {
        let key = &event.keystroke.key;

        if MODIFIER_KEYS.contains(&key.as_str()) {
            return;
        }

        let now = Instant::now();
        let held = cx.global_mut::<Held>();

        held.repeat = held
            .down
            .get(key)
            .is_some_and(|since| now.duration_since(*since) < REPEAT_WINDOW);
        held.down.insert(key.clone(), now);
    })
    .detach();
}

/// A Root plugin that has no view of its own: it only listens to the key ups of its window.
struct KeyUps;

impl KeyUps {
    fn build(_window: &mut Window, _cx: &mut Context<Self>) -> Self {
        Self
    }
}

impl Render for KeyUps {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
    }
}

impl RootPlugin for KeyUps {
    fn style(&self, surface: &mut Stateful<Div>, _window: &mut Window, _cx: &mut App) {
        surface
            .interactivity()
            .on_key_up(|event, _, cx| release(&event.keystroke.key, cx));
    }

    fn has_open_layers(&self, _cx: &App) -> bool {
        false
    }
}

/// Whether the key press being dispatched is a held key repeating.
pub(crate) fn is_repeat(cx: &App) -> bool {
    cx.try_global::<Held>().is_some_and(|held| held.repeat)
}

fn release(key: &str, cx: &mut App) {
    cx.default_global::<Held>().down.remove(key);
}

/// One entry of a [`ShortcutCatalog`].
#[derive(Clone, Debug)]
pub struct ShortcutDef {
    group: Option<SharedString>,
    id: SharedString,
    keys: SharedString,
    label: SharedString,
    within: Option<SharedString>,
}

impl ShortcutDef {
    /// `keys` has the format of React: `+` joins keys held together and a space separates the steps
    /// of a sequence (`n`, `mod+s`, `g d`, `mod+k mod+s`, `shift+?`, `f2`, `alt+enter`). `mod` is
    /// Cmd on macOS and Ctrl elsewhere. A symbol is written as the character (`?`) and the key `+`
    /// is `plus`.
    pub fn new(
        id: impl Into<SharedString>,
        keys: impl Into<SharedString>,
        label: impl Into<SharedString>,
    ) -> Self {
        Self {
            group: None,
            id: id.into(),
            keys: keys.into(),
            label: label.into(),
            within: None,
        }
    }

    /// The title of the group it is listed under in
    /// [`KeyboardShortcuts`](crate::KeyboardShortcuts), "General" (translated) by default.
    pub fn group(mut self, group: impl Into<SharedString>) -> Self {
        self.group = Some(group.into());
        self
    }

    /// A GPUI key context predicate (`"Page"`, `"Page && mode == edit"`): the shortcut runs only
    /// while focus is inside an element with that `key_context`. Without it the shortcut is the
    /// app's, and the deepest context wins when two entries use the same keys.
    pub fn within(mut self, within: impl Into<SharedString>) -> Self {
        self.within = Some(within.into());
        self
    }
}

/// The shortcuts of an app, declared once and bound with [`ShortcutCatalog::bind`].
///
/// ```ignore
/// let catalog = ShortcutCatalog::new([
///     ShortcutDef::new("go.dashboard", "g d", "Go to dashboard").group("Navigation"),
///     ShortcutDef::new("doc.save", "mod+s", "Save").within("Editor"),
/// ]);
///
/// catalog.bind(cx);
///
/// div()
///     .key_context("Editor")
///     .on_shortcut("doc.save", cx.listener(|editor, _, window, cx| editor.save(window, cx)))
/// ```
#[derive(Clone, Debug, Default)]
pub struct ShortcutCatalog {
    defs: Vec<ShortcutDef>,
}

impl ShortcutCatalog {
    pub fn new(defs: impl IntoIterator<Item = ShortcutDef>) -> Self {
        Self {
            defs: defs.into_iter().collect(),
        }
    }

    /// Adds the entries of another catalog, to split a big app by area.
    pub fn extend(mut self, other: Self) -> Self {
        self.defs.extend(other.defs);
        self
    }

    /// Binds the keys with [`App::bind_keys`] and remembers the entries for
    /// [`KeyboardShortcuts`](crate::KeyboardShortcuts). Call it once, after [`crate::init`]; a
    /// second catalog adds to the first. Entries that cannot be bound are skipped and reported.
    ///
    /// Single keys (without Ctrl, Cmd or Alt) get a context predicate that leaves out text fields,
    /// forms and open layers, so GPUI itself never runs them there. Entries with `within` are
    /// deeper than the ones without, so they win on the same keys.
    ///
    /// Debug builds print each issue to stderr: the crate has no logger of its own. The same issues
    /// are returned.
    #[must_use = "release builds print nothing: check the issues"]
    pub fn bind(&self, cx: &mut App) -> Vec<ShortcutIssue> {
        let mac = cx.platform_info().is_mac();
        let mut registry = std::mem::take(cx.default_global::<Registry>());
        let mut bindings = Vec::new();
        let mut issues = Vec::new();

        for def in &self.defs {
            let id = def.id.to_string();

            if registry.entries.iter().any(|entry| entry.id == def.id) {
                issues.push(ShortcutIssue::DuplicateId { id });
                continue;
            }

            let Some(keys) = Keys::parse(&def.keys, mac) else {
                issues.push(ShortcutIssue::InvalidKeys {
                    id,
                    keys: def.keys.to_string(),
                });
                continue;
            };

            let context = context_for(def.within.as_deref(), keys.is_modified());
            let Ok(predicate) = KeyBindingContextPredicate::parse(&context) else {
                issues.push(ShortcutIssue::InvalidContext {
                    id,
                    within: def.within.as_deref().unwrap_or_default().to_string(),
                });
                continue;
            };
            let predicate = Rc::new(predicate);
            let action = Box::new(RunShortcut { id: def.id.clone() });
            let Ok(binding) = KeyBinding::load(
                &keys.gpui(mac),
                action,
                Some(predicate.clone()),
                false,
                None,
                cx,
            ) else {
                issues.push(ShortcutIssue::InvalidKeys {
                    id,
                    keys: def.keys.to_string(),
                });
                continue;
            };
            let text = keys.text();

            for other in &registry.entries {
                let found = conflict(
                    (&other.id, &other.text, other.within.as_deref()),
                    (&def.id, &text, def.within.as_deref()),
                );

                issues.extend(found);
            }

            registry.entries.push(Entry {
                group: def.group.clone(),
                id: def.id.clone(),
                keys,
                label: def.label.clone(),
                predicate,
                text,
                within: def.within.clone(),
            });
            bindings.push(binding);
        }

        *cx.global_mut::<Registry>() = registry;
        cx.bind_keys(bindings);

        if cfg!(debug_assertions) {
            for issue in &issues {
                eprintln!("grid-gpui shortcuts: {issue}");
            }
        }

        issues
    }
}

/// Returns the key context of a binding. The app's own shortcuts live at `Root` (the root view of
/// every window), the shallowest context, so any `within` is deeper and wins. Single keys also
/// exclude every context where the user types, and, without a `within`, the open layers: with a
/// `within` the entry says where it works, so a context inside a dialog can use single keys.
fn context_for(within: Option<&str>, modified: bool) -> String {
    let base = within.map_or_else(|| "Root".to_string(), |within| format!("({within})"));

    if modified {
        return base;
    }

    let guard = TYPING_CONTEXTS
        .iter()
        .filter(|name| within.is_none() || !LAYER_CONTEXTS.contains(name))
        .map(|name| format!("!{name}"))
        .collect::<Vec<_>>()
        .join(" && ");

    format!("{base} && {guard}")
}

struct Entry {
    group: Option<SharedString>,
    id: SharedString,
    keys: Keys,
    label: SharedString,
    predicate: Rc<KeyBindingContextPredicate>,
    text: String,
    within: Option<SharedString>,
}

#[derive(Default)]
struct Registry {
    entries: Vec<Entry>,
}

impl Global for Registry {}

/// A shortcut of the catalog that works at some focus, for the list of
/// [`KeyboardShortcuts`](crate::KeyboardShortcuts).
pub(crate) struct Listed {
    pub display: String,
    pub group: Option<SharedString>,
    pub label: SharedString,
}

/// Returns the shortcuts a key press would run with this context stack, one per key: the deepest
/// context wins, then the last one bound. In the order they were bound. An empty stack stands for
/// the app's own.
pub(crate) fn listed(stack: &[KeyContext], cx: &App) -> Vec<Listed> {
    let Some(registry) = cx.try_global::<Registry>() else {
        return Vec::new();
    };
    let mac = cx.platform_info().is_mac();
    let root = [KeyContext::parse("Root").unwrap_or_default()];
    let stack = if stack.is_empty() { &root[..] } else { stack };
    let mut winners: HashMap<&str, (usize, usize)> = HashMap::new();

    for (index, entry) in registry.entries.iter().enumerate() {
        let Some(depth) = entry.predicate.depth_of(stack) else {
            continue;
        };
        let better = winners
            .get(entry.text.as_str())
            .is_none_or(|(best, _)| depth >= *best);

        if better {
            winners.insert(&entry.text, (depth, index));
        }
    }

    let mut indexes: Vec<usize> = winners.values().map(|(_, index)| *index).collect();

    indexes.sort_unstable();

    indexes
        .into_iter()
        .map(|index| {
            let entry = &registry.entries[index];

            Listed {
                display: entry.keys.display(mac),
                group: entry.group.clone(),
                label: entry.label.clone(),
            }
        })
        .collect()
}

/// The `hotkey` of a layer: one chord, matched by GPUI as it matches a binding, and, like a catalog
/// entry, never in a text field or a form unless Ctrl, Cmd or Alt is held, and never on a held key.
pub(crate) struct Hotkey {
    binding: KeyBinding,
    modified: bool,
}

impl Hotkey {
    /// Parses `keys` once. `None` when it is not a single valid chord.
    pub fn new(keys: &str, cx: &App) -> Option<Self> {
        let mac = cx.platform_info().is_mac();
        let keys = Keys::parse(keys, mac).filter(|keys| keys.chords.len() == 1)?;
        let binding =
            KeyBinding::load(&keys.gpui(mac), Box::new(NoAction), None, false, None, cx).ok()?;

        Some(Self {
            binding,
            modified: keys.is_modified(),
        })
    }

    pub fn matches(&self, event: &KeystrokeEvent, cx: &App) -> bool {
        (self.modified || !is_typing(&event.context_stack))
            && !is_repeat(cx)
            && self.binding.match_keystrokes(&[event.keystroke.clone()]) == Some(false)
    }
}

/// Lists the `hotkey` of a layer in [`KeyboardShortcuts`](crate::KeyboardShortcuts) (without
/// `groups`), as if the app had a catalog entry for it with no handler, listed before the app's own
/// entries like the hotkey of a React layer, which mounts before its page. Called on every render,
/// so a change of language or key is picked up; `id` is the element id of the layer.
pub(crate) fn list_hotkey(id: String, keys: &str, label: SharedString, cx: &mut App) {
    let mac = cx.platform_info().is_mac();
    let Some(keys) = Keys::parse(keys, mac) else {
        return;
    };
    let context = context_for(None, keys.is_modified());
    let Ok(predicate) = KeyBindingContextPredicate::parse(&context) else {
        return;
    };
    let registry = cx.default_global::<Registry>();
    let id = SharedString::from(format!("grid.hotkey.{id}"));
    let text = keys.text();

    match registry.entries.iter_mut().find(|entry| entry.id == id) {
        Some(entry) => {
            entry.keys = keys;
            entry.label = label;
            entry.text = text;
        }
        None => registry.entries.insert(
            0,
            Entry {
                group: None,
                id,
                keys,
                label,
                predicate: Rc::new(predicate),
                text,
                within: None,
            },
        ),
    }
}

/// The `hotkey` of a [`CommandDialog`](crate::CommandDialog): "k" means `mod+k`, a string with `+`
/// is taken as written.
pub(crate) fn command_hotkey(hotkey: &str) -> String {
    if hotkey.contains('+') {
        hotkey.to_string()
    } else {
        format!("mod+{hotkey}")
    }
}

/// The text of a key string for this platform, as the `shortcut` of a menu or `Command` item takes
/// it: `mod+shift+z` is `⇧⌘Z` on macOS and `Ctrl+Shift+Z` elsewhere. A malformed string is returned
/// as is.
pub fn format_shortcut(keys: &str, cx: &App) -> String {
    Keys::parse(keys, cx.platform_info().is_mac()).map_or_else(
        || keys.to_string(),
        |parsed| parsed.display(cx.platform_info().is_mac()),
    )
}

/// Runs the entries of a [`ShortcutCatalog`] on an element.
pub trait ShortcutsExt: InteractiveElement + Sized {
    /// Runs `listener` when the keys of catalog entry `id` are pressed while focus is inside this
    /// element, and consumes the key. A held key runs it once. To switch a shortcut off with the
    /// state of the app, register it only while it is on (`.when(on, |element|
    /// element.on_shortcut(...))`) and put its context (`within`) on the element only then too, so
    /// the keymap and the list in `KeyboardShortcuts` agree.
    fn on_shortcut(
        self,
        id: impl Into<SharedString>,
        listener: impl Fn(&mut Window, &mut App) + 'static,
    ) -> Self {
        let id = id.into();

        self.on_action(move |action: &RunShortcut, window, cx| {
            if action.id != id {
                cx.propagate();
                return;
            }

            if !is_repeat(cx) {
                listener(window, cx);
            }
        })
    }
}

impl<T: InteractiveElement> ShortcutsExt for T {}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{Appearance, Density, Theme};
    use gpui::TestAppContext;

    fn stack(contexts: &[&str]) -> Vec<KeyContext> {
        contexts
            .iter()
            .map(|name| KeyContext::parse(name).expect("context"))
            .collect()
    }

    fn start(cx: &mut TestAppContext) {
        cx.update(|cx| {
            crate::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");

            let issues = ShortcutCatalog::new([
                ShortcutDef::new("go", "g d", "Go to dashboard").group("Navigation"),
                ShortcutDef::new("save", "mod+s", "Save"),
                ShortcutDef::new("page.new", "n", "New project").within("Page"),
                ShortcutDef::new("list.new", "n", "New item").within("List"),
            ])
            .bind(cx);

            assert!(issues.is_empty());
        });
    }

    fn labels(cx: &mut TestAppContext, contexts: &[&str]) -> Vec<String> {
        let stack = stack(contexts);

        cx.update(|cx| {
            listed(&stack, cx)
                .into_iter()
                .map(|entry| entry.label.to_string())
                .collect()
        })
    }

    #[gpui::test]
    fn the_list_has_what_works_at_the_focus(cx: &mut TestAppContext) {
        start(cx);

        assert_eq!(labels(cx, &["Root"]), ["Go to dashboard", "Save"]);
        assert_eq!(
            labels(cx, &["Root", "Page"]),
            ["Go to dashboard", "Save", "New project"]
        );
    }

    #[gpui::test]
    fn the_deepest_context_takes_the_key_in_the_list(cx: &mut TestAppContext) {
        start(cx);

        assert_eq!(
            labels(cx, &["Root", "Page", "List"]),
            ["Go to dashboard", "Save", "New item"]
        );
    }

    #[gpui::test]
    fn the_list_leaves_out_single_keys_in_a_field_or_a_form(cx: &mut TestAppContext) {
        start(cx);

        assert_eq!(labels(cx, &["Root", "Page", "Input"]), ["Save"]);
        assert_eq!(labels(cx, &["Root", "Page", "Form"]), ["Save"]);
        assert_eq!(labels(cx, &["Root", "Dialog"]), ["Save"]);
    }

    #[gpui::test]
    fn the_list_draws_keys_for_the_platform(cx: &mut TestAppContext) {
        start(cx);

        let keys: Vec<String> = cx.update(|cx| {
            let mac = cx.platform_info().is_mac();
            let mut keys: Vec<String> = listed(&stack(&["Root"]), cx)
                .into_iter()
                .map(|entry| entry.display)
                .collect();

            assert_eq!(keys[1], if mac { "⌘S" } else { "Ctrl+S" });

            keys.truncate(1);

            keys
        });

        assert_eq!(keys, ["G D"]);
    }

    #[gpui::test]
    fn a_hotkey_is_listed_like_an_entry(cx: &mut TestAppContext) {
        start(cx);

        let found = cx.update(|cx| {
            list_hotkey("palette".into(), "mod+k", "Command menu".into(), cx);
            list_hotkey("palette".into(), "mod+k", "Command menu".into(), cx);

            listed(&stack(&["Root"]), cx)
                .into_iter()
                .filter(|entry| entry.label == "Command menu")
                .count()
        });

        assert_eq!(found, 1);
    }
}
