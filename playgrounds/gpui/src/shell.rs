//! The window around the pages: sidebar, search, breadcrumb, theme and density.

use crate::catalog::{Entry, GROUPS, Support};
use crate::code_block::Language;
use gpui::{
    AnyView, App, Context, FontWeight, IntoElement, Render, ScrollHandle,
    SharedString, Window, div, point, prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, AppShell, AppShellActions, AppShellContent, AppShellHeader, AppShellSearch,
    Appearance, BreadcrumbItem, Button, Command, CommandGroup, CommandItem, Density, IconName,
    Kbd, SegmentedControl, SegmentedControlItem, SidebarItem, SidebarSection, StyledExt, Theme, tokens,
};
use std::collections::{HashMap, HashSet};

/// Sets the children of a group apart from its title, which starts after the arrow.
const INDENT: &str = "\u{a0}\u{a0}\u{a0}\u{a0}\u{a0}\u{a0}\u{a0}\u{a0}";

const SEARCH_KEYS: &str = if cfg!(target_os = "macos") {
    "⌘K"
} else {
    "Ctrl K"
};

pub struct Gallery {
    /// Every catalog entry in order, with its group.
    pub all: Vec<(&'static str, &'static Entry)>,
    /// The component shown, an index into `all`.
    pub current: usize,
    /// The density of the examples.
    pub density: Density,
    /// The package whose code and API the page shows.
    pub language: Language,
    open_groups: HashSet<&'static str>,
    pub scroll: ScrollHandle,
    /// Where each section of the page is in the scroll, filled on each render.
    pub anchors: Vec<(&'static str, usize)>,
    /// A section to scroll to once the page has its sections.
    target: Option<String>,
    /// Views of pages, specimens, examples and playgrounds, made the first time they are drawn so
    /// their state survives moving between components.
    pub views: HashMap<(&'static str, &'static str), AnyView>,
}

impl Gallery {
    /// Opens on the component with the module name `name`, or on the first one.
    pub fn new(
        name: Option<&str>,
        section: Option<&str>,
        density: Density,
        _window: &mut Window,
        _cx: &mut Context<Self>,
    ) -> Self {
        let all: Vec<_> = GROUPS
            .iter()
            .flat_map(|group| group.entries.iter().map(move |entry| (group.name, entry)))
            .collect();
        let current = name.map_or(0, |name| {
            all.iter()
                .position(|(_, entry)| entry.page == Some(name))
                .unwrap_or_else(|| panic!("no page named {name} in the list"))
        });

        Self {
            open_groups: HashSet::from([all[current].0]),
            all,
            anchors: Vec::new(),
            current,
            density,
            language: Language::Rust,
            scroll: ScrollHandle::new(),
            target: section.map(str::to_string),
            views: HashMap::new(),
        }
    }

    /// Shows a component from its top.
    pub fn show(&mut self, index: usize, cx: &mut Context<Self>) {
        self.current = index;
        self.open_groups.insert(self.all[index].0);
        self.scroll.set_offset(point(px(0.0), px(0.0)));
        cx.notify();
    }

    pub fn show_label(&mut self, label: &str, cx: &mut Context<Self>) {
        let index = self
            .all
            .iter()
            .position(|(_, entry)| entry.label == label)
            .unwrap_or_else(|| panic!("no component named {label}"));

        self.show(index, cx);
    }

    fn scroll_to_target(&mut self) {
        let Some(target) = self.target.take() else {
            return;
        };
        let Some(&(_, child)) = self.anchors.iter().find(|(title, _)| *title == target) else {
            let titles: Vec<_> = self.anchors.iter().map(|(title, _)| *title).collect();

            panic!("no section titled {target}, only {titles:?}");
        };

        self.scroll.scroll_to_top_of_item(child);
    }

