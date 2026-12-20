use super::dialog::{Dialog, DialogContent, DialogHeader, DialogTitle};
use super::open::{Layer, OpenProps, open_api};
use super::typography::{Shortcut, shortcut_chords};
use crate::shortcuts::{Hotkey, list_hotkey, listed};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, FontWeight, IntoElement, KeyContext, ParentElement, Pixels,
    RenderOnce, Role, SharedString, Subscription, Window, div, prelude::*, px,
};
use std::cell::RefCell;
use std::rc::Rc;

/// The widest the dialog gets.
const WIDTH: Pixels = px(720.0);

/// A column of groups needs this much room.
const COLUMN: Pixels = px(300.0);

/// One shortcut of a [`KeyboardShortcutsGroup`]: what it does and the keys that do it.
pub struct KeyboardShortcutsItem {
    alternatives: Vec<SharedString>,
    label: SharedString,
}

impl KeyboardShortcutsItem {
    /// `keys` is split like the `shortcut` of a menu item: "G D" is two caps, "⌘K" and "Ctrl+K"
    /// too.
    pub fn new(label: impl Into<SharedString>, keys: impl Into<SharedString>) -> Self {
        Self {
            alternatives: vec![keys.into()],
            label: label.into(),
        }
    }

    /// Another way to do it, shown after a muted "or".
    pub fn or(mut self, keys: impl Into<SharedString>) -> Self {
        self.alternatives.push(keys.into());
        self
    }

    /// What a screen reader says: "Go to dashboard: G then D".
    fn spoken(&self, cx: &App) -> SharedString {
        let then = format!(" {} ", cx.text(Text::ShortcutsThen));
        let or = format!(" {} ", cx.text(Text::ShortcutsOr));
        let keys = self
            .alternatives
            .iter()
            .map(|keys| {
                shortcut_chords(keys)
                    .iter()
                    .map(|chord| {
                        chord
                            .iter()
                            .map(|key| key_name(key, cx))
                            .collect::<Vec<_>>()
                            .join(" ")
                    })
                    .collect::<Vec<_>>()
                    .join(&then)
            })
            .collect::<Vec<_>>()
            .join(&or);

        format!("{}: {keys}", self.label).into()
    }
}

/// Returns the word for a symbol key such as ⌘, which a screen reader cannot be trusted to say.
fn key_name(key: &str, cx: &App) -> SharedString {
    let text = match key {
        "⌘" => Text::ShortcutsKeyCmd,
        "⌃" => Text::ShortcutsKeyCtrl,
        "⌥" => Text::ShortcutsKeyAlt,
        "⇧" => Text::ShortcutsKeyShift,
        "↵" => Text::ShortcutsKeyEnter,
        "↑" => Text::ShortcutsKeyUp,
        "↓" => Text::ShortcutsKeyDown,
        "←" => Text::ShortcutsKeyLeft,
        "→" => Text::ShortcutsKeyRight,
        _ => return key.to_string().into(),
    };

    cx.text(text)
}

/// A titled box of shortcuts in a [`KeyboardShortcuts`] dialog.
pub struct KeyboardShortcutsGroup {
    items: Vec<KeyboardShortcutsItem>,
    label: SharedString,
}

impl KeyboardShortcutsGroup {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            items: Vec::new(),
            label: label.into(),
        }
    }

    pub fn items(mut self, items: impl IntoIterator<Item = KeyboardShortcutsItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Rows plus the title, as a rough height for balancing columns.
    fn weight(&self) -> usize {
        self.items.len() + 1
    }

    fn render(self, id: ElementId, cx: &App) -> AnyElement {
        let colors = &cx.theme().colors;
        let density = cx.theme().density;
        let last = self.items.len().saturating_sub(1);
        let row_id = id.clone();
        let rows = self.items.into_iter().enumerate().map(|(index, item)| {
            let spoken = item.spoken(cx);
            let mut keys = div()
                .flex()
                .flex_none()
                .flex_wrap()
                .items_center()
                .justify_end()
                .gap(tokens::SPACE_2);

            for (position, alternative) in item.alternatives.into_iter().enumerate() {
                if position > 0 {
                    keys = keys.child(
                        div()
                            .text_color(colors.ink_muted)
                            .child(cx.text(Text::ShortcutsOr)),
                    );
                }

                keys = keys.child(Shortcut::new(alternative));
            }

            div()
                .id((row_id.clone(), SharedString::from(format!("row{index}"))))
                .role(Role::ListItem)
                .aria_label(spoken)
                .flex()
                .items_center()
                .justify_between()
                .gap(tokens::SPACE_3)
                .px(tokens::SPACE_3)
                .py(tokens::SPACE_2)
                .when(index < last, |row| {
                    row.border_b_1().border_color(colors.line)
                })
                .child(div().min_w_0().child(item.label))
                .child(keys)
        });

        let list_id = (id.clone(), SharedString::from("list"));

        div()
            .id(id)
            .flex()
            .flex_col()
            .border_1()
            .border_color(colors.line)
            .child(
                div()
                    .px(tokens::SPACE_3)
                    .py(tokens::SPACE_2)
                    .border_b_1()
                    .border_color(colors.line)
                    .bg(colors.surface)
                    .font_weight(FontWeight::SEMIBOLD)
                    .text_size(density.text_size())
                    .line_height(density.line_height())
                    .child(self.label.clone()),
            )
            .child(
                div()
                    .id(list_id)
                    .role(Role::List)
                    .aria_label(self.label.clone())
                    .flex()
                    .flex_col()
                    .children(rows),
            )
            .into_any_element()
    }
}

