use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{Align, NotificationCenter, NotificationItem};
use std::time::{SystemTime, UNIX_EPOCH};

const ALIGNS: &[(&str, Align)] = &[("start", Align::Start), ("end", Align::End)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    align: Align,
    close_on_select: bool,
    empty: bool,
    loading: bool,
}

const INITIAL: Values = Values {
    align: Align::End,
    close_on_select: true,
    empty: false,
    loading: false,
};

struct Playground {
    items: Vec<NotificationItem>,
    values: Values,
}

fn items() -> Vec<NotificationItem> {
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_or(0, |elapsed| elapsed.as_secs() as i64);

    vec![
        NotificationItem::new("1", "Order #4821 shipped", now - 360)
            .body("The package arrives by Thursday."),
        NotificationItem::new("2", "Report ready", now - 172_800).read(true),
    ]
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        items: items(),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a center with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = Vec::new();
    let mut calls = String::new();

    if values.align != INITIAL.align {
        names.push("Align");
        calls.push_str("\n    .align(Align::Start)");
    }

    names.push("NotificationCenter");

    if !values.close_on_select {
        calls.push_str("\n    .close_on_select(false)");
    }

    calls.push_str("\n    .items(items)");

    if values.loading {
        calls.push_str("\n    .loading(true)");
    }

    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\nNotificationCenter::new(\"notifications\"){calls}\n    \
         .on_read(mark_read)\n    .on_read_all(mark_all_read)\n    .on_unread(mark_unread)"
    )
}

impl Playground {
    /// Marks one notification, or all of them without an id.
    fn mark(&mut self, id: Option<&str>, read: bool, cx: &mut Context<Self>) {
        for item in &mut self.items {
            if id.is_none_or(|id| item.id().as_ref() == id) {
                *item = item.clone().read(read);
            }
        }

        cx.notify();
    }
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        let (unread, all) = (view.clone(), view.clone());
        let shown = if values.empty {
            Vec::new()
        } else {
            self.items.clone()
        };
        let center = NotificationCenter::new("playground-center")
            .align(values.align)
            .close_on_select(values.close_on_select)
            .items(shown)
            .loading(values.loading)
            .on_read(move |id, _, cx| view.update(cx, |view, cx| view.mark(Some(id), true, cx)))
            .on_unread(move |id, _, cx| {
                unread.update(cx, |view, cx| view.mark(Some(id), false, cx))
            })
            .on_read_all(move |_, cx| all.update(cx, |view, cx| view.mark(None, true, cx)));
        let props = vec![
            playground::segmented(
                "align",
                ALIGNS,
                values.align,
                |view: &mut Self, value| view.values.align = value,
                cx,
            ),
            playground::switch(
                "close_on_select",
                values.close_on_select,
                false,
                |view: &mut Self, value| view.values.close_on_select = value,
                cx,
            ),
            playground::switch(
                "loading",
                values.loading,
                false,
                |view: &mut Self, value| view.values.loading = value,
                cx,
            ),
        ];
        let content = vec![playground::switch(
            "empty",
            values.empty,
            false,
            |view: &mut Self, value| {
                view.values.empty = value;
                view.items = items();
            },
            cx,
        )];

        playground::frame(
            "notification-center-playground",
            center,
            props,
            content,
            values != INITIAL,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.items = items();
            },
            code(&values),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&INITIAL);

        assert!(code.starts_with("use grid_gpui::NotificationCenter;"));
        assert!(!code.contains(".align("));
        assert!(!code.contains(".close_on_select("));
        assert!(!code.contains(".loading("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            align: Align::Start,
            close_on_select: false,
            empty: true,
            loading: true,
        };

        let code = code(&values);

        assert!(code.starts_with("use grid_gpui::{Align, NotificationCenter};"));
        assert!(code.contains(".align(Align::Start)"));
        assert!(code.contains(".close_on_select(false)"));
        assert!(code.contains(".loading(true)"));
    }
}
