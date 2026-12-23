//! A page per component, to compare with the previews of the React package.
//!
//! cargo run
//! cargo run -- --shot button.png --page button --dark --density compact
//!
//! With --shot, `--gallery` takes the whole window, and `--do` runs steps before the picture, such
//! as --do "click 40,20; keys tab enter; hover 100,60; wait 300".

mod catalog;
mod pages;
mod shot;

use catalog::{Entry, GROUPS, Support};
use gpui::{
    AnyElement, AnyView, App, AppContext, Bounds, Context, Entity, FontWeight, IntoElement,
    ListAlignment, ListOffset, ListState, Pixels, Render, Result, SharedString, Window, WindowBounds,
    WindowOptions, div, list, prelude::*, px, size,
};
use gpui_base::Root;
use grid_gpui::{
    ActiveTheme, AppShell, AppShellActions, AppShellContent, AppShellHeader, AppShellSearch,
    Appearance, Badge, Density, EmptyState, EmptyStateDescription, EmptyStateTitle, InputSearch,
    InputState, SegmentedControl, SegmentedControlItem, SidebarItem, SidebarSection, StyledExt,
    TabItem, Tabs, Theme, Tone, tokens,
};
use pages::{PAGES, Page};
use std::collections::HashMap;

const OVERVIEW: &str = "Overview";
const CONTENT_WIDTH: f32 = 1100.0;

struct Gallery {
    /// Every catalog entry in order, with its group.
    all: Vec<(&'static str, &'static Entry)>,
    /// Indexes into `all` that match the search, one per list item.
    visible: Vec<usize>,
    list: ListState,
    /// The height of the list, set on each render of the gallery.
    list_height: Pixels,
    /// The section at the top of the page, an index into `all`.
    active: usize,
    /// The chosen tab of each section, by index into `all`.
    chosen: HashMap<usize, &'static str>,
    /// Tab views, made the first time they are drawn so their state survives scrolling.
    views: HashMap<(&'static str, &'static str), AnyView>,
    search: Entity<InputState>,
}

impl Gallery {
    /// With `target`, the page opens scrolled to that section, on that tab when given.
    fn new(target: Option<(&str, Option<&str>)>, window: &mut Window, cx: &mut Context<Self>) -> Self {
        let search = cx.new(|cx| InputState::new(window, cx));
        cx.observe(&search, |gallery, _, cx| gallery.filter(cx)).detach();

        let all: Vec<_> = GROUPS
            .iter()
            .flat_map(|group| group.entries.iter().map(move |entry| (group.name, entry)))
            .collect();
        let visible: Vec<usize> = (0..all.len()).collect();
        let list = ListState::new(visible.len(), ListAlignment::Top, px(1200.0));
        let gallery = cx.entity();
        list.set_scroll_handler(move |event, _, cx| {
            gallery.update(cx, |gallery, cx| {
                if let Some(&index) = gallery.visible.get(event.visible_range.start)
                    && gallery.active != index
                {
                    gallery.active = index;
                    cx.notify();
                }
            });
        });

        let mut gallery = Self {
            all,
            visible,
            list,
            list_height: px(0.0),
            active: 0,
            chosen: HashMap::new(),
            views: HashMap::new(),
            search,
        };

        if let Some((name, tab)) = target {
            let index = gallery
                .all
                .iter()
                .position(|(_, entry)| entry.page == Some(name))
                .unwrap_or_else(|| panic!("no page named {name} in the list"));

            if let Some(tab) = tab {
                let label = page(name)
                    .tabs
                    .iter()
                    .map(|tab| tab.label)
                    .chain([OVERVIEW])
                    .find(|label| *label == tab)
                    .unwrap_or_else(|| panic!("no tab named {tab} in {name}"));
                gallery.chosen.insert(index, label);
            }
            gallery.reveal(index);
        }

        gallery
    }

