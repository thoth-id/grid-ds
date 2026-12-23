use super::ActionTone;
use super::icon::{Icon, IconSource};
use crate::icon_name::IconName;
use crate::shared::{Fade, cell_ring, scrollbar};
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ClickEvent, Edges, ElementId, FontWeight, IntoElement, ListAlignment,
    ListState, ParentElement, Pixels, RenderOnce, Role, SharedString, Window, div, list,
    prelude::*, px,
};
use gpui_base::ScrollbarAxis;
use std::rc::Rc;

type ClickHandler = Rc<dyn Fn(&ClickEvent, &mut Window, &mut App)>;
type RowFn = Rc<dyn Fn(usize, &mut Window, &mut App) -> ListRow>;

/// What replaces the leading icon of a row: an avatar, a thumbnail.
#[derive(Default)]
pub struct ListLeading {
    children: Vec<AnyElement>,
}

/// What follows the text of a row: a badge, a value. Do not put buttons here when the row can be
/// clicked: use [`ListActions`].
#[derive(Default)]
pub struct ListTrailing {
    children: Vec<AnyElement>,
}

/// Buttons at the end of a row, next to the row and not inside it, so a click on one does not
/// trigger the row. They are always visible. Tab goes to the row, then to each of them.
#[derive(Default)]
pub struct ListActions {
    children: Vec<AnyElement>,
}

macro_rules! row_part {
    ($name:ident, $part:ident) => {
        impl $name {
            pub fn new() -> Self {
                Self::default()
            }
        }

        impl ParentElement for $name {
            fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
                self.children.extend(elements);
            }
        }

        impl From<$name> for ListPart {
            fn from(part: $name) -> Self {
                Self(Part::$part(part.children))
            }
        }
    };
}

enum Part {
    Leading(Vec<AnyElement>),
    Trailing(Vec<AnyElement>),
    Actions(Vec<AnyElement>),
}

/// A part of a [`ListRow`], made with [`ListLeading`], [`ListTrailing`] or [`ListActions`].
pub struct ListPart(Part);

row_part!(ListLeading, Leading);
row_part!(ListTrailing, Trailing);
row_part!(ListActions, Actions);

/// A row of a [`List`]: a title, a description and parts. It becomes a button, or a link with
/// `href`, when it can be clicked.
#[derive(IntoElement)]
pub struct ListRow {
    id: ElementId,
    actions: Vec<AnyElement>,
    chevron: bool,
    description: Option<SharedString>,
    href: Option<SharedString>,
    icon: Option<IconSource>,
    leading: Vec<AnyElement>,
    muted: bool,
    on_click: Option<ClickHandler>,
    title: SharedString,
    tone: ActionTone,
    trailing: Vec<AnyElement>,
    wrap: bool,
}

impl ListRow {
    pub fn new(id: impl Into<ElementId>, title: impl Into<SharedString>) -> Self {
        Self {
            id: id.into(),
            actions: Vec::new(),
            chevron: false,
            description: None,
            href: None,
            icon: None,
            leading: Vec::new(),
            muted: false,
            on_click: None,
            title: title.into(),
            tone: ActionTone::default(),
            trailing: Vec::new(),
            wrap: false,
        }
    }

    /// Sets a `chevron_right` after the trailing part, for rows that open something.
    pub fn chevron(mut self, chevron: bool) -> Self {
        self.chevron = chevron;
        self
    }

    /// Sets a [`ListLeading`], [`ListTrailing`] or [`ListActions`].
    pub fn child(mut self, part: impl Into<ListPart>) -> Self {
        match part.into().0 {
            Part::Leading(children) => self.leading = children,
            Part::Trailing(children) => self.trailing = children,
            Part::Actions(children) => self.actions = children,
        }
        self
    }

    pub fn description(mut self, description: impl Into<SharedString>) -> Self {
        self.description = Some(description.into());
        self
    }

    /// Opens the address in the browser on click.
    pub fn href(mut self, href: impl Into<SharedString>) -> Self {
        self.href = Some(href.into());
        self
    }

