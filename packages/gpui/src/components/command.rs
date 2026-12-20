use super::icon::Icon;
use super::modal::{self, Modal, Placement};
use super::open::{OpenProps, open_api};
use super::typography::Shortcut;
use crate::icon_name::IconName;
use crate::shared::floating;
use crate::shortcuts::{Hotkey, command_hotkey, list_hotkey};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, Entity, Focusable, IntoElement, ParentElement, RenderOnce, Role,
    ScrollHandle, SharedString, Subscription, Window, div, prelude::*, px,
};
use gpui_base::A11yDisabledExt;
use gpui_base::input::{Input, InputState};
use std::cell::Cell;
use std::rc::Rc;

type Select = Rc<dyn Fn(&mut Window, &mut App)>;

/// One row of a [`Command`].
pub struct CommandItem {
    label: SharedString,
    disabled: bool,
    icon: Option<IconName>,
    keywords: SharedString,
    on_select: Option<Select>,
    shortcut: Option<SharedString>,
}

impl CommandItem {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            label: label.into(),
            disabled: false,
            icon: None,
            keywords: SharedString::default(),
            on_select: None,
            shortcut: None,
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn icon(mut self, icon: IconName) -> Self {
        self.icon = Some(icon);
        self
    }

    /// Extra words the search also matches, such as synonyms.
    pub fn keywords(mut self, keywords: impl Into<SharedString>) -> Self {
        self.keywords = keywords.into();
        self
    }

    pub fn on_select(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_select = Some(Rc::new(handler));
        self
    }

    /// A hint of the keys that do the same, such as "G D". It is not bound to anything.
    pub fn shortcut(mut self, shortcut: impl Into<SharedString>) -> Self {
        self.shortcut = Some(shortcut.into());
        self
    }
}

/// Items under one muted label.
pub struct CommandGroup {
    label: Option<SharedString>,
    items: Vec<CommandItem>,
}

impl CommandGroup {
    pub fn new(label: impl Into<SharedString>) -> Self {
        Self {
            label: Some(label.into()),
            items: Vec::new(),
        }
    }

    pub fn items(mut self, items: impl IntoIterator<Item = CommandItem>) -> Self {
        self.items.extend(items);
        self
    }
}

fn fold(text: &str) -> String {
    text.chars()
        .flat_map(char::to_lowercase)
        .map(|letter| match letter {
            'à' | 'á' | 'â' | 'ã' | 'ä' | 'å' => 'a',
            'ç' => 'c',
            'è' | 'é' | 'ê' | 'ë' => 'e',
            'ì' | 'í' | 'î' | 'ï' => 'i',
            'ñ' => 'n',
            'ò' | 'ó' | 'ô' | 'õ' | 'ö' => 'o',
            'ù' | 'ú' | 'û' | 'ü' => 'u',
            'ý' | 'ÿ' => 'y',
            other => other,
        })
        .collect()
}

struct Watch {
    _subscription: Subscription,
}

struct HotkeyWatch {
    _subscription: Option<Subscription>,
}

#[derive(Default)]
struct Nav {
    active: usize,
    query: SharedString,
}

/// A search field over a list of commands. Type to filter, Up and Down (or Shift+Tab and Tab) to
/// move, Enter to run the highlighted one. The search ignores case and accents, and also reads
/// `keywords`.
#[derive(IntoElement)]
pub struct Command {
    id: ElementId,
    after_select: Option<Select>,
    bordered: bool,
    groups: Vec<CommandGroup>,
    input: Option<Entity<InputState>>,
    label: Option<SharedString>,
    placeholder: Option<SharedString>,
}

impl Command {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            after_select: None,
            bordered: true,
            groups: Vec::new(),
            input: None,
            label: None,
            placeholder: None,
        }
    }

    pub(crate) fn after_select(mut self, handler: Select) -> Self {
        self.after_select = Some(handler);
        self
    }

    pub(crate) fn bordered(mut self, bordered: bool) -> Self {
        self.bordered = bordered;
        self
    }

    pub fn groups(mut self, groups: impl IntoIterator<Item = CommandGroup>) -> Self {
        self.groups.extend(groups);
        self
    }

    /// Names the search field and the list for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    pub fn placeholder(mut self, placeholder: impl Into<SharedString>) -> Self {
        self.placeholder = Some(placeholder.into());
        self
    }

    /// The search field made by an outer element, because the one made here would be another when
    /// this is drawn inside a window layer.
    pub(crate) fn with_input(mut self, input: Entity<InputState>) -> Self {
        self.input = Some(input);
        self
    }

    pub(crate) fn input(&self, window: &mut Window, cx: &mut App) -> Entity<InputState> {
        let placeholder = self
            .placeholder
            .clone()
            .unwrap_or_else(|| cx.text(Text::CommandPlaceholder));

        window.use_keyed_state((self.id.clone(), "input"), cx, move |window, cx| {
            InputState::new(window, cx).placeholder(placeholder)
        })
    }
}