    fn filter(&mut self, cx: &mut Context<Self>) {
        let query = self.search.read(cx).value().to_lowercase();
        let visible: Vec<usize> = (0..self.all.len())
            .filter(|&index| matches(self.all[index], &query))
            .collect();

        if visible != self.visible {
            self.list.reset(visible.len());
            if let Some(&first) = visible.first() {
                self.active = first;
            }
            self.visible = visible;
            cx.notify();
        }
    }

    /// Scrolls the page so the section is at the top.
    fn reveal(&mut self, index: usize) {
        let Some(position) = self.visible.iter().position(|&visible| visible == index) else {
            return;
        };

        self.active = index;
        self.list.scroll_to(ListOffset {
            item_ix: position,
            offset_in_item: px(0.0),
        });
    }

    fn view(&mut self, page: &'static Page, tab: &'static str, window: &mut Window, cx: &mut App) -> AnyView {
        let make = if tab == OVERVIEW {
            page.view
        } else {
            page.tabs
                .iter()
                .find(|candidate| candidate.label == tab)
                .expect("the chosen tab exists")
                .view
        };

        self.views
            .entry((page.name, tab))
            .or_insert_with(|| make(window, cx))
            .clone()
    }

    fn section(&mut self, position: usize, window: &mut Window, cx: &mut Context<Self>) -> AnyElement {
        let index = self.visible[position];
        let (group, entry) = self.all[index];
        let (line, muted) = (cx.theme().colors.line, cx.theme().colors.ink_muted);
        let page = entry.page.map(self::page);
        let chosen = self.chosen.get(&index).copied().unwrap_or(OVERVIEW);
        let panel = match page {
            Some(page) => self.view(page, chosen, window, cx).into_any_element(),
            None => EmptyState::new()
                .child(EmptyStateTitle::new("Not in GPUI"))
                .child(EmptyStateDescription::new(entry.gpui_note))
                .into_any_element(),
        };
        let tabs = page.filter(|page| !page.tabs.is_empty()).map(|page| {
            let gallery = cx.entity();

            Tabs::new(("tabs", index))
                .label(format!("{} views", entry.label))
                .items(
                    std::iter::once(OVERVIEW)
                        .chain(page.tabs.iter().map(|tab| tab.label))
                        .map(|label| TabItem::new(label, label)),
                )
                .value(chosen)
                .on_value_change(move |value: &SharedString, _, cx| {
                    let label = std::iter::once(OVERVIEW)
                        .chain(page.tabs.iter().map(|tab| tab.label))
                        .find(|label| *label == value.as_ref())
                        .expect("the tab exists");

                    gallery.update(cx, |gallery, cx| {
                        gallery.chosen.insert(index, label);
                        if let Some(position) = gallery.visible.iter().position(|&i| i == index) {
                            gallery.list.remeasure_items(position..position + 1);
                        }
                        cx.notify();
                    });
                })
        });
        // Open popups and menus in the demos are laid out over the page, so the card keeps the
        // height of the screenshot to hold them.
        let overview_height = match page {
            Some(page) if chosen == OVERVIEW => px(page.size.1) - tokens::SPACE_4 * 2.0,
            _ => px(0.0),
        };
        // Room under the last section, so any section can scroll to the top.
        let end_space = self.list_height;
        let last = position + 1 == self.visible.len();

        div()
            .w_full()
            .flex()
            .justify_center()
            .px(tokens::SPACE_6)
            .pt(tokens::SPACE_12)
            .when(last, |item| item.pb(end_space))
            .child(
                div()
                    .w_full()
                    .max_w(px(CONTENT_WIDTH))
                    .flex()
                    .flex_col()
                    .gap(tokens::SPACE_3)
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .justify_between()
                            .gap(tokens::SPACE_4)
                            .child(
                                div()
                                    .flex()
                                    .items_baseline()
                                    .gap(tokens::SPACE_3)
                                    .child(
                                        div()
                                            .text_style(tokens::TEXT_H2)
                                            .child(entry.label),
                                    )
                                    .child(
                                        div()
                                            .text_style(tokens::TEXT_CAPTION)
                                            .text_color(muted)
                                            .child(group),
                                    ),
                            )
                            .child(support_badges(entry)),
                    )
                    .child(support_notes(entry, cx))
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .border_1()
                            .border_color(line)
                            .children(tabs)
                            .child(
                                div()
                                    .p(tokens::SPACE_4)
                                    .min_h(overview_height)
                                    .child(panel),
                            ),
                    ),
            )
            .into_any_element()
    }
}