    /// Sets a leading icon in muted ink. A [`ListLeading`] wins over it.
    pub fn icon(mut self, icon: impl Into<IconSource>) -> Self {
        self.icon = Some(icon.into());
        self
    }

    /// Title and description in subtle ink, for a row that is not available. It does not disable
    /// the row: say why in the description.
    pub fn muted(mut self, muted: bool) -> Self {
        self.muted = muted;
        self
    }

    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_click = Some(Rc::new(handler));
        self
    }

    /// `Danger` colours the title, icon and chevron, for rows that destroy data.
    pub fn tone(mut self, tone: ActionTone) -> Self {
        self.tone = tone;
        self
    }

    fn wrap(mut self, wrap: bool) -> Self {
        self.wrap = wrap;
        self
    }
}

impl RenderOnce for ListRow {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let focus = window
            .use_keyed_state((self.id.clone(), "focus"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let fade = Fade::new((self.id.clone(), "fade"), window, cx);
        let has_icon = self.leading.is_empty() && self.icon.is_some();
        let icon = self
            .icon
            .as_ref()
            .filter(|_| has_icon)
            .map(|icon| icon.render(px(16.0), cx));
        let theme = cx.theme();
        let (colors, density) = (&theme.colors, theme.density);
        let is_action = self.on_click.is_some() || self.href.is_some();
        let (title_color, lead_color) = match (self.tone, self.muted) {
            (ActionTone::Danger, _) => (colors.danger, colors.danger),
            (_, true) => (colors.ink_subtle, colors.ink_muted),
            _ => (colors.ink, colors.ink_muted),
        };
        let description_color = if self.muted {
            colors.ink_subtle
        } else {
            colors.ink_muted
        };
        let shows_focus =
            is_action && focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);
        let has_actions = !self.actions.is_empty();
        let hover = colors.surface_hover;
        let on_click = self.on_click;
        let href = self.href;
        let leading = if self.leading.is_empty() {
            icon.into_iter().collect()
        } else {
            self.leading
        };

        let body = div()
            .id((self.id.clone(), "row"))
            .relative()
            .flex()
            .flex_1()
            .items_center()
            .gap(tokens::SPACE_3)
            .min_w_0()
            .min_h(density.control_height())
            .px(tokens::SPACE_4)
            .py(px(10.0))
            .bg(colors.bg)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(density.text_size())
            .line_height(px(20.0))
            .when(is_action, |row| {
                fade.track(row)
                    .role(if href.is_some() {
                        Role::Link
                    } else {
                        Role::Button
                    })
                    .aria_label(self.title.clone())
                    .track_focus(&focus.tab_stop(true))
                    .cursor_pointer()
                    .bg(fade.color([colors.bg, hover, hover]))
                    .on_click(move |event, window, cx| {
                        if let Some(handler) = &on_click {
                            handler(event, window, cx);
                        }

                        if let Some(href) = &href {
                            cx.open_url(href);
                        }
                    })
            })
            .when(!leading.is_empty(), |row| {
                row.child(
                    div()
                        .flex()
                        .flex_none()
                        .items_center()
                        .when(has_icon, |slot| slot.justify_center().w(px(20.0)))
                        .text_color(lead_color)
                        .children(leading),
                )
            })
            .child(
                div()
                    .flex()
                    .flex_1()
                    .flex_col()
                    .min_w_0()
                    .child(
                        div()
                            .flex_none()
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(title_color)
                            .child(self.title.clone()),
                    )
                    .children(self.description.map(|description| {
                        div()
                            .text_color(description_color)
                            .text_size(px(13.0))
                            .line_height(px(18.0))
                            .when(!self.wrap, |text| text.truncate())
                            // GPUI sums the width of each character without kerning and counts the
                            // space after a word, so it breaks lines CSS keeps whole.
                            .when(self.wrap, |text| text.mr(px(-4.0)))
                            .child(description)
                    })),
            )
            .when(!self.trailing.is_empty(), |row| {
                row.child(
                    div()
                        .flex()
                        .flex_none()
                        .items_center()
                        .text_color(colors.ink_muted)
                        .children(self.trailing),
                )
            })
            .when(self.chevron, |row| {
                row.child(
                    div()
                        .flex()
                        .flex_none()
                        .items_center()
                        .text_color(if self.tone == ActionTone::Danger {
                            colors.danger
                        } else {
                            colors.ink_muted
                        })
                        .child(Icon::new(IconName::ChevronRight)),
                )
            })
            .when(shows_focus, |row| {
                row.child(cell_ring(
                    // The row has no side lines, its own bottom line is outside this box.
                    Edges {
                        top: true,
                        right: false,
                        bottom: true,
                        left: false,
                    },
                    cx,
                ))
            });

        div()
            .id((self.id.clone(), "item"))
            .role(Role::ListItem)
            .flex()
            .w_full()
            .border_b_1()
            .border_color(colors.line)
            .bg(colors.bg)
            .child(body)
            .when(has_actions, |row| {
                row.child(
                    div()
                        .flex()
                        .flex_none()
                        .items_center()
                        .gap(tokens::SPACE_1)
                        .pr(tokens::SPACE_4)
                        .children(self.actions),
                )
            })
    }
}

