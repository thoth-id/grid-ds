use gpui::{
    AnyView, App, AppContext, Context, FocusHandle, IntoElement, Render, Window, div, prelude::*,
};
use grid_gpui::{ActionTone, ActiveTheme, Menu, MenuContext, MenuHandle, MenuItem, tokens};

struct File {
    area: FocusHandle,
    menu: MenuHandle,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let area = cx.focus_handle().tab_stop(true);
    let menu = MenuHandle::new(cx);

    cx.new(|_| File { area, menu }).into()
}

impl Render for File {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let colors = &cx.theme().colors;
        let focus = colors.focus;

        div()
            .id("file")
            .relative()
            .track_focus(&self.area)
            .menu_context(&self.menu)
            .p(tokens::SPACE_8)
            .border_1()
            .border_dashed()
            .border_color(colors.line_strong)
            .focus_visible(move |style| style.border_color(focus))
            .child(
                Menu::new("file-menu")
                    .label("File actions")
                    .handle(&self.menu)
                    .items([
                        MenuItem::new("Open"),
                        MenuItem::new("Rename"),
                        MenuItem::separator(),
                        MenuItem::new("Delete").tone(ActionTone::Danger),
                    ]),
            )
            .child("Right-click report.pdf")
    }
}
