use super::icon::IconSource;
use super::input::{Options, input_affixes, input_options};
use super::open::{OpenProps, open_api};
use super::picker::{
    Face, ListItem, ListView, Panel, PickHandler, Picker, anchorage, list, list_scroll, panel_box,
};
use crate::core::{lists, search};
use crate::icon_name::IconName;
use crate::roving::{self, Move};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, InteractiveElement, IntoElement, ParentElement, RenderOnce,
    SharedString, Styled, Window, div, px,
};
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&SharedString, &mut Window, &mut App)>;

/// A choice of a list field. `value` is what the app keeps and `label` what people read.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct InputOption {
    pub(crate) value: SharedString,
    pub(crate) label: SharedString,
    pub(crate) disabled: bool,
    pub(crate) description: Option<SharedString>,
    pub(crate) group: Option<SharedString>,
    pub(crate) icon: Option<IconSource>,
    pub(crate) keywords: Vec<SharedString>,
}

impl InputOption {
    pub fn new(value: impl Into<SharedString>, label: impl Into<SharedString>) -> Self {
        Self {
            value: value.into(),
            label: label.into(),
            disabled: false,
            description: None,
            group: None,
            icon: None,
            keywords: Vec::new(),
        }
    }

    /// Shown, but it cannot be chosen.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// A second line in muted ink, also searched.
    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    /// Options with the same group are listed together under it.
    pub fn group(mut self, group: impl Into<SharedString>) -> Self {
        self.group = Some(group.into());
        self
    }

    /// Drawn before the label, in the list and in the box.
    pub fn icon(mut self, icon: impl Into<IconSource>) -> Self {
        self.icon = Some(icon.into());
        self
    }

    /// Extra words the search matches, never shown.
    pub fn keywords(
        mut self,
        keywords: impl IntoIterator<Item = impl Into<SharedString>>,
    ) -> Self {
        self.keywords = keywords.into_iter().map(Into::into).collect();
        self
    }

    pub fn value(&self) -> &SharedString {
        &self.value
    }

    pub fn label(&self) -> &SharedString {
        &self.label
    }

    /// Whether the label, the description or a keyword contains `query`.
    pub(crate) fn matches(&self, query: &str) -> bool {
        search::matches(&self.label, query)
            || self
                .description
                .iter()
                .chain(&self.keywords)
                .any(|text| search::matches(text, query))
    }
}

/// Draws the content of an option or of the chosen value in place of the label, which screen
/// readers still get.
pub(crate) type OptionRender = Rc<dyn Fn(&InputOption, &mut App) -> AnyElement>;

/// The options of each section together.
pub(crate) fn ordered(mut items: Vec<InputOption>) -> Vec<InputOption> {
    let sections: Vec<Option<SharedString>> = items.iter().map(|item| item.group.clone()).collect();

    lists::section_order(&sections)
        .into_iter()
        .map(|index| std::mem::replace(&mut items[index], InputOption::new("", "")))
        .collect()
}

macro_rules! option_renders {
    () => {
        /// Draws the content of an option. Screen readers still get its label and description.
        /// With sections or descriptions every row has a fixed height, so keep it within it.
        pub fn render_option<E: gpui::IntoElement>(
            mut self,
            render: impl Fn(&InputOption, &mut App) -> E + 'static,
        ) -> Self {
            self.render_option = Some(Rc::new(move |option, cx| {
                render(option, cx).into_any_element()
            }));
            self
        }

        /// Draws the chosen value in the closed field, such as a masked name.
        pub fn render_value<E: gpui::IntoElement>(
            mut self,
            render: impl Fn(&InputOption, &mut App) -> E + 'static,
        ) -> Self {
            self.render_value = Some(Rc::new(move |option, cx| {
                render(option, cx).into_any_element()
            }));
            self
        }
    };
}

pub(crate) use option_renders;

struct Nav {
    active: usize,
}

/// A single choice from a short list, opened as a square list under the box. Enter, Space, Up
/// or Down opens it; arrows, Home and End move the highlight, Enter or Space chooses and Esc
/// closes, and focus returns to the box. Past about 12 options use
/// [`InputCombobox`](super::input_combobox::InputCombobox).
#[derive(IntoElement)]
pub struct InputSelect {
    id: ElementId,
    items: Vec<InputOption>,
    on_value_change: Option<ChangeHandler>,
    open: OpenProps,
    pub(crate) options: Options,
    render_option: Option<OptionRender>,
    render_value: Option<OptionRender>,
    value: Option<SharedString>,
}

impl InputSelect {
    pub fn new(id: impl Into<ElementId>, options: impl IntoIterator<Item = InputOption>) -> Self {
        Self {
            id: id.into(),
            items: options.into_iter().collect(),
            on_value_change: None,
            open: OpenProps::default(),
            options: Options::default(),
            render_option: None,
            render_value: None,
            value: None,
        }
    }

    /// Runs with the value of the option the person chose.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&SharedString, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// The chosen option, or `None` while nothing is.
    pub fn value(mut self, value: Option<impl Into<SharedString>>) -> Self {
        self.value = value.map(Into::into);
        self
    }