/// Full-width rows split by `line`, each with a title, a description and leading and trailing
/// parts. Use it for people, settings and mobile screens. Use `Table` when people compare values
/// across rows.
///
/// For thousands of rows, give `rows` the count and a function that builds one row: only the
/// ones in view are built.
#[derive(IntoElement)]
pub struct List {
    id: ElementId,
    height: Pixels,
    label: Option<SharedString>,
    rows: Vec<ListRow>,
    virtual_rows: Option<(usize, RowFn)>,
    wrap: bool,
}

impl List {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            height: px(400.0),
            label: None,
            rows: Vec::new(),
            virtual_rows: None,
            wrap: false,
        }
    }

    pub fn child(mut self, row: ListRow) -> Self {
        self.rows.push(row);
        self
    }

    pub fn children(mut self, rows: impl IntoIterator<Item = ListRow>) -> Self {
        self.rows.extend(rows);
        self
    }

    /// Sets the height of a list made with `rows`, which scrolls. Default 400px.
    pub fn height(mut self, height: Pixels) -> Self {
        self.height = height;
        self
    }

    /// Names the list for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Builds only the rows in view, for `count` rows that scroll inside `height`. Give the rows
    /// ids that follow their index.
    pub fn rows(
        mut self,
        count: usize,
        row: impl Fn(usize, &mut Window, &mut App) -> ListRow + 'static,
    ) -> Self {
        self.virtual_rows = Some((count, Rc::new(row)));
        self
    }

    /// Descriptions wrap onto several lines instead of ending with an ellipsis.
    pub fn wrap(mut self, wrap: bool) -> Self {
        self.wrap = wrap;
        self
    }
}

impl RenderOnce for List {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = &cx.theme().colors;
        let wrap = self.wrap;
        let root = div()
            .id(self.id.clone())
            .role(Role::List)
            .when_some(self.label, |list, label| list.aria_label(label))
            .border_t_1()
            .border_color(colors.line);

        let Some((count, row)) = self.virtual_rows else {
            return root
                .children(self.rows.into_iter().map(|row| row.wrap(wrap)))
                .into_any_element();
        };

        let state = window
            .use_keyed_state((self.id.clone(), "list"), cx, |_, _| {
                ListState::new(count, ListAlignment::Top, px(240.0))
                    .with_uniform_item_height(px(37.0))
            })
            .read(cx)
            .clone();
        let known = state.item_count();

        if count > known {
            state.splice(known..known, count - known);
        } else if count < known {
            state.splice(count..known, 0);
        }

        let scroll = scrollbar(&state, ScrollbarAxis::Vertical, cx);

        root.relative()
            .h(self.height)
            .child(
                list(state, move |index, window, cx| {
                    row(index, window, cx).wrap(wrap).into_any_element()
                })
                .size_full(),
            )
            .child(scroll)
            .into_any_element()
    }
}