struct Row {
    group_label: Option<SharedString>,
    index: Option<usize>,
    item: Option<usize>,
    group: usize,
}

impl RenderOnce for Command {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let input = match &self.input {
            Some(input) => input.clone(),
            None => self.input(window, cx),
        };
        let label = self.label.unwrap_or_else(|| cx.text(Text::CommandSearch));
        let list_label = cx.text(Text::CommandList);
        let empty_text = cx.text(Text::CommandEmpty);
        let _watch = window.use_keyed_state((self.id.clone(), "watch"), cx, |_, cx| {
            let observed = input.clone();

            Watch {
                _subscription: cx.observe(&observed, |_, _, cx| cx.notify()),
            }
        });
        let nav = window.use_keyed_state((self.id.clone(), "nav"), cx, |_, _| Nav::default());
        let scroll = window
            .use_keyed_state((self.id.clone(), "scroll"), cx, |_, _| ScrollHandle::new())
            .read(cx)
            .clone();
        let query = input.read(cx).value();
        let folded = fold(&query);

        let mut rows = Vec::new();
        let mut matches = Vec::new();

        for (group_index, group) in self.groups.iter().enumerate() {
            let shown: Vec<usize> = group
                .items
                .iter()
                .enumerate()
                .filter(|(_, item)| {
                    folded.is_empty()
                        || fold(&item.label).contains(&folded)
                        || fold(&item.keywords).contains(&folded)
                })
                .map(|(item_index, _)| item_index)
                .collect();

            if shown.is_empty() {
                continue;
            }

            rows.push(Row {
                group_label: group.label.clone(),
                index: None,
                item: None,
                group: group_index,
            });

            for item_index in shown {
                let enabled = !group.items[item_index].disabled;

                rows.push(Row {
                    group_label: None,
                    index: enabled.then_some(matches.len()),
                    item: Some(item_index),
                    group: group_index,
                });
                matches.push((group_index, item_index, enabled));
            }
        }

        let enabled: Vec<usize> = matches
            .iter()
            .enumerate()
            .filter(|(_, (_, _, enabled))| *enabled)
            .map(|(index, _)| index)
            .collect();

        nav.update(cx, |nav, _| {
            if nav.query != query {
                nav.query = query.clone();
                nav.active = 0;
            }

            nav.active = nav.active.min(enabled.len().saturating_sub(1));
        });

        let active = enabled.get(nav.read(cx).active).copied();
        let colors = cx.theme().colors.clone();
        let density = cx.theme().density;
        let groups = Rc::new(self.groups);
        let after_select = self.after_select;
        let activate = {
            let groups = groups.clone();
            let matches = matches.clone();

            Rc::new(move |index: usize, window: &mut Window, cx: &mut App| {
                let (group, item, _) = matches[index];

                if let Some(on_select) = &groups[group].items[item].on_select {
                    on_select(window, cx);
                }

                if let Some(after_select) = &after_select {
                    after_select(window, cx);
                }
            })
        };

        let mut list = div()
            .id((self.id.clone(), "list"))
            .role(Role::ListBox)
            .aria_label(list_label)
            .max_h(px(300.0))
            .min_h_0()
            .overflow_y_scroll()
            .track_scroll(&scroll);
        let mut first_group = true;
        let mut position = 0usize;
        let mut active_position = None;