/// A [`Dialog`] that lists the keyboard shortcuts of an app, like the one on GitHub: groups in
/// bordered boxes, one row per shortcut with its label and one key cap per key. Groups flow into
/// two columns when the dialog is wide enough.
///
/// Without `groups` it lists the entries of the [`ShortcutCatalog`](crate::ShortcutCatalog) that
/// work where focus was when it opened (grouped by their `group`, keys drawn for this platform), so
/// the list is never a second copy of the keys. `groups` is a static list instead.
///
/// `hotkey` opens it from anywhere in the window, `?` by default. Like a catalog entry without
/// Ctrl, Cmd or Alt it never fires while focus is in a text field, in a [`Form`](crate::Form) or in
/// another open layer, nor on a held key. It is not a catalog entry: to list it, add a catalog
/// entry for its keys, which only shows it. Screen readers get each row as "Label: G then D", not
/// the key caps.
#[derive(IntoElement)]
pub struct KeyboardShortcuts {
    id: ElementId,
    groups: Option<Vec<KeyboardShortcutsGroup>>,
    hotkey: Option<&'static str>,
    open: OpenProps,
    title: Option<SharedString>,
    trigger: Option<AnyElement>,
    width: Option<Pixels>,
}

impl KeyboardShortcuts {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            groups: None,
            hotkey: Some("?"),
            open: OpenProps::default(),
            title: None,
            trigger: None,
            width: None,
        }
    }

    /// Sets a static list. Leave it out to list the catalog.
    pub fn groups(mut self, groups: impl IntoIterator<Item = KeyboardShortcutsGroup>) -> Self {
        self.groups.get_or_insert_with(Vec::new).extend(groups);
        self
    }

    /// The key that opens it from anywhere, "?" by default, in the format of the catalog. `None`
    /// turns it off.
    pub fn hotkey(mut self, hotkey: impl Into<Option<&'static str>>) -> Self {
        self.hotkey = hotkey.into();
        self
    }

    /// Sets the heading and accessible name. Default "Keyboard shortcuts", translated.
    pub fn title(mut self, title: impl Into<SharedString>) -> Self {
        self.title = Some(title.into());
        self
    }

    /// An element that opens it on a click, or on Enter and Space when it has focus.
    pub fn trigger(mut self, trigger: impl IntoElement) -> Self {
        self.trigger = Some(trigger.into_any_element());
        self
    }

    /// Default 720px, and never wider than the window.
    pub fn width(mut self, width: Pixels) -> Self {
        self.width = Some(width);
        self
    }

    open_api!(open);
}

/// Splits the groups into two runs of about the same height, keeping their order.
fn split(
    groups: Vec<KeyboardShortcutsGroup>,
) -> (Vec<KeyboardShortcutsGroup>, Vec<KeyboardShortcutsGroup>) {
    let total: usize = groups.iter().map(KeyboardShortcutsGroup::weight).sum();
    let mut seen = 0;
    let mut at = 0;
    let mut best = usize::MAX;

    for (index, group) in groups.iter().enumerate() {
        seen += group.weight();

        let gap = seen.abs_diff(total - seen);

        // A tie keeps more in the first run, as CSS columns fill the first one.
        if gap <= best {
            best = gap;
            at = index + 1;
        }
    }

    let mut first = groups;
    let second = first.split_off(at);

    (first, second)
}

/// The hotkey subscription, replaced when the `hotkey` prop changes and dropped when it is `None`.
struct Watch {
    hotkey: Option<Option<&'static str>>,
    layer: Rc<RefCell<Layer>>,
    /// Whether the dialog was rendered before: the first frame of a window has no key contexts to
    /// read.
    rendered: bool,
    /// The key contexts of the focus before the dialog opened, which decide what the catalog lists.
    stack: Rc<RefCell<Vec<KeyContext>>>,
    subscription: Option<Subscription>,
}

/// The catalog as groups of rows, in the order the entries were bound.
fn catalog_groups(stack: &[KeyContext], cx: &App) -> Vec<KeyboardShortcutsGroup> {
    let mut groups: Vec<(SharedString, Vec<KeyboardShortcutsItem>)> = Vec::new();

    for entry in listed(stack, cx) {
        let label = entry
            .group
            .unwrap_or_else(|| cx.text(Text::ShortcutsGeneral));
        let item = KeyboardShortcutsItem::new(entry.label, entry.display);

        match groups.iter_mut().find(|(found, _)| *found == label) {
            Some((_, items)) => items.push(item),
            None => groups.push((label, vec![item])),
        }
    }

    groups
        .into_iter()
        .map(|(label, items)| KeyboardShortcutsGroup::new(label).items(items))
        .collect()
}

