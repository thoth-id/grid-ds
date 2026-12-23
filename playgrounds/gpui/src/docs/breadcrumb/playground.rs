use crate::playground;
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window};
use grid_gpui::{Breadcrumb, BreadcrumbItem, InputState};

const CURRENT: &str = "Settings";
const PATH: [&str; 3] = ["Projects", "Q4 report", "Files"];

const LEVELS: &[(&str, usize)] = &[("2", 2), ("3", 3), ("4", 4)];

const INITIAL: usize = 3;

struct Playground {
    current: Entity<InputState>,
    levels: usize,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        current: playground::text_state(CURRENT, window, cx),
        levels: INITIAL,
    })
    .into()
}

/// Returns the code of a path with this many levels.
fn code(levels: usize, current: &str) -> String {
    let links: String = PATH[..levels - 1]
        .iter()
        .map(|label| {
            format!("\n    .item(BreadcrumbItem::new({label:?}).on_click(|_, _, _| {{}}))")
        })
        .collect();
    let imports = playground::use_grid(&["Breadcrumb", "BreadcrumbItem"]);

    format!(
        "{imports}\n\nBreadcrumb::new(\"path\"){links}\n    .item(BreadcrumbItem::new({current:?}))"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let levels = self.levels;
        let current: SharedString = self.current.read(cx).value();
        let breadcrumb = PATH[..levels - 1]
            .iter()
            .fold(Breadcrumb::new("playground-path"), |path, label| {
                path.item(BreadcrumbItem::new(*label).on_click(|_, _, _| {}))
            })
            .item(BreadcrumbItem::new(current.clone()));
        let props = vec![playground::segmented(
            "levels",
            LEVELS,
            levels,
            |view: &mut Self, value| view.levels = value,
            cx,
        )];
        let content = vec![playground::text("current", &self.current, cx)];
        let is_changed = levels != INITIAL || current != CURRENT;

        playground::frame(
            "breadcrumb-playground",
            breadcrumb,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.levels = INITIAL;
                view.current
                    .update(cx, |current, cx| current.set_value(CURRENT, window, cx));
            },
            code(levels, &current),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_code_has_one_item_per_level_and_imports_its_types() {
        let code = code(2, "Say \"hi\"");

        assert!(code.starts_with("use grid_gpui::{Breadcrumb, BreadcrumbItem};"));
        assert_eq!(code.matches(".item(").count(), 2);
        assert!(code.contains("BreadcrumbItem::new(\"Say \\\"hi\\\"\")"));
    }
}
