use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{IconName, Size, TileItem, TilePicker};

const ICONS: [(&str, IconName); 6] = [
    ("home", IconName::Home),
    ("folder", IconName::Folder),
    ("mic", IconName::Mic),
    ("headphones", IconName::Headphones),
    ("favorite", IconName::Favorite),
    ("lock", IconName::Lock),
];

struct ProjectIcon {
    value: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ProjectIcon {
        value: vec!["home".into()],
    })
    .into()
}

impl Render for ProjectIcon {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let picker = TilePicker::new("project-icon")
            .label("Project icon")
            .columns(6)
            .size(Size::Sm)
            .items(ICONS.map(|(name, icon)| TileItem::new(name, name).icon(icon)))
            .value(self.value.clone())
            .on_value_change(move |value, _, cx| {
                view.update(cx, |project, cx| {
                    project.value = value.to_vec();
                    cx.notify();
                })
            });

        div().w(px(312.0)).child(picker)
    }
}