    input_options!();
    input_affixes!();
    open_api!(open);
    option_renders!();
}

fn selected_face(item: &InputOption, render: Option<&OptionRender>, cx: &mut App) -> Face {
    let label = item.label.clone();
    let content = match (render, &item.icon) {
        (Some(render), _) => render(item, cx),
        (None, Some(icon)) => div()
            .flex()
            .items_center()
            .gap(tokens::SPACE_2)
            .child(icon.render(px(16.0), cx))
            .child(label.clone())
            .into_any_element(),
        (None, None) => return Face::Text(label),
    };

    Face::Rich(
        div()
            .flex_1()
            .min_w_0()
            .overflow_hidden()
            .whitespace_nowrap()
            .child(content)
            .into_any_element(),
        label,
    )
}

impl RenderOnce for InputSelect {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let layer = self.open.bind(&self.id, window, cx);
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let anchorage = anchorage(&self.id, window, cx);
        let items = ordered(self.items);
        let selected = self
            .value
            .as_ref()
            .and_then(|value| items.iter().position(|item| item.value == *value));
        let placeholder = self
            .options
            .placeholder
            .clone()
            .unwrap_or_else(|| cx.text(Text::SelectPlaceholder));
        let face = match selected {
            Some(index) => selected_face(&items[index], self.render_value.as_ref(), cx),
            None => Face::Placeholder(placeholder.clone()),
        };
        let frozen = self.options.disabled || self.options.locked;
        let items = Rc::new(items);
        let enabled: Rc<Vec<bool>> = Rc::new(items.iter().map(|item| !item.disabled).collect());
        let panel = (layer.is_open(cx) && !frozen).then(|| {
            let panel_focus = window
                .use_keyed_state((self.id.clone(), "panel-focus"), cx, |_, cx| {
                    cx.focus_handle()
                })
                .read(cx)
                .clone();
            let start = selected
                .filter(|&index| enabled[index] && layer.opened_by_user(cx))
                .or_else(|| enabled.iter().position(|&is_enabled| is_enabled))
                .unwrap_or(0);
            let nav =
                window.use_keyed_state((self.id.clone(), "nav"), cx, |_, _| Nav { active: start });
            let active = nav.read(cx).active.min(items.len().saturating_sub(1));
            let show_focus =
                panel_focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
            let on_change = self.on_value_change.clone();
            let choose = {
                let (layer, items, current) = (layer.clone(), items.clone(), self.value.clone());

                Rc::new(move |index: usize, window: &mut Window, cx: &mut App| {
                    let Some(item) = items.get(index).filter(|item| !item.disabled) else {
                        return;
                    };

                    layer.set(false, window, cx);

                    if let Some(on_change) = on_change
                        .as_ref()
                        .filter(|_| current.as_ref() != Some(&item.value))
                    {
                        on_change(&item.value, window, cx);
                    }
                })
            };
            let hover: PickHandler = {
                let nav = nav.clone();

                Rc::new(move |index, _, cx| {
                    nav.update(cx, |nav, cx| {
                        nav.active = index;
                        cx.notify();
                    })
                })
            };
            let rows = items
                .iter()
                .enumerate()
                .map(|(index, item)| ListItem {
                    selected: selected == Some(index),
                    trailing: (selected == Some(index)).then_some(IconName::Check),
                    ..ListItem::option(item, self.render_option.clone())
                })
                .collect();
            let body = list(
                ListView {
                    active: Some(active),
                    id: (self.id.clone(), "list").into(),
                    items: Rc::new(rows),
                    on_hover: hover,
                    on_pick: choose.clone(),
                    scroll: list_scroll(&self.id, window, cx),
                    show_focus,
                },
                cx,
            );
            let keys_layer = layer.clone();
            let keys_enabled = enabled.clone();
            let element = panel_box(&anchorage, &layer, cx)
                .id((self.id.clone(), "panel"))
                .track_focus(&panel_focus)
                .on_key_down(move |event, window, cx| {
                    let key = event.keystroke.key.as_str();
                    let current = nav.read(cx).active;

                    match key {
                        "enter" | "space" => choose(current, window, cx),
                        "tab" => {
                            keys_layer.set(false, window, cx);
                            return;
                        }
                        _ => {
                            let Some(movement) = Move::of(key, roving::Arrows::Vertical) else {
                                return;
                            };

                            if let Some(target) =
                                roving::target(movement, current, &keys_enabled, 1)
                            {
                                nav.update(cx, |nav, cx| {
                                    nav.active = target;
                                    cx.notify();
                                });
                            }
                        }
                    }

                    cx.stop_propagation();
                })
                .child(body)
                .into_any_element();

            Panel {
                element,
                focus: Some(panel_focus),
                start: None,
            }
        });

        Picker {
            anchorage,
            aria_label: self
                .options
                .label
                .clone()
                .or(self.options.aria_label.clone())
                .unwrap_or(placeholder),
            clear: None,
            face,
            focus,
            icon: IconName::ArrowDropDown,
            id: self.id,
            layer,
            open_keys: &["enter", "space", "down", "up"],
            options: self.options,
            panel,
        }
        .render(window, cx)
    }
}
