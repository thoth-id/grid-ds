use gpui::{
    Context, IntoElement, Render, TestAppContext, VisualTestContext, Window, div, prelude::*, px,
};
use grid_gpui::{Appearance, Density, Inline, Prose, ProseItem, ProseTable, Size, Theme};

struct View(Size);

impl Render for View {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(300.0)).child(
            Prose::new("prose")
                .size(self.0)
                .h1("Title")
                .p(Inline::new()
                    .text("a ")
                    .strong("b")
                    .emphasis("c")
                    .code("d")
                    .link("e", "https://example.com"))
                .ul([ProseItem::new("one").ol(["two"])])
                .quote("q")
                .pre("a\n\tb")
                .table(ProseTable::new(["h"]).row(["c"]))
                .rule(),
        )
    }
}

fn height(cx: &mut TestAppContext, density: Density, size: Size) -> f32 {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, density), cx).expect("fonts load");
    });
    let (_, cx) = cx.add_window_view(|_, _| View(size));

    settle(cx);

    cx.update(|window, _| f32::from(window.bounds().size.height))
}

fn settle(cx: &mut VisualTestContext) {
    for _ in 0..3 {
        cx.update(|window, cx| window.draw(cx).clear(cx));
        cx.run_until_parked();
    }
}

#[gpui::test]
fn every_block_renders_at_every_size_and_density(cx: &mut TestAppContext) {
    for density in [Density::Compact, Density::Default, Density::Comfortable] {
        for size in [Size::Sm, Size::Md, Size::Lg] {
            assert!(height(cx, density, size) > 0.0);
        }
    }
}
