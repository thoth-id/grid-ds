use super::column;
use gpui::{AnyView, App, Div, FontWeight, Window, div, prelude::*, px};
use grid_gpui::{
    ActionTone, Avatar, Badge, ButtonVariant, IconButton, IconName, List, ListActions, ListLeading,
    ListRow, ListTrailing, Size, Tone,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(render, cx)
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    let member = |id: &'static str, name: &'static str, email: &'static str, role: Option<(&'static str, Tone)>| {
        let row = ListRow::new(id, name)
            .description(email)
            .on_click(|_, _, _| {})
            .child(ListLeading::new().child(Avatar::new().name(name)));

        match role {
            Some((text, tone)) => row.child(ListTrailing::new().child(Badge::new(text).tone(tone))),
            None => row,
        }
    };
    let row_button = |id: &'static str, label: &'static str, icon: IconName, tone: ActionTone| {
        IconButton::new(id, label, icon)
            .variant(ButtonVariant::Ghost)
            .size(Size::Sm)
            .tone(tone)
    };

    column().max_w(px(480.0)).gap(px(16.0)).children([
        div().child(
            List::new("members").label("Members").children([
                member("ana", "Ana Souza", "ana@acme.com", Some(("Owner", Tone::Neutral))),
                member("bruno", "Bruno Lima", "bruno@acme.com", Some(("Invited", Tone::Warning))),
                member("carla", "Carla Dias", "carla@acme.com", None),
            ]),
        ),
        div().child(
            List::new("workspace")
                .label("Workspace")
                .wrap(true)
                .child(
                    ListRow::new("integrations", "Integrations")
                        .description("Connect billing, chat and calendar tools.")
                        .icon(IconName::Bolt)
                        .chevron(true)
                        .href("https://example.com"),
                )
                .child(
                    ListRow::new("report", "Weekly report")
                        .description("Sends a summary of orders, refunds and open tickets to the whole team every Monday at 8:00, with a link to the full dashboard.")
                        .icon(IconName::Schedule)
                        .chevron(true)
                        .on_click(|_, _, _| {}),
                )
                .child(
                    ListRow::new("exports", "Beta exports")
                        .description("Not available on your plan.")
                        .icon(IconName::Download)
                        .muted(true),
                )
                .child(
                    ListRow::new("notes", "Saved notes")
                        .description("12 notes, last edited yesterday")
                        .icon(IconName::Description)
                        .child(
                            ListActions::new()
                                .child(row_button("edit", "Edit saved notes", IconName::Edit, ActionTone::Neutral))
                                .child(row_button("delete", "Delete saved notes", IconName::Delete, ActionTone::Danger)),
                        ),
                )
                .child(
                    ListRow::new("wipe", "Delete all data")
                        .icon(IconName::Delete)
                        .tone(ActionTone::Danger)
                        .on_click(|_, _, _| {}),
                ),
        ),
        div()
            .child(
                div()
                    .pb(px(8.0))
                    .font_weight(FontWeight::MEDIUM)
                    .child("10,000 rows, only the ones in view are built"),
            )
            .child(
                List::new("large")
                    .label("Orders")
                    .height(px(180.0))
                    .rows(10_000, |index, _, _| {
                        ListRow::new(("order", index), format!("Order PED-{}", 10_000 + index))
                            .description(format!("Customer {}", index % 8 + 1))
                            .chevron(true)
                            .on_click(|_, _, _| {})
                    }),
            ),
    ])
}
