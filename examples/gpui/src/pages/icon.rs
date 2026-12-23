use super::{matrix, row, still};
use super::schedule_support::status_line;
use gpui::{
    AnyView, App, AppContext, ClipboardItem, Context, Entity, IntoElement, Render, SharedString,
    Window, div, prelude::*, px,
};
use grid_gpui::{
    ButtonVariant, EmptyState, Icon, EmptyStateTitle, IconButton, IconName, InputSearch, InputState,
    Tooltip, tokens,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Sizes", view: sizes },
];

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        let search = cx.new(|cx| InputState::new(window, cx));

        cx.observe(&search, |_, _, cx| cx.notify()).detach();

        Page {
            search,
            status: "Click an icon to copy its name.".into(),
        }
    })
    .into()
}

struct Page {
    search: Entity<InputState>,
    status: SharedString,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let query = self.search.read(cx).value().trim().to_lowercase();
        let page = cx.entity();
        let icons: Vec<IconName> = IconName::ALL
            .iter()
            .copied()
            .filter(|icon| icon.ligature().contains(&query))
            .collect();

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_3)
            .child(
                div()
                    .flex()
                    .flex_col()
                    .gap(tokens::SPACE_3)
                    .child(
                        div().w(px(280.0)).child(
                            InputSearch::new("icon-search", &self.search)
                                .aria_label("Filter icons")
                                .placeholder("Filter icons"),
                        ),
                    )
                    .child(status_line(&self.status, cx)),
            )
            .child(if icons.is_empty() {
                EmptyState::new()
                    .child(EmptyStateTitle::new("No icons match"))
                    .into_any_element()
            } else {
                row()
                    .gap(tokens::SPACE_1)
                    .children(icons.into_iter().map(|icon| {
                        let (name, page) = (icon.ligature(), page.clone());

                        Tooltip::new(
                            format!("icon-tip-{name}"),
                            IconButton::new(format!("icon-{name}"), format!("Copy {name}"), icon)
                                .variant(ButtonVariant::Ghost)
                                .on_click(move |_, _, cx| {
                                    cx.write_to_clipboard(ClipboardItem::new_string(name.to_string()));
                                    page.update(cx, |page, cx| {
                                        page.status = format!("Copied: {name}").into();
                                        cx.notify();
                                    });
                                }),
                            name,
                        )
                    }))
                    .into_any_element()
            })
    }
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let names = ["add", "search", "edit", "delete", "home", "mail"];
            let icons = [
                IconName::Add,
                IconName::Search,
                IconName::Edit,
                IconName::Delete,
                IconName::Home,
                IconName::Mail,
            ];

            matrix(&["16", "20", "24", "32"], &names, cx, move |row, size| {
                Icon::new(icons[row]).size(px([16.0, 20.0, 24.0, 32.0][size])).into_any_element()
            })
        },
        cx,
    )
}
