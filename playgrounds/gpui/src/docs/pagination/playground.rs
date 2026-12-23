use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::Pagination;

const COUNTS: &[(&str, usize)] = &[("5", 5), ("7", 7), ("20", 20)];
const STARTS: &[(&str, Start)] = &[
    ("first", Start::First),
    ("middle", Start::Middle),
    ("last", Start::Last),
];

#[derive(Clone, Copy, PartialEq)]
enum Start {
    First,
    Middle,
    Last,
}

#[derive(Clone, Copy, PartialEq)]
struct Values {
    page: Start,
    page_count: usize,
}

const INITIAL: Values = Values {
    page: Start::Middle,
    page_count: 20,
};

struct Playground {
    page: usize,
    values: Values,
}

impl Playground {
    /// Puts the page back where the `page` value starts.
    fn restart(&mut self) {
        self.page = first_page(&self.values);
    }
}

fn first_page(values: &Values) -> usize {
    match values.page {
        Start::First => 1,
        Start::Middle => values.page_count.div_ceil(2),
        Start::Last => values.page_count,
    }
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        page: first_page(&INITIAL),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of pagination with these values.
fn code(values: &Values) -> String {
    let page = first_page(values);
    let start = if page == 1 {
        String::new()
    } else {
        format!("\n    .page({page})")
    };
    let imports = playground::use_grid(&["Pagination"]);

    format!(
        r#"{imports}

Pagination::new("pages"){start}
    .page_count({count})
    .on_page_change(|_page, _window, _cx| {{
        // Store the page in your view.
    }})"#,
        count = values.page_count
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        let pages = Pagination::new("playground-pagination")
            .page(self.page)
            .page_count(values.page_count)
            .on_page_change(move |page, _, cx| {
                view.update(cx, |view, cx| {
                    view.page = page;
                    cx.notify();
                })
            });
        let props = vec![
            playground::segmented(
                "page_count",
                COUNTS,
                values.page_count,
                |view: &mut Self, value| {
                    view.values.page_count = value;
                    view.restart();
                },
                cx,
            ),
            playground::segmented(
                "page",
                STARTS,
                values.page,
                |view: &mut Self, value| {
                    view.values.page = value;
                    view.restart();
                },
                cx,
            ),
        ];

        playground::frame(
            "pagination-playground",
            pages,
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.restart();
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
    fn the_first_page_is_left_out_of_the_code() {
        let code = code(&Values {
            page: Start::First,
            page_count: 5,
        });

        assert!(code.starts_with("use grid_gpui::Pagination;\n\nPagination::new"));
        assert!(!code.contains(".page("));
        assert!(code.contains(".page_count(5)"));
    }

    #[test]
    fn a_later_page_is_written() {
        let code = code(&INITIAL);

        assert!(code.contains(".page(10)"));
        assert!(code.contains(".page_count(20)"));
    }
}
