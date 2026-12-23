use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, px};
use grid_gpui::{Icon, IconName};

const NAMES: &[(&str, IconName)] = &[
    ("star", IconName::Star),
    ("search", IconName::Search),
    ("mail", IconName::Mail),
    ("mic", IconName::Mic),
    ("download", IconName::Download),
    ("delete", IconName::Delete),
];
const SIZES: &[(&str, u16)] = &[("16", 16), ("20", 20), ("24", 24), ("40", 40)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    name: IconName,
    size: u16,
}

const INITIAL: Values = Values {
    name: IconName::Star,
    size: 16,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of an icon with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut imports = playground::use_grid(&["Icon", "IconName"]);
    let mut calls = String::new();

    if values.size != INITIAL.size {
        imports = format!("use gpui::px;\n{imports}");
        calls = format!(".size(px({}.0))", values.size);
    }

    format!("{imports}\n\nIcon::new(IconName::{:?}){calls}", values.name)
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let icon = Icon::new(values.name).size(px(f32::from(values.size)));
        let props = vec![
            playground::select(
                "name",
                NAMES,
                values.name,
                |view: &mut Self, value| view.values.name = value,
                cx,
            ),
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
        ];

        playground::frame(
            "icon-playground",
            icon,
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, _, _| view.values = INITIAL,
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
        assert_eq!(
            code(&INITIAL),
            "use grid_gpui::{Icon, IconName};\n\nIcon::new(IconName::Star)"
        );
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            name: IconName::Mail,
            size: 24,
        });

        assert!(code.starts_with("use gpui::px;\n"));
        assert!(code.ends_with("Icon::new(IconName::Mail).size(px(24.0))"));
    }
}
