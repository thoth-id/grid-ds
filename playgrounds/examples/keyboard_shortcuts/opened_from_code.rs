use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{
    Button, ButtonVariant, KeyboardShortcuts, KeyboardShortcutsGroup, KeyboardShortcutsItem,
    OpenHandle,
};

struct Help {
    shortcuts: OpenHandle,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let shortcuts = OpenHandle::new(cx);

    cx.new(|_| Help { shortcuts }).into()
}

impl Render for Help {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let shortcuts = self.shortcuts.clone();

        div()
            .child(
                Button::new("help", "Help")
                    .variant(ButtonVariant::Ghost)
                    .on_click(move |_, window, cx| shortcuts.open(window, cx)),
            )
            .child(
                KeyboardShortcuts::new("editor-shortcuts")
                    .handle(&self.shortcuts)
                    .groups([KeyboardShortcutsGroup::new("Editor")
                        .items([KeyboardShortcutsItem::new("Undo", "⌘Z")])])
                    .hotkey(None)
                    .width(px(420.0)),
            )
    }
}
