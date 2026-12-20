use super::icon::Icon;
use crate::core::lists::{PageSlot, page_list};
use crate::icon_name::IconName;
use crate::shared::{focus_ring, raised, raised_ring};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, CursorStyle, ElementId, FontWeight, IntoElement, RenderOnce, Role, SharedString, Window,
    div, prelude::*, px,
};
use std::rc::Rc;

type PageHandler = Rc<dyn Fn(usize, &mut Window, &mut App)>;

/// Joined page buttons with previous and next. Long ranges collapse with an ellipsis.
/// Put it under the table it controls, aligned right.
#[derive(IntoElement)]
pub struct Pagination {
    id: ElementId,
    label: Option<SharedString>,
    next_label: Option<SharedString>,
    on_page_change: Option<PageHandler>,
    page: usize,
    page_count: usize,
    previous_label: Option<SharedString>,
}

impl Pagination {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            label: None,
            next_label: None,
            on_page_change: None,
            page: 1,
            page_count: 1,
            previous_label: None,
        }
    }

    /// Names the navigation for screen readers. Default "Pagination".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Name of the next button for screen readers. Default "Next page".
    pub fn next_label(mut self, label: impl Into<SharedString>) -> Self {
        self.next_label = Some(label.into());
        self
    }

    pub fn on_page_change(
        mut self,
        handler: impl Fn(usize, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_page_change = Some(Rc::new(handler));
        self
    }

    /// Sets the current page, counted from 1.
    pub fn page(mut self, page: usize) -> Self {
        self.page = page;
        self
    }

    pub fn page_count(mut self, page_count: usize) -> Self {
        self.page_count = page_count;
        self
    }

    /// Name of the previous button for screen readers. Default "Previous page".
    pub fn previous_label(mut self, label: impl Into<SharedString>) -> Self {
        self.previous_label = Some(label.into());
        self
    }
}

impl RenderOnce for Pagination {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let count = self.page_count.max(1);
        let page = self.page.clamp(1, count);
        let goto = |target: usize| -> Option<Rc<dyn Fn(&mut Window, &mut App)>> {
            let handler = self.on_page_change.clone()?;

            (target != page).then(|| {
                Rc::new(move |window: &mut Window, cx: &mut App| handler(target, window, cx))
                    as Rc<dyn Fn(&mut Window, &mut App)>
            })
        };
        let previous = self
            .previous_label
            .clone()
            .unwrap_or_else(|| cx.text(Text::PaginationPrevious));
        let next = self
            .next_label
            .clone()
            .unwrap_or_else(|| cx.text(Text::PaginationNext));
        let name = self
            .label
            .clone()
            .unwrap_or_else(|| cx.text(Text::PaginationLabel));
        let id = |part: String| (self.id.clone(), part);

        let mut cells = vec![
            cell(
                id("previous".into()),
                Cell {
                    content: Content::Icon(IconName::ArrowLeft),
                    disabled: page <= 1,
                    is_current: false,
                    name: previous,
                    on_click: goto(page.saturating_sub(1)),
                },
                window,
                cx,
            )
            .into_any_element(),
        ];

        for (index, slot) in page_list(page, count).into_iter().enumerate() {
            cells.push(match slot {
                PageSlot::Page(number) => cell(
                    id(format!("page-{number}")),
                    Cell {
                        content: Content::Number(number),
                        disabled: false,
                        is_current: number == page,
                        name: number.to_string().into(),
                        on_click: goto(number),
                    },
                    window,
                    cx,
                )
                .into_any_element(),
                PageSlot::Gap => gap(id(format!("gap-{index}")), cx).into_any_element(),
            });
        }

        cells.push(
            cell(
                id("next".into()),
                Cell {
                    content: Content::Icon(IconName::ArrowRight),
                    disabled: page >= count,
                    is_current: false,
                    name: next,
                    on_click: goto(page + 1),
                },
                window,
                cx,
            )
            .into_any_element(),
        );

        div()
            .id(self.id)
            .role(Role::Navigation)
            .aria_label(name)
            .flex()
            .flex_none()
            .children(cells)
    }
}

enum Content {
    Icon(IconName),
    Number(usize),
}

struct Cell {
    content: Content,
    disabled: bool,
    is_current: bool,
    name: SharedString,
    on_click: Option<Rc<dyn Fn(&mut Window, &mut App)>>,
}

/// Returns a button of the row. Each one but the first shares its left border with the one before.
fn cell(
    id: (ElementId, String),
    cell: Cell,
    window: &mut Window,
    cx: &mut App,
) -> impl IntoElement {
    let focus = window
        .use_keyed_state(id.clone(), cx, |_, cx| cx.focus_handle())
        .read(cx)
        .clone();
    let theme = cx.theme();
    let (colors, density) = (&theme.colors, theme.density);
    let height = density.control_height();
    let shows_focus =
        !cell.disabled && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
    let (fill, border, ink) = if cell.is_current {
        (colors.primary, colors.primary, colors.on_primary)
    } else {
        (colors.bg, colors.line_strong, colors.ink)
    };
    let (hover, active) = if cell.is_current {
        (colors.primary_hover, colors.primary_hover)
    } else {
        (colors.surface_hover, colors.surface_pressed)
    };
    let is_first = matches!(&cell.content, Content::Icon(IconName::ArrowLeft));

    div()
        .id(id)
        .role(Role::Button)
        .aria_label(cell.name)
        .relative()
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .gap(tokens::SPACE_2)
        .h(height)
        .when(matches!(cell.content, Content::Icon(_)), |button| {
            button.w(height)
        })
        .when(matches!(cell.content, Content::Number(_)), |button| {
            button.min_w(height).px(px(8.0))
        })
        .when(!is_first, |button| button.ml(px(-1.0)))
        .border_1()
        .border_color(border)
        .bg(fill)
        .text_color(ink)
        .font_family(tokens::FONT_SANS)
        .font_weight(FontWeight::MEDIUM)
        .text_size(density.text_size())
        .line_height(density.text_size())
        .when(!cell.disabled, |button| {
            button
                .track_focus(&focus.tab_stop(true))
                .cursor_pointer()
                .hover(move |style| style.bg(hover))
                .active(move |style| style.bg(active))
                .when_some(cell.on_click, |button, handler| {
                    button.on_click(move |_, window, cx| handler(window, cx))
                })
        })
        .when(cell.disabled, |button| {
            button
                .opacity(0.45)
                .cursor(CursorStyle::OperationNotAllowed)
        })
        .map(|button| match cell.content {
            Content::Icon(icon) => button.child(Icon::new(icon)),
            Content::Number(number) => button.child(number.to_string()),
        })
        .when(cell.is_current, |button| {
            button.child(raised(
                div()
                    .absolute()
                    .inset(px(-1.0))
                    .border_1()
                    .border_color(colors.primary),
            ))
        })
        .when(shows_focus, |button| {
            button.child(raised_ring(focus_ring(px(1.0), cx)))
        })
}

/// The ellipsis where pages are left out. It looks like a button and does nothing.
fn gap(id: (ElementId, String), cx: &App) -> impl IntoElement {
    let theme = cx.theme();
    let (colors, density) = (&theme.colors, theme.density);

    div()
        .id(id)
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .h(density.control_height())
        .min_w(density.control_height())
        .px(px(8.0))
        .ml(px(-1.0))
        .border_1()
        .border_color(colors.line_strong)
        .bg(colors.bg)
        .text_color(colors.ink_subtle)
        .font_family(tokens::FONT_SANS)
        .font_weight(FontWeight::MEDIUM)
        .text_size(density.text_size())
        .line_height(density.text_size())
        .child("\u{2026}")
}
