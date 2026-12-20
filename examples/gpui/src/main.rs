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

use catalog::{Entry, GROUPS, Support};
use gpui::{
    AnyView, App, AppContext, Bounds, Context, Entity, FontWeight, IntoElement, Render, Result,
    Window, WindowBounds, WindowOptions, div, prelude::*, px, size,
};
use gpui_base::Root;
use grid_gpui::{
    ActiveTheme, AppShell, AppShellActions, AppShellContent, AppShellHeader, AppShellSearch,
    Appearance, Badge, BreadcrumbItem, Density, EmptyState, EmptyStateDescription, EmptyStateTitle,
    InputSearch, InputState, SegmentedControl, SegmentedControlItem, SidebarItem, SidebarSection,
    StyledExt, Theme, Tone, tokens,
};
use pages::{PAGES, Page};

struct Gallery {
    group: &'static str,
    entry: &'static Entry,
    /// None when the entry is missing in GPUI.
    view: Option<AnyView>,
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
            view: Some((page.view)(window, cx)),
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
        self.view = entry.page.map(|name| (page(name).view)(window, cx));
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
        .find(|(_, entry)| entry.page == Some(name))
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
                    let item = SidebarItem::new(entry.label, entry.label)
                        .active(entry.label == self.entry.label)
                        .on_click(cx.listener(move |gallery, _, window, cx| {
                            gallery.open(group.name, entry, window, cx)
                        }));

                    if entry.gpui == Support::Missing {
                        item.badge("React")
                    } else {
                        item
                    }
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
                    AppShellHeader::new()
                        .child(div().font_weight(FontWeight::SEMIBOLD).child("Grid")),
                )
                .child(
                    AppShellSearch::new().child(
                        InputSearch::new("search", &self.search)
                            .aria_label("Search components")
                            .placeholder("Search components"),
                    ),
                )
                .child(AppShellActions::new().child(theme_controls(cx)))
                .child(
                    AppShellContent::new().child(
                        div()
                            .p(tokens::SPACE_4)
                            .text_style(tokens::TEXT_BODY)
                            .child(support_row(self.entry, cx))
                            .child(match &self.view {
                                Some(view) => view.clone().into_any_element(),
                                None => EmptyState::new()
                                    .child(EmptyStateTitle::new("Not in GPUI"))
                                    .child(EmptyStateDescription::new(self.entry.gpui_note))
                                    .into_any_element(),
                            }),
                    ),
                ),
        )
    }
}

/// Where the component is supported, with the reason for each side that is not fully.
fn support_row(entry: &Entry, cx: &App) -> impl IntoElement {
    let badge = |side: &str, support: Support| match support {
        Support::Full => Badge::new(side).tone(Tone::Success),
        Support::Partial => Badge::new(format!("{side}: partial")).tone(Tone::Warning),
        Support::Missing => Badge::new(format!("{side}: missing")),
    };
    let notes = [("React", entry.react_note), ("GPUI", entry.gpui_note)]
        .into_iter()
        .filter(|(_, note)| !note.is_empty());

    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_1)
        .mb(tokens::SPACE_4)
        .child(
            div()
                .flex()
                .gap(tokens::SPACE_2)
                .child(badge("React", entry.react))
                .child(badge("GPUI", entry.gpui)),
        )
        .children(notes.map(|(side, note)| {
            div()
                .text_style(tokens::TEXT_CAPTION)
                .text_color(cx.theme().colors.ink_muted)
                .child(format!("{side}: {note}"))
        }))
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
                .value(if appearance == Appearance::Dark {
                    "dark"
                } else {
                    "light"
                })
                .on_value_change(move |value, _, cx| {
                    let next = if value == "dark" {
                        Appearance::Dark
                    } else {
                        Appearance::Light
                    };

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
    let page = page(
        value_of("--page").unwrap_or(
            GROUPS[0].entries[0]
                .page
                .expect("the first entry has a GPUI page"),
        ),
    );

    if let Some(path) = value_of("--shot") {
        let framed = args.iter().any(|arg| arg == "--gallery");
        pages::hold_still();

        return shot::take(
            path,
            page,
            theme,
            framed,
            value_of("--do").unwrap_or_default(),
        );
    }

    gpui_platform::application().run(move |cx| {
        grid_gpui::init(theme, cx).expect("the Grid fonts load");
        pages::bind_shortcuts(cx);

        let bounds = Bounds::centered(None, size(px(1320.0), px(820.0)), cx);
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