    fn sidebar(&self, cx: &mut Context<Self>) -> SidebarSection {
        let mut section = SidebarSection::new();

        for group in GROUPS {
            let name = group.name;
            let is_open = self.open_groups.contains(name);
            let arrow = if is_open {
                IconName::ArrowDropDown
            } else {
                IconName::ArrowRight
            };

            section = section.item(
                SidebarItem::new(SharedString::from(format!("group-{name}")), name)
                    .icon(arrow)
                    .badge(group.entries.len().to_string())
                    .on_click(cx.listener(move |gallery, _, _, cx| {
                        if !gallery.open_groups.remove(name) {
                            gallery.open_groups.insert(name);
                        }

                        cx.notify();
                    })),
            );

            if !is_open {
                continue;
            }

            for entry in group.entries {
                let item = SidebarItem::new(entry.label, format!("{INDENT}{}", entry.label))
                    .active(entry.label == self.all[self.current].1.label)
                    .on_click(cx.listener(move |gallery, _, _, cx| {
                        gallery.show_label(entry.label, cx)
                    }));

                section = section.item(if entry.gpui == Support::Missing {
                    item.badge("React")
                } else {
                    item
                });
            }
        }

        section
    }

    fn search(&self, cx: &mut Context<Self>) -> Command {
        let gallery = cx.entity();
        let groups = GROUPS.iter().map(|group| {
            CommandGroup::new(group.name).items(group.entries.iter().map(|entry| {
                let gallery = gallery.clone();

                CommandItem::new(entry.label)
                    .keywords(group.name)
                    .on_select(move |_, cx| {
                        gallery.update(cx, |gallery, cx| gallery.show_label(entry.label, cx))
                    })
            }))
        });

        Command::new("search-components")
            .groups(groups)
            .label("Components")
            .placeholder("Search components")
            .trigger(
                div()
                    .relative()
                    .child(
                        Button::new("search-trigger", "Search components")
                            .block(true)
                            .icon(IconName::Search),
                    )
                    .child(
                        div()
                            .absolute()
                            .top_0()
                            .bottom_0()
                            .right(tokens::SPACE_3)
                            .flex()
                            .items_center()
                            .child(Kbd::new(SEARCH_KEYS)),
                    ),
            )
            .hotkey("k")
    }

    fn controls(&self, cx: &mut Context<Self>) -> impl IntoElement + use<> {
        let appearance = cx.theme().appearance;
        let gallery = cx.entity();

        div()
            .flex()
            .gap(tokens::SPACE_2)
            .child(
                SegmentedControl::new("density")
                    .label("Density of the examples")
                    .items([
                        SegmentedControlItem::new("compact", "Compact"),
                        SegmentedControlItem::new("default", "Default"),
                        SegmentedControlItem::new("comfortable", "Comfortable"),
                    ])
                    .value(match self.density {
                        Density::Compact => "compact",
                        Density::Default => "default",
                        Density::Comfortable => "comfortable",
                    })
                    .on_value_change(move |value, _, cx| {
                        let density = match value.as_ref() {
                            "compact" => Density::Compact,
                            "comfortable" => Density::Comfortable,
                            _ => Density::Default,
                        };

                        gallery.update(cx, |gallery, cx| {
                            gallery.density = density;
                            cx.notify();
                        })
                    }),
            )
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
                    .on_value_change(|value, _, cx| {
                        let next = if value == "dark" {
                            Appearance::Dark
                        } else {
                            Appearance::Light
                        };

                        Theme::new(next, Density::Default).apply(cx)
                    }),
            )
    }
}

/// The height under the top bar, which the shell does not hand down to its content.
fn content_height(window: &Window, cx: &App) -> gpui::Pixels {
    let bar = cx.theme().density.control_height() + tokens::SPACE_4 + px(1.0);

    window.viewport_size().height - bar
}

impl Render for Gallery {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (group, entry) = self.all[self.current];
        let height = content_height(window, cx);
        let page = self.component_page(window, cx);
        self.scroll_to_target();

        div().size_full().child(
            AppShell::new("gallery")
                .label("Components")
                .breadcrumb([
                    BreadcrumbItem::new("Components"),
                    BreadcrumbItem::new(group),
                    BreadcrumbItem::new(entry.label),
                ])
                .sections([self.sidebar(cx)])
                .child(
                    AppShellHeader::new()
                        .child(div().font_weight(FontWeight::SEMIBOLD).child("Grid")),
                )
                .child(AppShellSearch::new().child(self.search(cx)))
                .child(AppShellActions::new().child(self.controls(cx)))
                .child(
                    AppShellContent::new().child(
                        div()
                            .h(height)
                            .text_style(tokens::TEXT_BODY)
                            .child(page),
                    ),
                ),
        )
    }
}
