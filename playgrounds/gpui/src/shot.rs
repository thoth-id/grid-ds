use crate::catalog::GROUPS;
use crate::pages::Page;
use crate::shell::Gallery;
use crate::{OVERVIEW, page, root};
use gpui::{
    AnyView, App, AppContext, Context, HeadlessAppContext, IntoElement, Keystroke, Modifiers,
    MouseButton, MouseDownEvent, MouseMoveEvent, MouseUpEvent, Pixels, PlatformInput, Point,
    Render, Result, Window, div, point, prelude::*, px, size,
};
use grid_gpui::{ActiveTheme, Appearance, Density, StyledExt, Theme, tokens};
use std::sync::Arc;
use std::time::Duration;

/// The size of a picture of a tab, which has no size of its own.
const TAB_SIZE: (f32, f32) = (900.0, 480.0);

/// The page alone, without the gallery around it.
struct Stage {
    view: AnyView,
}

impl Render for Stage {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let colors = &cx.theme().colors;

        div()
            .size_full()
            .p(tokens::SPACE_4)
            .bg(colors.bg)
            .text_color(colors.ink)
            .text_style(tokens::TEXT_BODY)
            .child(self.view.clone())
    }
}

/// Longer than any entry animation or fade (`FAST` is 120ms, the download bar 200ms).
const SETTLE: Duration = Duration::from_millis(400);

/// What to take a picture of.
pub struct Target<'a> {
    pub density: Density,
    /// The whole gallery window and not only the page.
    pub framed: bool,
    /// The module name of the component. Default: the first of the catalog.
    pub name: Option<&'a str>,
    /// The title of the section to scroll to, in the gallery.
    pub section: Option<&'a str>,
    /// Another tab than Overview, alone or scrolled to in the gallery.
    pub tab: Option<&'a str>,
}

pub fn take(path: &str, target: Target, appearance: Appearance, steps: &str) -> Result<()> {
    let Target {
        density,
        framed,
        name,
        section,
        tab,
    } = target;
    let name = name.unwrap_or(
        GROUPS[0].entries[0]
            .page
            .expect("the first entry has a GPUI page"),
    );
    let page: &'static Page = page(name);
    let alone_tab = tab.filter(|tab| *tab != OVERVIEW);
    let view = match alone_tab.filter(|_| !framed) {
        Some(tab) => {
            page.tabs
                .iter()
                .find(|candidate| candidate.label == tab)
                .unwrap_or_else(|| panic!("no tab named {tab} in {name}"))
                .view
        }
        None => page.view,
    };
    // In the gallery the density is for the examples only.
    let theme = Theme::new(
        appearance,
        if framed { Density::Default } else { density },
    );

    let text_system = gpui_platform::current_platform(true).text_system();
    let mut cx = HeadlessAppContext::with_platform(text_system, Arc::new(()), || {
        gpui_platform::current_headless_renderer()
    });
    cx.update(|cx| grid_gpui::init(theme, cx))?;
    cx.update(crate::pages::bind_shortcuts);

    let (width, height) = if framed {
        (1320.0, 820.0)
    } else if alone_tab.is_some() {
        TAB_SIZE
    } else {
        page.size
    };
    let window = cx.open_window(size(px(width), px(height)), |window, cx| {
        if framed {
            let gallery =
                cx.new(|cx| Gallery::new(Some(name), section.or(tab), density, window, cx));

            return root(gallery, window, cx);
        }

        let view = view(window, cx);
        let stage = cx.new(|_| Stage { view });

        root(stage, window, cx)
    })?;
    cx.update_window(window.into(), |_, window, _| window.activate_window())?;
    cx.run_until_parked();

    for step in steps
        .split(';')
        .map(str::trim)
        .filter(|step| !step.is_empty())
    {
        let (action, value) = step.split_once(' ').unwrap_or((step, ""));

        if action == "wait" {
            cx.advance_clock(Duration::from_millis(value.parse()?));
        } else {
            cx.update_window(window.into(), |_, window, cx| {
                run(action, value, window, cx);
            })?;
        }

        cx.run_until_parked();
    }

    // Entry animations and fades run on the test clock: let them end so the picture shows the
    // page at rest, as the eye sees it a moment after it opens.
    cx.update_window(window.into(), |_, window, cx| window.draw(cx).clear(cx))?;
    cx.advance_clock(SETTLE);
    cx.run_until_parked();
    cx.update_window(window.into(), |_, window, cx| window.draw(cx).clear(cx))?;
    cx.capture_screenshot(window.into())?.save(path)?;

    Ok(())
}

fn run(action: &str, value: &str, window: &mut Window, cx: &mut App) {
    match action {
        "keys" => {
            for key in value.split(' ') {
                let os = cx.platform_info().os;
                let keystroke = Keystroke::parse_with_os(key, os).expect("a valid key");
                window.dispatch_keystroke(keystroke, cx);
            }
        }
        "hover" => move_to(parse_point(value), None, window, cx),
        "click" => press(value, MouseButton::Left, window, cx),
        "right-click" => press(value, MouseButton::Right, window, cx),
        "down" => button_down(parse_point(value), MouseButton::Left, window, cx),
        "move" => move_to(parse_point(value), Some(MouseButton::Left), window, cx),
        "up" => button_up(parse_point(value), MouseButton::Left, window, cx),
        "drag" => {
            let (from, to) = value.split_once(' ').expect("drag x,y x,y");
            let (from, to) = (parse_point(from), parse_point(to));
            let middle = point((from.x + to.x) / 2.0, (from.y + to.y) / 2.0);

            move_to(from, None, window, cx);
            button_down(from, MouseButton::Left, window, cx);
            move_to(middle, Some(MouseButton::Left), window, cx);
            move_to(to, Some(MouseButton::Left), window, cx);
            button_up(to, MouseButton::Left, window, cx);
        }
        _ => panic!("unknown step {action}"),
    }
}

fn parse_point(value: &str) -> Point<Pixels> {
    let (x, y) = value.split_once(',').expect("x,y");

    point(
        px(x.parse().expect("a number")),
        px(y.parse().expect("a number")),
    )
}

fn press(value: &str, button: MouseButton, window: &mut Window, cx: &mut App) {
    let position = parse_point(value);

    move_to(position, None, window, cx);
    button_down(position, button, window, cx);
    button_up(position, button, window, cx);
}

fn move_to(
    position: Point<Pixels>,
    pressed_button: Option<MouseButton>,
    window: &mut Window,
    cx: &mut App,
) {
    let event = MouseMoveEvent {
        position,
        pressed_button,
        modifiers: Modifiers::default(),
    };

    window.dispatch_event(PlatformInput::MouseMove(event), cx);
    window.draw(cx).clear(cx);
}

fn button_down(position: Point<Pixels>, button: MouseButton, window: &mut Window, cx: &mut App) {
    let event = MouseDownEvent {
        position,
        button,
        modifiers: Modifiers::default(),
        click_count: 1,
        first_mouse: false,
    };

    window.dispatch_event(PlatformInput::MouseDown(event), cx);
    window.draw(cx).clear(cx);
}

fn button_up(position: Point<Pixels>, button: MouseButton, window: &mut Window, cx: &mut App) {
    let event = MouseUpEvent {
        position,
        button,
        modifiers: Modifiers::default(),
        click_count: 1,
    };

    window.dispatch_event(PlatformInput::MouseUp(event), cx);
    window.draw(cx).clear(cx);
}
