//! A page per component, to compare with the previews of the React package.
//!
//! cargo run
//! cargo run -- --shot button.png --page button --dark --density compact
//!
//! With --shot, `--gallery` takes the whole window, and `--do` runs steps before the picture, such as
//! --do "click 40,20; keys tab enter; hover 100,60; wait 300".

mod catalog;
mod pages;
mod shot;

use catalog::{Entry, GROUPS};
use gpui::{
    AnyView, App, AppContext, Bounds, Context, Entity, FontWeight, IntoElement, Render, Result,
    Window, WindowBounds, WindowOptions, div, prelude::*, px, size,
};
use gpui_base::Root;
use grid_gpui::{
    ActiveTheme, AppShell, AppShellActions, AppShellContent, AppShellHeader, Appearance,
    BreadcrumbItem, Density, InputSearch, InputState, SegmentedControl, SegmentedControlItem,
    SidebarItem, SidebarSection, StyledExt, Theme, tokens,
};
use pages::{PAGES, Page};

struct Gallery {
    group: &'static str,
    entry: &'static Entry,
    view: AnyView,
    search: Entity<InputState>,
}

impl Gallery {
    fn new(page: &'static Page, window: &mut Window, cx: &mut Context<Self>) -> Self {
        let search = cx.new(|cx| InputState::new(window, cx));
        cx.observe(&search, |_, _, cx| cx.notify()).detach();
        let (group, entry) = find(page.name);

        Self {
            group,
            entry,
            view: (page.view)(window, cx),
            search,
        }
    }

    fn open(
        &mut self,
        group: &'static str,
        entry: &'static Entry,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) {
        self.group = group;
        self.entry = entry;
        self.view = (page(entry.page).view)(window, cx);
        cx.notify();
    }
}

fn page(name: &str) -> &'static Page {
    PAGES
        .iter()
        .find(|page| page.name == name)
        .unwrap_or_else(|| panic!("no page named {name}"))
}

fn find(name: &str) -> (&'static str, &'static Entry) {
    GROUPS
        .iter()
        .flat_map(|group| group.entries.iter().map(move |entry| (group.name, entry)))
        .find(|(_, entry)| entry.page == name)
        .unwrap_or_else(|| panic!("no page named {name} in the list"))
}

impl Render for Gallery {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let query = self.search.read(cx).value().to_lowercase();
        let sections = GROUPS.iter().filter_map(|group| {
            let items: Vec<_> = group
                .entries
                .iter()
                .filter(|entry| entry.label.to_lowercase().contains(&query))
                .map(|entry| {
                    SidebarItem::new(entry.page, entry.label)
                        .active(entry.page == self.entry.page)
                        .on_click(cx.listener(move |gallery, _, window, cx| {
                            gallery.open(group.name, entry, window, cx)
                        }))
                })
                .collect();

            (!items.is_empty()).then(|| SidebarSection::new().label(group.name).items(items))
        });

        div().size_full().child(
            AppShell::new("gallery")
                .label("Components")
                .sections(sections)
                .breadcrumb([
                    BreadcrumbItem::new(self.group),
                    BreadcrumbItem::new(self.entry.label),
                ])
                .child(
                    AppShellHeader::new().child(
                        div()
                            .flex()
                            .flex_col()
                            .gap(tokens::SPACE_2)
                            .child(div().font_weight(FontWeight::SEMIBOLD).child("Grid"))
                            .child(
                                InputSearch::new("search", &self.search)
                                    .aria_label("Search components")
                                    .placeholder("Search components"),
                            ),
                    ),
                )
                .child(AppShellActions::new().child(theme_controls(cx)))
                .child(
                    AppShellContent::new().child(
                        div()
                            .p(tokens::SPACE_4)
                            .text_style(tokens::TEXT_BODY)
                            .child(self.view.clone()),
                    ),
                ),
        )
    }
}

fn theme_controls(cx: &App) -> impl IntoElement {
    let Theme {
        appearance,
        density,
        ..
    } = *cx.theme();

    div()
        .flex()
        .gap(tokens::SPACE_2)
        .child(
            SegmentedControl::new("appearance")
                .label("Theme")
                .items([
                    SegmentedControlItem::new("light", "Light"),
                    SegmentedControlItem::new("dark", "Dark"),
                ])
                .value(if appearance == Appearance::Dark { "dark" } else { "light" })
                .on_value_change(move |value, _, cx| {
                    let next = if value == "dark" { Appearance::Dark } else { Appearance::Light };

                    Theme::new(next, density).apply(cx)
                }),
        )
        .child(
            SegmentedControl::new("density")
                .label("Density")
                .items([
                    SegmentedControlItem::new("compact", "Compact"),
                    SegmentedControlItem::new("default", "Default"),
                    SegmentedControlItem::new("comfortable", "Comfortable"),
                ])
                .value(match density {
                    Density::Compact => "compact",
                    Density::Default => "default",
                    Density::Comfortable => "comfortable",
                })
                .on_value_change(move |value, _, cx| {
                    let next = match value.as_ref() {
                        "compact" => Density::Compact,
                        "comfortable" => Density::Comfortable,
                        _ => Density::Default,
                    };

                    Theme::new(appearance, next).apply(cx)
                }),
        )
}

fn root(view: impl Into<AnyView>, window: &mut Window, cx: &mut App) -> Entity<Root> {
    let view = view.into();

    cx.new(|cx| Root::new(view, window, cx))
}

fn main() -> Result<()> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let value_of = |flag: &str| {
        let index = args.iter().position(|arg| arg == flag)?;

        args.get(index + 1).map(String::as_str)
    };
    let appearance = if args.iter().any(|arg| arg == "--dark") {
        Appearance::Dark
    } else {
        Appearance::Light
    };
    let density = match value_of("--density") {
        Some("compact") => Density::Compact,
        Some("comfortable") => Density::Comfortable,
        _ => Density::Default,
    };
    let theme = Theme::new(appearance, density);
    let page = page(value_of("--page").unwrap_or(GROUPS[0].entries[0].page));

    if let Some(path) = value_of("--shot") {
        let framed = args.iter().any(|arg| arg == "--gallery");

        return shot::take(path, page, theme, framed, value_of("--do").unwrap_or_default());
    }

    gpui_platform::application().run(move |cx| {
        grid_gpui::init(theme, cx).expect("the Grid fonts load");

        let bounds = Bounds::centered(None, size(px(1120.0), px(760.0)), cx);
        let options = WindowOptions {
            window_bounds: Some(WindowBounds::Windowed(bounds)),
            ..Default::default()
        };
        cx.open_window(options, move |window, cx| {
            let gallery = cx.new(|cx| Gallery::new(page, window, cx));

            root(gallery, window, cx)
        })
        .detach_and_log_err(cx);
        cx.activate(true);
    });

    Ok(())
}
