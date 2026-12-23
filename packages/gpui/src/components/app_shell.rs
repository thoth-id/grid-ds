use super::breadcrumb::{Breadcrumb, BreadcrumbItem};
use super::button::ButtonVariant;
use super::dialog::{Dialog, DialogHeader, DialogSide, DialogTitle};
use super::icon_button::IconButton;
use super::sidebar::{Sidebar, SidebarFooter, SidebarHeader, SidebarSection};
use crate::icon_name::IconName;
use crate::shared::{focus_ring, scrollbar};
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    AnyElement, App, ElementId, IntoElement, ParentElement, Pixels, RenderOnce, Role, ScrollHandle,
    SharedString, Window, div, prelude::*, px,
};
use gpui_base::ScrollbarAxis;
use std::rc::Rc;

type CollapseHandler = Rc<dyn Fn(&bool, &mut Window, &mut App)>;

macro_rules! shell_part {
    ($(#[$doc:meta])* $name:ident, $part:ident) => {
        $(#[$doc])*
        #[derive(Default)]
        pub struct $name {
            children: Vec<AnyElement>,
        }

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

        impl From<$name> for AppShellPart {
            fn from(part: $name) -> Self {
                Self(Part::$part(part.children))
            }
        }
    };
}

shell_part!(
    /// The top of the sidebar: the name of the app.
    AppShellHeader,
    Header
);
shell_part!(
    /// The bottom of the sidebar: the signed-in user.
    AppShellFooter,
    Footer
);
shell_part!(
    /// A field in the top bar, such as a search input. It is 360px wide, anchored to the right, and
    /// shrinks to 160px before the breadcrumb is cut.
    AppShellSearch,
    Search
);
shell_part!(
    /// Buttons at the right end of the top bar.
    AppShellActions,
    Actions
);
shell_part!(
    /// The page. It scrolls while the sidebar and the top bar stay in place.
    AppShellContent,
    Content
);
shell_part!(
    /// The bottom navigation of phone mode: the app's own [`TabBar`](super::tab_bar::TabBar), with
    /// its items, value and callback.
    AppShellTabBar,
    TabBar
);

/// A column beside the content, with its own scroll and a left border. Under the aside breakpoint
/// it stacks under the content and both scroll together.
#[derive(Default)]
pub struct AppShellAside {
    children: Vec<AnyElement>,
    label: Option<SharedString>,
    width: Option<Pixels>,
}

impl AppShellAside {
    pub fn new() -> Self {
        Self::default()
    }

    /// Names the side panel for screen readers. Default "Side panel".
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// Default 320px.
    pub fn width(mut self, width: Pixels) -> Self {
        self.width = Some(width);
        self
    }
}

impl ParentElement for AppShellAside {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl From<AppShellAside> for AppShellPart {
    fn from(part: AppShellAside) -> Self {
        Self(Part::Aside(part))
    }
}

enum Part {
    Header(Vec<AnyElement>),
    Footer(Vec<AnyElement>),
    Search(Vec<AnyElement>),
    Actions(Vec<AnyElement>),
    Content(Vec<AnyElement>),
    TabBar(Vec<AnyElement>),
    Aside(AppShellAside),
}

/// A part of an [`AppShell`], made with [`AppShellHeader`], [`AppShellFooter`], [`AppShellSearch`],
/// [`AppShellActions`], [`AppShellContent`], [`AppShellAside`] or [`AppShellTabBar`].
pub struct AppShellPart(Part);

/// The frame of a desktop app: a [`Sidebar`] on the left, a top bar, a scrolling page and an
/// optional side column. It fills its parent.
///
/// Under `breakpoint` (default 800px, the width of the window) it is in phone mode. With an
/// [`AppShellTabBar`] the sidebar and the menu button go away and the tab bar sits at the bottom.
/// Without one, the sidebar moves into a left sheet that a menu button opens. The first element is
/// a "Skip to content" link, visible only while it has keyboard focus.
///
/// Each part goes to its own place, whatever the order, and only the last of each kind counts. The
/// app owns which sidebar item is active.
#[derive(IntoElement)]
pub struct AppShell {
    id: ElementId,
    actions: Vec<AnyElement>,
    aside: Option<AppShellAside>,
    aside_breakpoint: Pixels,
    breadcrumb: Vec<BreadcrumbItem>,
    breakpoint: Pixels,
    collapsed: Option<bool>,
    content: Vec<AnyElement>,
    default_collapsed: bool,
    footer: Vec<AnyElement>,
    header: Vec<AnyElement>,
    height: Option<Pixels>,
    label: Option<SharedString>,
    menu_title: Option<SharedString>,
    on_collapsed_change: Option<CollapseHandler>,
    search: Vec<AnyElement>,
    sections: Vec<SidebarSection>,
    show_collapse_toggle: bool,
    tab_bar: Vec<AnyElement>,
}

impl AppShell {
    pub fn new(id: impl Into<ElementId>) -> Self {
        Self {
            id: id.into(),
            actions: Vec::new(),
            aside: None,
            aside_breakpoint: px(1200.0),
            breadcrumb: Vec::new(),
            breakpoint: px(800.0),
            collapsed: None,
            content: Vec::new(),
            default_collapsed: false,
            footer: Vec::new(),
            header: Vec::new(),
            height: None,
            label: None,
            menu_title: None,
            on_collapsed_change: None,
            search: Vec::new(),
            sections: Vec::new(),
            show_collapse_toggle: false,
            tab_bar: Vec::new(),
        }
    }

    /// The sidebar as an icon-only rail, controlled. The sidebar of the phone menu is never
    /// collapsed.
    pub fn collapsed(mut self, collapsed: bool) -> Self {
        self.collapsed = Some(collapsed);
        self
    }

    pub fn default_collapsed(mut self, collapsed: bool) -> Self {
        self.default_collapsed = collapsed;
        self
    }

    /// Runs when the toggle asks to collapse or expand.
    pub fn on_collapsed_change(
        mut self,
        handler: impl Fn(&bool, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.on_collapsed_change = Some(Rc::new(handler));
        self
    }

    /// Draws the button that collapses and expands the sidebar.
    pub fn show_collapse_toggle(mut self, show: bool) -> Self {
        self.show_collapse_toggle = show;
        self
    }

    /// Sets the window width under which the aside stacks under the content. Default 1200px.
    pub fn aside_breakpoint(mut self, width: Pixels) -> Self {
        self.aside_breakpoint = width;
        self
    }

    /// Sets the path in the top bar, hidden in phone mode.
    pub fn breadcrumb(mut self, items: impl IntoIterator<Item = BreadcrumbItem>) -> Self {
        self.breadcrumb.extend(items);
        self
    }

    /// The window width under which the shell is in phone mode. Default 800px.
    pub fn breakpoint(mut self, width: Pixels) -> Self {
        self.breakpoint = width;
        self
    }

    /// Any of the parts.
    pub fn child(mut self, part: impl Into<AppShellPart>) -> Self {
        match part.into().0 {
            Part::Header(children) => self.header = children,
            Part::Footer(children) => self.footer = children,
            Part::Search(children) => self.search = children,
            Part::Actions(children) => self.actions = children,
            Part::Content(children) => self.content = children,
            Part::TabBar(children) => self.tab_bar = children,
            Part::Aside(aside) => self.aside = Some(aside),
        }
        self
    }

    /// Default: fills the height of the parent.
    pub fn height(mut self, height: Pixels) -> Self {
        self.height = Some(height);
        self
    }

    /// Names the sidebar navigation for screen readers.
    pub fn label(mut self, label: impl Into<SharedString>) -> Self {
        self.label = Some(label.into());
        self
    }

    /// The title of the sheet that holds the sidebar in phone mode. Default "Menu".
    pub fn menu_title(mut self, menu_title: impl Into<SharedString>) -> Self {
        self.menu_title = Some(menu_title.into());
        self
    }

    pub fn sections(mut self, sections: impl IntoIterator<Item = SidebarSection>) -> Self {
        self.sections.extend(sections);
        self
    }
}

impl RenderOnce for AppShell {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let width = window.viewport_size().width;
        let is_narrow = width <= self.breakpoint;
        let has_tabs = !self.tab_bar.is_empty();
        let has_aside = self.aside.is_some();
        let is_stacked = has_aside && width <= self.aside_breakpoint;
        let main_focus = window
            .use_keyed_state((self.id.clone(), "main"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let skip_focus = window
            .use_keyed_state((self.id.clone(), "skip"), cx, |_, cx| cx.focus_handle())
            .read(cx)
            .clone();
        let content_scroll = window
            .use_keyed_state((self.id.clone(), "scroll"), cx, |_, _| ScrollHandle::new())
            .read(cx)
            .clone();
        let aside_scroll = window
            .use_keyed_state((self.id.clone(), "aside-scroll"), cx, |_, _| {
                ScrollHandle::new()
            })
            .read(cx)
            .clone();
        let menu = window
            .use_keyed_state((self.id.clone(), "menu"), cx, |_, cx| {
                crate::OpenHandle::new(cx)
            })
            .read(cx)
            .clone();

        if !is_narrow && menu.is_open(cx) {
            menu.close(window, cx);
        }

        // Kept here: the sidebar is not drawn in phone mode, which would drop its own state.
        let own = window.use_keyed_state((self.id.clone(), "collapsed"), cx, |_, _| {
            self.default_collapsed
        });
        let collapsed = self.collapsed.unwrap_or(*own.read(cx));
        let theme = cx.theme();
        let colors = &theme.colors;
        let skip_text = cx.text(Text::AppShellSkip);
        let menu_title = self
            .menu_title
            .unwrap_or_else(|| cx.text(Text::AppShellMenu));
        let aside_label = self
            .aside
            .as_ref()
            .and_then(|aside| aside.label.clone())
            .unwrap_or_else(|| cx.text(Text::AppShellAside));
        let shows_skip = skip_focus.is_focused(window) && crate::shared::keyboard_focus(window, cx);

        let mut sidebar = Sidebar::new((self.id.clone(), "sidebar")).sections(self.sections);

        if let Some(label) = self.label {
            sidebar = sidebar.label(label);
        }

        if !self.header.is_empty() {
            sidebar = sidebar.child(SidebarHeader::new().children(self.header));
        }

        if !self.footer.is_empty() {
            sidebar = sidebar.child(SidebarFooter::new().children(self.footer));
        }

        let head_height = theme.density.control_height() + tokens::SPACE_4 + px(1.0);
        let (side_sidebar, sheet_sidebar) = if is_narrow {
            (None, (!has_tabs).then_some(sidebar))
        } else {
            let on_change = self.on_collapsed_change;
            let side = sidebar
                .head_height(head_height)
                .collapsed(collapsed)
                .show_collapse_toggle(self.show_collapse_toggle)
                .on_collapsed_change(move |next, window, cx| {
                    let next = *next;

                    own.update(cx, |own, cx| {
                        *own = next;
                        cx.notify();
                    });

                    if let Some(on_change) = &on_change {
                        on_change(&next, window, cx);
                    }
                });

            (Some(side), None)
        };

        let skip = div()
            .id((self.id.clone(), "skip"))
            .role(Role::Link)
            .aria_label(skip_text.clone())
            .absolute()
            .top_0()
            .left_0()
            .overflow_hidden()
            .when(!shows_skip, |skip| skip.size(px(1.0)))
            .when(shows_skip, |skip| {
                skip.px(tokens::SPACE_4)
                    .py(tokens::SPACE_2)
                    .border_1()
                    .border_color(colors.line)
                    .bg(colors.bg)
                    .text_color(colors.ink)
                    .child(skip_text)
                    .child(focus_ring(px(1.0), cx))
            })
            .track_focus(&skip_focus.tab_index(-1).tab_stop(true))
            .on_click({
                let main_focus = main_focus.clone();

                move |_, window, cx| main_focus.focus(window, cx)
            });

        let bar_button = sheet_sidebar.map(|sidebar| {
            div().ml(-tokens::SPACE_2).child(
                Dialog::new((self.id.clone(), "menu-sheet"))
                    .handle(&menu)
                    .side(DialogSide::Left)
                    .label(menu_title.clone())
                    .trigger(
                        IconButton::new(
                            (self.id.clone(), "menu-button"),
                            cx.text(Text::AppShellOpenMenu),
                            IconName::Menu,
                        )
                        .variant(ButtonVariant::Ghost),
                    )
                    .child(DialogHeader::new().child(DialogTitle::new(menu_title)))
                    .child(div().flex_1().min_h_0().child(sidebar.in_sheet())),
            )
        });
        let crumbs = (!is_narrow && !self.breadcrumb.is_empty()).then(|| {
            self.breadcrumb.into_iter().fold(
                Breadcrumb::new((self.id.clone(), "crumbs")).single_line(),
                |crumbs, item| crumbs.item(item),
            )
        });

        let bar = div()
            .flex()
            .flex_none()
            .items_center()
            .gap(tokens::SPACE_3)
            .h(head_height)
            .px(if is_narrow {
                tokens::SPACE_4
            } else {
                tokens::SPACE_6
            })
            .border_b_1()
            .border_color(colors.line)
            .children(bar_button)
            .children(crumbs.map(|crumbs| {
                div()
                    .flex()
                    .flex_1()
                    .flex_basis(px(0.0))
                    .min_w_0()
                    .child(crumbs)
            }))
            .when(!self.search.is_empty(), |bar| {
                bar.child(
                    div()
                        .min_w_0()
                        .when(is_narrow, |search| search.flex_1())
                        .when(!is_narrow, |search| {
                            search
                                .flex_shrink_1()
                                .w(px(360.0))
                                .min_w(px(160.0))
                                .ml_auto()
                        })
                        .children(self.search),
                )
            })
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(tokens::SPACE_2)
                    .when(is_narrow, |actions| actions.ml_auto())
                    .children(self.actions),
            );

        let aside_width = self
            .aside
            .as_ref()
            .and_then(|aside| aside.width)
            .unwrap_or(px(320.0));
        let aside = self.aside.map(|aside| {
            div()
                .id((self.id.clone(), "aside"))
                .role(Role::Complementary)
                .aria_label(aside_label)
                .children(aside.children)
        });
        let page = div()
            .id((self.id.clone(), "main"))
            .role(Role::Main)
            .track_focus(&main_focus)
            .min_w_0()
            .children(self.content);
        let content_bar = scrollbar(&content_scroll, ScrollbarAxis::Vertical, cx);
        let aside_bar = scrollbar(&aside_scroll, ScrollbarAxis::Vertical, cx);

        let body = if is_stacked {
            div()
                .relative()
                .flex_1()
                .min_h_0()
                .child(
                    div()
                        .id((self.id.clone(), "body"))
                        .size_full()
                        .overflow_y_scroll()
                        .track_scroll(&content_scroll)
                        .child(page)
                        .children(aside.map(|aside| aside.border_t_1().border_color(colors.line))),
                )
                .child(content_bar)
        } else {
            div()
                .flex()
                .flex_1()
                .min_h_0()
                .child(
                    div()
                        .relative()
                        .flex_1()
                        .min_w_0()
                        .min_h_0()
                        .child(
                            div()
                                .id((self.id.clone(), "content"))
                                .size_full()
                                .overflow_y_scroll()
                                .track_scroll(&content_scroll)
                                .child(page),
                        )
                        .child(content_bar),
                )
                .children(aside.map(|aside| {
                    div()
                        .relative()
                        .flex_none()
                        .w(aside_width)
                        .min_h_0()
                        .border_l_1()
                        .border_color(colors.line)
                        .child(
                            aside
                                .size_full()
                                .overflow_y_scroll()
                                .track_scroll(&aside_scroll),
                        )
                        .child(aside_bar)
                }))
        };

        div()
            .id(self.id)
            .relative()
            .flex()
            .w_full()
            .when_some(self.height, |shell, height| shell.h(height))
            .when(self.height.is_none(), |shell| shell.h_full())
            .min_h_0()
            .bg(colors.bg)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(theme.density.text_size())
            .line_height(theme.density.line_height())
            .children(side_sidebar)
            .child(
                div()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_w_0()
                    .child(bar)
                    .child(body)
                    .when(is_narrow && has_tabs, |main| main.children(self.tab_bar)),
            )
            .child(skip)
    }
}