        for row in rows {
            if let Some(group_label) = row.group_label {
                list = list.child(
                    div()
                        .when(!first_group, |label| {
                            label.border_t_1().border_color(colors.line)
                        })
                        .pt(px(8.0))
                        .pb(px(4.0))
                        .px(density.control_padding())
                        .text_size(px(12.0))
                        .line_height(px(16.0))
                        .text_color(colors.ink_muted)
                        .child(group_label),
                );
                first_group = false;
                position += 1;
                continue;
            }

            let (Some(item_index), group) = (row.item, row.group) else {
                continue;
            };
            let item = &groups[group].items[item_index];
            let is_active = row.index.is_some() && row.index == active;

            if is_active {
                active_position = Some(position);
            }

            position += 1;

            let text = if item.disabled {
                colors.ink_subtle
            } else {
                colors.ink
            };
            let activate = activate.clone();
            let hover_nav = nav.clone();
            let enabled_position = row
                .index
                .and_then(|index| enabled.iter().position(|candidate| *candidate == index));

            list = list.child(
                div()
                    .id((self.id.clone(), format!("item-{group}-{item_index}")))
                    .role(Role::ListBoxOption)
                    .aria_label(item.label.clone())
                    .flex()
                    .items_center()
                    .gap(tokens::SPACE_2)
                    .w_full()
                    .h(density.control_height())
                    .px(density.control_padding())
                    .bg(if is_active {
                        colors.surface_hover
                    } else {
                        colors.bg
                    })
                    .text_color(text)
                    .text_size(density.text_size())
                    .line_height(density.text_size())
                    .whitespace_nowrap()
                    .when_some(row.index, |row, index| {
                        row.cursor_pointer()
                            .on_hover(move |hovered, _, cx| {
                                if let (true, Some(position)) = (*hovered, enabled_position) {
                                    hover_nav.update(cx, |nav, _| nav.active = position);
                                    cx.refresh_windows();
                                }
                            })
                            .on_click(move |_, window, cx| activate(index, window, cx))
                    })
                    .when(item.disabled, |row| {
                        row.cursor(gpui::CursorStyle::OperationNotAllowed)
                    })
                    .when_some(item.icon, |row, icon| {
                        row.child(div().text_color(colors.ink_muted).child(Icon::new(icon)))
                    })
                    .child(div().flex_1().child(item.label.clone()))
                    .when_some(item.shortcut.clone(), |row, shortcut| {
                        row.child(Shortcut::new(shortcut))
                    })
                    .a11y_disabled(item.disabled),
            );
        }

        if let Some(position) = active_position {
            scroll.scroll_to_item(position);
        }

        let body: AnyElement = if matches.is_empty() {
            div()
                .py(tokens::SPACE_8)
                .px(tokens::SPACE_4)
                .text_color(colors.ink_muted)
                .flex()
                .justify_center()
                .child(empty_text)
                .into_any_element()
        } else {
            list.into_any_element()
        };

        let search_focus = input.focus_handle(cx);
        let search_focused = search_focus.is_focused(window);
        let tab_count = window
            .use_keyed_state((self.id.clone(), "tab-count"), cx, |_, _| {
                Rc::new(Cell::new(0))
            })
            .read(cx)
            .clone();

        tab_count.set(enabled.len());

        // Tab is a window binding that moves focus, so it is taken before bindings, like the
        // arrows would be, and only while the search box has focus.
        window.use_keyed_state((self.id.clone(), "tab"), cx, {
            let (nav, tab_count, search_focus) = (nav.clone(), tab_count.clone(), search_focus);

            move |_, cx| Watch {
                _subscription: cx.intercept_keystrokes(move |event, window, cx| {
                    let modifiers = event.keystroke.modifiers;
                    let count = tab_count.get();

                    if event.keystroke.key != "tab"
                        || modifiers.control
                        || modifiers.alt
                        || modifiers.platform
                        || !search_focus.is_focused(window)
                    {
                        return;
                    }

                    if count > 0 {
                        let step = if modifiers.shift { count - 1 } else { 1 };

                        nav.update(cx, |nav, _| nav.active = (nav.active + step) % count);
                        cx.refresh_windows();
                    }

                    cx.stop_propagation();
                }),
            }
        });
        let key_nav = nav.clone();
        let key_enabled = enabled.clone();
        let key_activate = activate;

