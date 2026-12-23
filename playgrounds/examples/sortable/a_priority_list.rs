use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Badge, Sortable, Tone, tokens};

#[derive(Clone)]
struct Link {
    id: &'static str,
    label: &'static str,
    in_use: bool,
    locked: bool,
}

struct APriorityList {
    links: Vec<Link>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let link = |id, label, in_use, locked| Link {
        id,
        label,
        in_use,
        locked,
    };
    let links = vec![
        link("wifi", "Office Wi-Fi", true, false),
        link("ethernet", "Ethernet", false, false),
        link("hotspot", "Mobile hotspot", false, false),
        link("satellite", "Satellite link", false, true),
        link("offline", "Offline mode", false, true),
    ];

    cx.new(|_| APriorityList { links }).into()
}

impl Render for APriorityList {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let muted = cx.theme().colors.ink_muted;
        let ranks: Vec<&str> = self.links.iter().map(|link| link.id).collect();
        let list = Sortable::new("connections", |link: &Link| link.id.into())
            .label("Connection priority")
            .handle(true)
            .items(self.links.clone())
            .item_label(|link| link.label.into())
            .locked(|link| link.locked)
            .render_item(move |link, _, _| {
                let rank = ranks.iter().position(|id| *id == link.id).unwrap_or(0) + 1;

                div()
                    .flex()
                    .flex_1()
                    .items_center()
                    .gap(tokens::SPACE_3)
                    .child(div().w(px(20.0)).text_color(muted).child(rank.to_string()))
                    .child(div().flex_1().child(link.label))
                    .when(link.in_use, |row| {
                        row.child(Badge::new("In use").tone(Tone::Success).dot(true))
                    })
                    .into_any_element()
            })
            .on_items_change(move |links, _, cx| {
                view.update(cx, |view, cx| {
                    view.links = links;
                    cx.notify();
                })
            });

        div().w_full().max_w(px(480.0)).child(list)
    }
}