fn matches((group, entry): (&str, &Entry), query: &str) -> bool {
    entry.label.to_lowercase().contains(query) || group.to_lowercase().contains(query)
}

fn page(name: &str) -> &'static Page {
    PAGES
        .iter()
        .find(|page| page.name == name)
        .unwrap_or_else(|| panic!("no page named {name}"))
}

impl Render for Gallery {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let query = self.search.read(cx).value().to_lowercase();
        let (_, active) = self.all[self.active];
        let sections = GROUPS.iter().filter_map(|group| {
            let items: Vec<_> = group
                .entries
                .iter()
                .filter(|entry| matches((group.name, entry), &query))
                .map(|entry| {
                    let item = SidebarItem::new(entry.label, entry.label)
                        .active(entry.label == active.label)
                        .on_click(cx.listener(move |gallery, _, _, cx| {
                            if let Some(index) = gallery
                                .all
                                .iter()
                                .position(|(_, other)| other.label == entry.label)
                            {
                                gallery.reveal(index);
                                cx.notify();
                            }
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
        let density = cx.theme().density;
        // The height under the top bar, which the shell does not hand down to its content.
        let bar = (density.control_height() + tokens::SPACE_4).max(tokens::CONTROL_MD + tokens::SPACE_3)
            + px(1.0);
        self.list_height = window.viewport_size().height - bar;
        let content = list(
            self.list.clone(),
            cx.processor(|gallery, position, window, cx| gallery.section(position, window, cx)),
        )
        .size_full();

        div().size_full().child(
            AppShell::new("gallery")
                .label("Components")
                .sections(sections)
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
                            .h(self.list_height)
                            .text_style(tokens::TEXT_BODY)
                            .child(content),
                    ),
                ),
        )
    }
}

fn support_badges(entry: &Entry) -> impl IntoElement {
    let badge = |side: &str, support: Support| match support {
        Support::Full => Badge::new(side).tone(Tone::Success),
        Support::Partial => Badge::new(format!("{side}: partial")).tone(Tone::Warning),
        Support::Missing => Badge::new(format!("{side}: missing")),
    };

    div()
        .flex()
        .flex_none()
        .gap(tokens::SPACE_2)
        .child(badge("React", entry.react))
        .child(badge("GPUI", entry.gpui))
}

/// The reason for each side that is not fully supported.
fn support_notes(entry: &Entry, cx: &App) -> impl IntoElement {
    let notes = [("React", entry.react_note), ("GPUI", entry.gpui_note)]
        .into_iter()
        .filter(|(_, note)| !note.is_empty());

    div().flex().flex_col().gap(tokens::SPACE_1).children(notes.map(|(side, note)| {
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
    let name = value_of("--page").map(str::to_string);
    let tab = value_of("--tab").map(str::to_string);

    if let Some(path) = value_of("--shot") {
        let framed = args.iter().any(|arg| arg == "--gallery");
        let name = name.as_deref().unwrap_or(
            GROUPS[0].entries[0]
                .page
                .expect("the first entry has a GPUI page"),
        );
        pages::hold_still();

        return shot::take(
            path,
            name,
            tab.as_deref(),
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
            let gallery = cx.new(|cx| {
                Gallery::new(
                    name.as_deref().map(|name| (name, tab.as_deref())),
                    window,
                    cx,
                )
            });

            root(gallery, window, cx)
        })
        .detach_and_log_err(cx);
        cx.activate(true);
    });

    Ok(())
}
