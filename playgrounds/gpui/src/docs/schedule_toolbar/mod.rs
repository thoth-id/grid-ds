#[path = "../../../../examples/schedule_toolbar/agenda_pages.rs"]
mod agenda_pages;
#[path = "../../../../examples/schedule_toolbar/drives_the_view.rs"]
mod drives_the_view;
#[path = "../../../../examples/schedule_toolbar/only_the_views_you_offer.rs"]
mod only_the_views_you_offer;
mod playground;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "ScheduleToolbar",
            note: "Made with ScheduleToolbar::new(id). It holds no state.",
            rows: &[
                api("agenda_days", &["u32"], Some("14"), "Days of an agenda page, for its title and previous and next."),
                api("date", &["Date"], Some("the day of now"), "Any day in the range shown. For agenda, its first day."),
                api("locale", &["Language"], Some("the app language"), "Language of the title."),
                api("now", &["DateTime"], Some("UTC time"), "What Today goes to."),
                api("on_date_change", &["Fn(&Date, &mut Window, &mut App)"], None, "Today, previous and next."),
                api("on_view_change", &["Fn(&ScheduleView, &mut Window, &mut App)"], None, "The switch was used."),
                api("view", &["ScheduleView"], Some("ScheduleView::Week"), "The view shown."),
                api("views", &["impl IntoIterator<Item = ScheduleView>"], Some("all four"), "The views in the switch."),
                api("week_start", &["Weekday"], Some("Weekday::Sunday"), "First day of the week title."),
            ],
        },
    ],
    donts: &["Offer Month as the only view on a phone. The days are too small to read."],
    dos: &["Pass the same date to the view and to the toolbar."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/schedule_toolbar/drives_the_view.rs"),
            text: "The toolbar holds no state: keep view and date, and render the view that matches.",
            title: "Drives the view",
            tsx: include_str!("../../../../examples/schedule_toolbar/drives_the_view.tsx"),
            view: drives_the_view::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/schedule_toolbar/only_the_views_you_offer.rs"),
            text: "views limits the switch.",
            title: "Only the views you offer",
            tsx: include_str!("../../../../examples/schedule_toolbar/only_the_views_you_offer.tsx"),
            view: only_the_views_you_offer::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/schedule_toolbar/agenda_pages.rs"),
            text: "Previous and next move by agenda_days, which matches the days of the Agenda.",
            title: "Agenda pages",
            tsx: include_str!("../../../../examples/schedule_toolbar/agenda_pages.tsx"),
            view: agenda_pages::example,
        },
    ],
    instead: &[
        ("SegmentedControl", "Only the switch between views."),
        ("Toolbar", "A row of actions."),
        ("Pagination", "Pages of records."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to Today, previous, next and the view switch."),
        key(&["Enter", "Space"], "Presses the focused button."),
        key(&["Left", "Right", "Up", "Down"], "Chooses the previous or next view."),
        key(&["Home", "End"], "Chooses the first or last view."),
    ],
    mouse: &[],
    name: "schedule_toolbar",
    playground: Some(playground::view),
    summary: "Today, previous and next, the title of the range and a switch between views.",
};