impl RenderOnce for KeyboardShortcuts {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let title = self.title.unwrap_or_else(|| cx.text(Text::ShortcutsTitle));
        let width = self.width.unwrap_or(WIDTH);
        let room =
            width.min(window.viewport_size().width - tokens::SPACE_4 * 2.0) - tokens::SPACE_4 * 2.0;
        let wide = room >= COLUMN * 2.0 + tokens::SPACE_4;
        let id = self.id.clone();

        let window_handle = window.window_handle();
        let hotkey = self.hotkey;
        let watch = window.use_keyed_state((self.id.clone(), "hotkey"), cx, {
            let layer = layer.clone();

            move |_, _| Watch {
                hotkey: None,
                layer: Rc::new(RefCell::new(layer)),
                rendered: false,
                stack: Rc::default(),
                subscription: None,
            }
        });
        let stack = watch.read(cx).stack.clone();

        let unknown = stack.borrow().is_empty();

        if watch.read(cx).rendered && self.groups.is_none() && (unknown || !layer.is_open(cx)) {
            *stack.borrow_mut() = window.context_stack();
        }

        watch.update(cx, |watch, _| watch.rendered = true);

        watch.update(cx, |watch, cx| {
            *watch.layer.borrow_mut() = layer.clone();

            if watch.hotkey == Some(hotkey) {
                return;
            }

            let target = watch.layer.clone();
            let before = watch.stack.clone();
            let parsed = hotkey.and_then(|key| Hotkey::new(key, cx));

            watch.hotkey = Some(hotkey);
            watch.subscription = parsed.map(|parsed| {
                cx.intercept_keystrokes(move |event, window, cx| {
                    if window.window_handle() == window_handle && parsed.matches(event, cx) {
                        *before.borrow_mut() = event.context_stack.clone();
                        target.borrow().set(true, window, cx);
                        cx.stop_propagation();
                    }
                })
            });
        });

        if let Some(key) = hotkey {
            list_hotkey(format!("{id:?}"), key, title.clone(), cx);
        }

        let boxes = match self.groups {
            Some(groups) => groups,
            None => catalog_groups(&stack.borrow(), cx),
        };
        let body = if wide {
            let (first, second) = split(boxes);
            let column = |groups: Vec<KeyboardShortcutsGroup>, side: usize| {
                div()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_w_0()
                    .gap(tokens::SPACE_4)
                    .children(groups.into_iter().enumerate().map(|(index, group)| {
                        group.render(
                            (
                                id.clone(),
                                SharedString::from(format!("group{}", side * 100 + index)),
                            )
                                .into(),
                            cx,
                        )
                    }))
            };

            div()
                .flex()
                .items_start()
                .gap(tokens::SPACE_4)
                .child(column(first, 0))
                .child(column(second, 1))
                .into_any_element()
        } else {
            div()
                .flex()
                .flex_col()
                .gap(tokens::SPACE_4)
                .children(boxes.into_iter().enumerate().map(|(index, group)| {
                    group.render(
                        (id.clone(), SharedString::from(format!("group{index}"))).into(),
                        cx,
                    )
                }))
                .into_any_element()
        };

        let on_open = layer.clone();
        let on_open_stack = stack.clone();
        let on_close = layer.clone();
        let mut dialog = Dialog::new((self.id, "dialog"))
            .label(title.clone())
            .width(width)
            .open(layer.is_open(cx))
            .on_open(move |window, cx| {
                *on_open_stack.borrow_mut() = window.context_stack();
                on_open.set(true, window, cx)
            })
            .on_close(move |window, cx| on_close.set(false, window, cx))
            .child(DialogHeader::new().child(DialogTitle::new(title)))
            .child(DialogContent::new().child(body));

        if let Some(trigger) = self.trigger {
            dialog = dialog.trigger(trigger);
        }

        dialog
    }
}

#[cfg(test)]
mod tests {
    use super::{KeyboardShortcutsGroup, KeyboardShortcutsItem, split};

    fn group(label: &str, rows: usize) -> KeyboardShortcutsGroup {
        KeyboardShortcutsGroup::new(label.to_string())
            .items((0..rows).map(|row| KeyboardShortcutsItem::new(format!("row {row}"), "A")))
    }

    #[test]
    fn splits_groups_into_two_runs_of_similar_height() {
        let labels = |groups: &[KeyboardShortcutsGroup]| -> Vec<String> {
            groups.iter().map(|group| group.label.to_string()).collect()
        };
        let (first, second) = split(vec![group("a", 5), group("b", 3)]);

        assert_eq!(
            (labels(&first), labels(&second)),
            (vec!["a".to_string()], vec!["b".to_string()])
        );

        let (first, second) = split(vec![
            group("a", 2),
            group("b", 2),
            group("c", 2),
            group("d", 2),
        ]);

        assert_eq!((first.len(), second.len()), (2, 2));

        let (first, second) = split(vec![group("a", 4)]);

        assert_eq!((first.len(), second.len()), (1, 0));
    }
}