        div()
            .id(self.id.clone())
            .role(Role::Group)
            .aria_label(label)
            .flex()
            .flex_col()
            .w_full()
            .min_h_0()
            .bg(colors.bg)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .when(self.bordered, |command| {
                command.border_1().border_color(colors.line_strong)
            })
            .capture_key_down(move |event, window, cx| {
                let count = key_enabled.len();
                let step = match event.keystroke.key.as_str() {
                    "down" => Some(1),
                    "up" => Some(count.saturating_sub(1)),

                    "enter" => {
                        let current = key_nav.read(cx).active;

                        if let Some(index) = key_enabled.get(current) {
                            key_activate(*index, window, cx);
                        }

                        cx.stop_propagation();

                        return;
                    }
                    _ => None,
                };

                if let Some(step) = step.filter(|_| count > 0) {
                    key_nav.update(cx, |nav, _| nav.active = (nav.active + step) % count);
                    cx.refresh_windows();
                    cx.stop_propagation();
                }
            })
            .child(
                div()
                    .relative()
                    .flex()
                    .items_center()
                    .gap(tokens::SPACE_2)
                    .px(tokens::SPACE_4)
                    .border_b_1()
                    .border_color(colors.line)
                    .text_color(colors.ink_muted)
                    .child(Icon::new(IconName::Search))
                    .child(
                        div()
                            .flex_1()
                            .min_w_0()
                            .h(px(44.0))
                            .flex()
                            .items_center()
                            .text_color(colors.ink)
                            .text_size(px(15.0))
                            .child(Input::new(&input)),
                    )
                    .when(search_focused, |row| {
                        row.child(
                            div()
                                .absolute()
                                .inset_0()
                                .border_2()
                                .border_color(colors.focus),
                        )
                    }),
            )
            .child(body)
    }
}

/// A [`Command`] in a window over a scrim, near the top. Esc closes it, and so does running a
/// command. `hotkey` opens it from anywhere in the window.
#[derive(IntoElement)]
pub struct CommandDialog {
    id: ElementId,
    command: Command,
    hotkey: Option<&'static str>,
    label: Option<SharedString>,
    open: OpenProps,
    trigger: Option<AnyElement>,
}

impl CommandDialog {
    pub fn new(id: impl Into<ElementId>, command: Command) -> Self {
        Self {
            id: id.into(),
            command,
            hotkey: None,
            label: None,
            open: OpenProps::default(),
            trigger: None,
        }
    }

    /// A key such as "k" that opens it together with Cmd on macOS or Ctrl elsewhere (`mod+k`). A
    /// string with `+` is taken as written (`mod+shift+p`). A held key toggles it once.
    pub fn hotkey(mut self, hotkey: &'static str) -> Self {
        self.hotkey = Some(hotkey);
        self
    }

    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// An element that opens it on a click.
    pub fn trigger(mut self, trigger: impl IntoElement) -> Self {
        self.trigger = Some(trigger.into_any_element());
        self
    }

    open_api!(open);
}

impl RenderOnce for CommandDialog {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let label = self.label.unwrap_or_else(|| cx.text(Text::CommandDialog));
        let input = self.command.input(window, cx);
        let input_focus = input.focus_handle(cx);

        if !layer.is_open(cx) && !input.read(cx).value().is_empty() {
            input.update(cx, |input, cx| input.set_value("", window, cx));
        }

        let close = layer.clone();
        let command = self
            .command
            .bordered(false)
            .with_input(input)
            .after_select(Rc::new(move |window, cx| close.set(false, window, cx)));
        let viewport = window.viewport_size();
        let panel = floating(cx)
            .id((self.id.clone(), "panel"))
            .w(px(560.0))
            .max_w_full()
            .max_h(viewport.height * 0.7)
            .flex()
            .flex_col()
            .child(command);

        if let Some(key) = self.hotkey {
            let toggle = layer.clone();
            let window_handle = window.window_handle();
            let keys = command_hotkey(key);

            list_hotkey(format!("{:?}", self.id), &keys, label.clone(), cx);
            window.use_keyed_state((self.id.clone(), "hotkey"), cx, {
                let keys = keys.clone();

                move |_, cx| HotkeyWatch {
                    _subscription: Hotkey::new(&keys, cx).map(|hotkey| {
                        cx.intercept_keystrokes(move |event, window, cx| {
                            if window.window_handle() == window_handle && hotkey.matches(event, cx)
                            {
                                toggle.toggle(window, cx);
                                cx.stop_propagation();
                            }
                        })
                    }),
                }
            });
        }

        let trigger = self
            .trigger
            .map(|trigger| modal::trigger((self.id.clone(), "trigger").into(), &layer, trigger));

        div().children(trigger).child(
            Modal::new((self.id, "modal"), &layer, &focus, panel)
                .initial_focus(Some(input_focus))
                .label(Some(label))
                .placement(Placement::Top),
        )
    }
}
