use crate::shared::caret;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, CursorStyle, ElementId, FontWeight, IntoElement, RenderOnce, SharedString,
    Window, div, prelude::*,
};
use gpui_base::{AccordionHeader, AccordionItem as Section, AccordionPanel, AccordionTrigger};
use std::rc::Rc;

type ChangeHandler = Rc<dyn Fn(&[SharedString], &mut Window, &mut App)>;

pub struct AccordionItem {
    content: AnyElement,
    disabled: bool,
    title: SharedString,
    value: SharedString,
}

impl AccordionItem {
    pub fn new(
        value: impl Into<SharedString>,
        title: impl Into<SharedString>,
        content: impl IntoElement,
    ) -> Self {
        Self {
            content: content.into_any_element(),
            disabled: false,
            title: title.into(),
            value: value.into(),
        }
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// A stack of sections that open and close, split by lines. One section can also stand alone.
/// Do not hide what most people need.
#[derive(IntoElement)]
pub struct Accordion {
    id: ElementId,
    items: Vec<AccordionItem>,
    multiple: bool,
    on_value_change: Option<ChangeHandler>,
    value: Vec<SharedString>,
}

impl Accordion {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            items: Vec::new(),
            multiple: false,
            on_value_change: None,
            value: Vec::new(),
        }
    }

    pub fn items(mut self, items: impl IntoIterator<Item = AccordionItem>) -> Self {
        self.items.extend(items);
        self
    }

    /// Lets several sections stay open. By default opening one closes the others.
    pub fn multiple(mut self, multiple: bool) -> Self {
        self.multiple = multiple;
        self
    }

    /// Gets every section that is open, in the order they were opened.
    pub fn on_value_change(
        mut self,
        handler: impl Fn(&[SharedString], &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_value_change = Some(Rc::new(handler));
        self
    }

    /// The sections that are open.
    pub fn value(mut self, value: impl IntoIterator<Item = impl Into<SharedString>>) -> Self {
        self.value = value.into_iter().map(Into::into).collect();
        self
    }
}

impl RenderOnce for Accordion {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let sections: Vec<_> = self
            .items
            .into_iter()
            .enumerate()
            .map(|(index, item)| {
                let id = (self.id.clone(), index.to_string());
                let focus = window
                    .use_keyed_state(id.clone(), cx, |_, cx| cx.focus_handle())
                    .read(cx)
                    .clone();
                let theme = cx.theme();
                let (colors, density) = (&theme.colors, theme.density);
                let is_open = self.value.contains(&item.value);
                let shows_focus =
                    !item.disabled && focus.is_focused(window) && window.last_input_was_keyboard();
                let on_change = self.on_value_change.clone();
                let (current, multiple, value) = (self.value.clone(), self.multiple, item.value);
                let hover = colors.surface_hover;

                let trigger = AccordionTrigger::new(id.clone())
                    .open(is_open)
                    .disabled(item.disabled)
                    .when(!item.disabled, |trigger| {
                        trigger.track_focus(&focus.tab_stop(true))
                    })
                    .on_change(move |open, _, window, cx| {
                        let mut values = if multiple { current.clone() } else { Vec::new() };

                        if open {
                            values.push(value.clone());
                        } else {
                            values.retain(|item| item != &value);
                        }

                        if let Some(handler) = &on_change {
                            handler(&values, window, cx);
                        }
                    })
                    .relative()
                    .flex()
                    .items_center()
                    .justify_between()
                    .gap(tokens::SPACE_3)
                    .w_full()
                    .min_h(density.control_height())
                    .px(tokens::SPACE_4)
                    .py(tokens::SPACE_3)
                    .bg(colors.bg)
                    .text_color(colors.ink)
                    .font_family(tokens::FONT_SANS)
                    .font_weight(FontWeight::MEDIUM)
                    .text_size(density.text_size())
                    .line_height(density.line_height())
                    .when(!item.disabled, |trigger| {
                        trigger.cursor_pointer().hover(move |style| style.bg(hover))
                    })
                    .when(item.disabled, |trigger| {
                        trigger
                            .opacity(0.45)
                            .cursor(CursorStyle::OperationNotAllowed)
                    })
                    .child(item.title)
                    .child(caret(is_open, colors.ink_muted))
                    .when(shows_focus, |trigger| {
                        trigger.child(
                            div()
                                .absolute()
                                .inset_0()
                                .border_2()
                                .border_color(colors.focus),
                        )
                    });

                Section::new()
                    .open(is_open)
                    .disabled(item.disabled)
                    .when(index > 0, |section| {
                        section.border_t_1().border_color(colors.line)
                    })
                    .header(AccordionHeader::new(trigger))
                    .panel(
                        AccordionPanel::new()
                            .open(is_open)
                            .id((self.id.clone(), format!("panel-{index}")))
                            .px(tokens::SPACE_4)
                            .pb(tokens::SPACE_4)
                            .text_color(colors.ink_muted)
                            .font_family(tokens::FONT_SANS)
                            .text_size(density.text_size())
                            .line_height(density.line_height())
                            .child(item.content),
                    )
            })
            .collect();

        gpui_base::Accordion::new(self.id)
            .border_1()
            .border_color(cx.theme().colors.line)
            .children(sections)
    }
}
