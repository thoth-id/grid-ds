use gpui::{
    AppContext, ClipboardItem, Context, Entity, Focusable, IntoElement, Modifiers, MouseButton,
    Pixels, Point, Render, TestAppContext, VisualTestContext, Window, div, point, prelude::*, px,
};
use grid_gpui::{
    Appearance, Density, Field, Input, InputEmail, InputEvent, InputMask, InputNumber, InputOtp,
    InputPassword, InputSearch, InputState, InputTel, InputTextArea, InputUrl, MaskDefinition,
    OtpPattern, Theme,
};
use std::cell::RefCell;
use std::rc::Rc;
use std::time::Duration;

struct Fields {
    name: Entity<InputState>,
    email: Entity<InputState>,
    url: Entity<InputState>,
    password: Entity<InputState>,
    search: Entity<InputState>,
    notes: Entity<InputState>,
    cpf: Entity<InputState>,
    phone: Entity<InputState>,
    quantity: Entity<InputState>,
    code: Entity<InputState>,
    locked: Entity<InputState>,
}

fn line(window: &mut Window, cx: &mut Context<Fields>) -> Entity<InputState> {
    cx.new(|cx| InputState::new(window, cx))
}

impl Fields {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let fields = Self {
            name: line(window, cx),
            email: line(window, cx),
            url: line(window, cx),
            password: line(window, cx),
            search: line(window, cx),
            notes: cx.new(|cx| InputState::multi_line(window, cx)),
            cpf: line(window, cx),
            phone: line(window, cx),
            quantity: line(window, cx),
            code: line(window, cx),
            locked: line(window, cx),
        };

        fields
            .quantity
            .update(cx, |state, cx| state.set_number(Some(3.0), window, cx));
        fields
            .locked
            .update(cx, |state, cx| state.set_value("fixed", window, cx));

        fields
    }
}

impl Render for Fields {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .size_full()
            .child(Input::new("name", &self.name).required(true))
            .child(InputEmail::new("email", &self.email))
            .child(InputUrl::new("url", &self.url))
            .child(InputPassword::new("password", &self.password))
            .child(InputSearch::new("search", &self.search))
            .child(InputTextArea::new("notes", &self.notes))
            .child(InputMask::new("cpf", &self.cpf, MaskDefinition::cpf()))
            .child(InputTel::new("phone", &self.phone))
            .child(
                InputNumber::new("quantity", &self.quantity)
                    .min(1.0)
                    .max(99.0),
            )
            .child(
                InputOtp::new("code", &self.code)
                    .length(6)
                    .pattern(OtpPattern::Alphanumeric),
            )
            .child(Input::new("locked", &self.locked).locked(true))
    }
}

fn open(cx: &mut TestAppContext) -> (Entity<Fields>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (fields, cx) = cx.add_window_view(|window, cx| Fields::new(window, cx));

    cx.update(|window, _| window.activate_window());
    cx.run_until_parked();

    (fields, cx)
}

fn field(
    cx: &mut VisualTestContext,
    fields: &Entity<Fields>,
    pick: fn(&Fields) -> &Entity<InputState>,
) -> Entity<InputState> {
    fields.read_with(cx, |fields, _| pick(fields).clone())
}

fn focus(cx: &mut VisualTestContext, state: &Entity<InputState>) {
    cx.update(|window, cx| state.update(cx, |state, cx| state.focus(window, cx)));
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

fn value(cx: &mut VisualTestContext, state: &Entity<InputState>) -> String {
    state.read_with(cx, |state, _| state.value().to_string())
}

fn text(cx: &mut VisualTestContext, state: &Entity<InputState>) -> String {
    state.read_with(cx, |state, _| state.text().to_string())
}

fn blur(cx: &mut VisualTestContext, fields: &Entity<Fields>) {
    let other = field(cx, fields, |fields| &fields.locked);

    focus(cx, &other);
    cx.run_until_parked();
}

#[gpui::test]
fn typing_fills_the_state_and_reports_changes(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let name = field(cx, &fields, |fields| &fields.name);
    let events = Rc::new(RefCell::new(Vec::new()));
    let log = events.clone();

    cx.update(|_, cx| {
        cx.subscribe(&name, move |_, event: &InputEvent, _| {
            log.borrow_mut().push(*event)
        })
        .detach();
    });
    focus(cx, &name);
    cx.simulate_input("Ana");

    assert_eq!(value(cx, &name), "Ana");
    assert_eq!(
        *events.borrow(),
        [
            InputEvent::Focus,
            InputEvent::Change,
            InputEvent::Change,
            InputEvent::Change
        ]
    );
}

#[gpui::test]
fn setting_the_value_is_silent(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let name = field(cx, &fields, |fields| &fields.name);
    let events = Rc::new(RefCell::new(Vec::new()));
    let log = events.clone();

    cx.update(|window, cx| {
        cx.subscribe(&name, move |_, event: &InputEvent, _| {
            log.borrow_mut().push(*event)
        })
        .detach();
        name.update(cx, |state, cx| state.set_value("Q4 report", window, cx));
    });

    assert_eq!(value(cx, &name), "Q4 report");
    assert!(events.borrow().is_empty());
}

#[gpui::test]
fn enter_is_reported_by_single_line_fields(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let name = field(cx, &fields, |fields| &fields.name);
    let enters = Rc::new(RefCell::new(0));
    let count = enters.clone();

    cx.update(|_, cx| {
        cx.subscribe(&name, move |_, event: &InputEvent, _| {
            if *event == InputEvent::Enter {
                *count.borrow_mut() += 1;
            }
        })
        .detach();
    });
    focus(cx, &name);
    cx.simulate_keystrokes("enter");

    assert_eq!(*enters.borrow(), 1);
}

#[gpui::test]
fn a_field_is_touched_once_it_loses_focus(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let name = field(cx, &fields, |fields| &fields.name);
    let email = field(cx, &fields, |fields| &fields.email);

    focus(cx, &name);
    assert!(!name.read_with(cx, |state, _| state.is_touched()));

    focus(cx, &email);
    cx.run_until_parked();

    assert!(name.read_with(cx, |state, _| state.is_touched()));
    assert!(!email.read_with(cx, |state, _| state.is_touched()));
}

#[gpui::test]
fn the_text_area_keeps_its_line_breaks(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let notes = field(cx, &fields, |fields| &fields.notes);

    focus(cx, &notes);
    cx.simulate_input("one");
    cx.simulate_keystrokes("enter");
    cx.simulate_input("two");

    assert_eq!(value(cx, &notes), "one\ntwo");
}

#[gpui::test]
fn escape_clears_a_search_and_the_clear_button_goes_away(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let search = field(cx, &fields, |fields| &fields.search);

    focus(cx, &search);
    cx.simulate_input("acme");
    assert_eq!(value(cx, &search), "acme");

    cx.simulate_keystrokes("escape");

    assert_eq!(value(cx, &search), "");
}

#[gpui::test]
fn a_locked_field_keeps_focus_but_ignores_typing(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let locked = field(cx, &fields, |fields| &fields.locked);

    focus(cx, &locked);
    cx.simulate_input("x");
    cx.simulate_keystrokes("backspace");

    assert!(cx.update(|window, cx| locked.read(cx).is_focused(window)));
    assert_eq!(value(cx, &locked), "fixed");
}

#[gpui::test]
fn a_mask_formats_while_typing_and_the_value_is_the_raw_text(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let cpf = field(cx, &fields, |fields| &fields.cpf);

    focus(cx, &cpf);
    cx.simulate_input("12345678909");

    assert_eq!(text(cx, &cpf), "123.456.789-09");
    assert_eq!(value(cx, &cpf), "12345678909");

    cx.simulate_input("55");

    assert_eq!(text(cx, &cpf), "123.456.789-09");
}

#[gpui::test]
fn a_mask_drops_what_does_not_fit_its_slots(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let cpf = field(cx, &fields, |fields| &fields.cpf);

    focus(cx, &cpf);
    cx.simulate_input("1a2b3");

    assert_eq!(text(cx, &cpf), "123");
}

#[gpui::test]
fn backspace_over_a_separator_removes_the_digit_before_it(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let cpf = field(cx, &fields, |fields| &fields.cpf);

    focus(cx, &cpf);
    cx.simulate_input("1234");
    assert_eq!(text(cx, &cpf), "123.4");

    cx.simulate_keystrokes("left backspace");

    assert_eq!(value(cx, &cpf), "124");
    assert_eq!(text(cx, &cpf), "124");

    cx.simulate_keystrokes("backspace");

    assert_eq!(value(cx, &cpf), "14");
}

#[gpui::test]
fn a_backspace_at_the_start_does_not_make_the_next_rejected_digit_delete(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let cpf = field(cx, &fields, |fields| &fields.cpf);

    focus(cx, &cpf);
    cx.simulate_input("12345678909");
    cx.simulate_keystrokes("home backspace end");
    cx.simulate_input("5");

    assert_eq!(value(cx, &cpf), "12345678909");

    cx.simulate_keystrokes("end delete");
    cx.simulate_input("5");

    assert_eq!(value(cx, &cpf), "12345678909");
}

#[gpui::test]
fn typing_in_the_middle_of_a_mask_keeps_the_caret(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let cpf = field(cx, &fields, |fields| &fields.cpf);

    focus(cx, &cpf);
    cx.simulate_input("1245");
    cx.simulate_keystrokes("left left left");
    cx.simulate_input("3");

    assert_eq!(text(cx, &cpf), "123.45");

    cx.simulate_input("9");

    assert_eq!(text(cx, &cpf), "123.945");
}

#[gpui::test]
fn the_phone_mask_drops_a_pasted_country_code(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let phone = field(cx, &fields, |fields| &fields.phone);

    focus(cx, &phone);
    cx.update(|_, cx| cx.write_to_clipboard(ClipboardItem::new_string("+55 11 91234-5678".into())));
    cx.simulate_keystrokes("secondary-v");

    assert_eq!(text(cx, &phone), "(11) 91234-5678");
    assert_eq!(value(cx, &phone), "11912345678");
}

#[gpui::test]
fn a_mask_formats_a_value_set_from_code(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let cpf = field(cx, &fields, |fields| &fields.cpf);

    cx.update(|window, cx| cpf.update(cx, |state, cx| state.set_value("52998224725", window, cx)));
    cx.update(|window, cx| window.draw(cx).clear(cx));

    assert_eq!(text(cx, &cpf), "529.982.247-25");
    assert_eq!(value(cx, &cpf), "52998224725");
}

#[gpui::test]
fn arrows_step_the_number_and_stop_at_the_bounds(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let quantity = field(cx, &fields, |fields| &fields.quantity);
    let number = |cx: &mut VisualTestContext| quantity.read_with(cx, |state, _| state.number());

    cx.update(|window, cx| window.draw(cx).clear(cx));
    focus(cx, &quantity);
    cx.simulate_keystrokes("up up");

    assert_eq!(number(cx), Some(5.0));
    assert_eq!(text(cx, &quantity), "5");

    cx.simulate_keystrokes("down down down down down");

    assert_eq!(number(cx), Some(1.0));

    cx.simulate_keystrokes("pageup");

    assert_eq!(number(cx), Some(11.0));

    cx.simulate_keystrokes("end");

    assert_eq!(number(cx), Some(99.0));

    cx.simulate_keystrokes("pageup");

    assert_eq!(number(cx), Some(99.0));

    cx.simulate_keystrokes("home");

    assert_eq!(number(cx), Some(1.0));
}

#[gpui::test]
fn a_number_is_clamped_when_the_field_loses_focus(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let quantity = field(cx, &fields, |fields| &fields.quantity);

    cx.update(|window, cx| window.draw(cx).clear(cx));
    focus(cx, &quantity);
    cx.simulate_keystrokes("cmd-a backspace");
    cx.simulate_input("150");

    assert_eq!(
        quantity.read_with(cx, |state, _| state.number()),
        Some(150.0)
    );

    blur(cx, &fields);

    assert_eq!(
        quantity.read_with(cx, |state, _| state.number()),
        Some(99.0)
    );
    assert_eq!(text(cx, &quantity), "99");
}

#[gpui::test]
fn an_empty_number_is_none_and_stepping_starts_from_zero(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let quantity = field(cx, &fields, |fields| &fields.quantity);

    cx.update(|window, cx| window.draw(cx).clear(cx));
    focus(cx, &quantity);
    cx.simulate_keystrokes("cmd-a backspace");

    assert_eq!(quantity.read_with(cx, |state, _| state.number()), None);

    blur(cx, &fields);

    assert_eq!(text(cx, &quantity), "");

    focus(cx, &quantity);
    cx.simulate_keystrokes("up");

    assert_eq!(quantity.read_with(cx, |state, _| state.number()), Some(1.0));
}

#[gpui::test]
fn an_otp_fills_cell_by_cell_and_reports_completion(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let code = field(cx, &fields, |fields| &fields.code);
    let events = Rc::new(RefCell::new(Vec::new()));
    let log = events.clone();

    cx.update(|_, cx| {
        cx.subscribe(&code, move |_, event: &InputEvent, _| {
            log.borrow_mut().push(*event)
        })
        .detach();
    });
    focus(cx, &code);
    cx.simulate_input("ab-12");

    assert_eq!(value(cx, &code), "AB12");
    assert!(!events.borrow().contains(&InputEvent::Complete));

    cx.simulate_input("c3");

    assert_eq!(value(cx, &code), "AB12C3");
    assert_eq!(
        events
            .borrow()
            .iter()
            .filter(|event| **event == InputEvent::Complete)
            .count(),
        1
    );

    cx.simulate_input("9");

    assert_eq!(value(cx, &code), "AB12C9");
}

#[gpui::test]
fn an_otp_takes_a_pasted_code_and_backspace_removes_from_the_end(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let code = field(cx, &fields, |fields| &fields.code);

    focus(cx, &code);
    cx.update(|_, cx| cx.write_to_clipboard(ClipboardItem::new_string("a1 b2-c3 extra".into())));
    cx.simulate_keystrokes("secondary-v");

    assert_eq!(value(cx, &code), "A1B2C3");

    cx.simulate_keystrokes("backspace");

    assert_eq!(value(cx, &code), "A1B2C");

    cx.simulate_keystrokes("backspace backspace");

    assert_eq!(value(cx, &code), "A1B");
}

#[gpui::test]
fn an_otp_edits_in_place_with_the_arrows(cx: &mut TestAppContext) {
    let (fields, cx) = open(cx);
    let code = field(cx, &fields, |fields| &fields.code);

    focus(cx, &code);
    cx.simulate_input("1234");
    cx.simulate_keystrokes("left left");
    cx.simulate_input("x");

    assert_eq!(value(cx, &code), "12X4");

    cx.simulate_keystrokes("left backspace");

    assert_eq!(value(cx, &code), "124");
}

struct Stepper {
    quantity: Entity<InputState>,
}

impl Render for Stepper {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(200.0)).child(
            InputNumber::new("quantity", &self.quantity)
                .min(0.0)
                .max(5.0),
        )
    }
}

const INCREASE: Point<Pixels> = Point {
    x: px(180.0),
    y: px(16.0),
};
const DECREASE: Point<Pixels> = Point {
    x: px(20.0),
    y: px(16.0),
};

fn stepper(cx: &mut TestAppContext) -> (Entity<InputState>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|window, cx| Stepper {
        quantity: cx.new(|cx| InputState::new(window, cx)),
    });

    cx.update(|window, _| window.activate_window());
    cx.run_until_parked();

    (view.read_with(cx, |view, _| view.quantity.clone()), cx)
}

fn quantity(cx: &mut VisualTestContext, state: &Entity<InputState>) -> Option<f64> {
    state.read_with(cx, |state, _| state.number())
}

#[gpui::test]
fn a_short_click_on_a_stepper_steps_once(cx: &mut TestAppContext) {
    let (state, cx) = stepper(cx);

    cx.simulate_mouse_down(INCREASE, MouseButton::Left, Modifiers::none());
    cx.simulate_mouse_up(INCREASE, MouseButton::Left, Modifiers::none());
    cx.executor().advance_clock(Duration::from_secs(2));
    cx.run_until_parked();

    assert_eq!(quantity(cx, &state), Some(1.0));
}

#[gpui::test]
fn holding_a_stepper_repeats_after_a_delay_until_the_bound(cx: &mut TestAppContext) {
    let (state, cx) = stepper(cx);

    cx.simulate_mouse_down(INCREASE, MouseButton::Left, Modifiers::none());
    cx.executor().advance_clock(Duration::from_millis(399));
    cx.run_until_parked();

    assert_eq!(quantity(cx, &state), Some(1.0));

    cx.executor().advance_clock(Duration::from_millis(1));
    cx.run_until_parked();

    assert_eq!(quantity(cx, &state), Some(2.0));

    cx.executor().advance_clock(Duration::from_millis(60));
    cx.run_until_parked();

    assert_eq!(quantity(cx, &state), Some(3.0));

    cx.executor().advance_clock(Duration::from_secs(5));
    cx.run_until_parked();

    assert_eq!(quantity(cx, &state), Some(5.0));

    cx.executor().advance_clock(Duration::from_secs(5));
    cx.run_until_parked();

    assert_eq!(quantity(cx, &state), Some(5.0));
}

#[gpui::test]
fn releasing_the_button_stops_the_repeat(cx: &mut TestAppContext) {
    let (state, cx) = stepper(cx);

    cx.simulate_mouse_down(DECREASE, MouseButton::Left, Modifiers::none());
    cx.executor().advance_clock(Duration::from_millis(400));
    cx.run_until_parked();
    cx.simulate_mouse_up(DECREASE, MouseButton::Left, Modifiers::none());

    let stopped = quantity(cx, &state);

    cx.executor().advance_clock(Duration::from_secs(2));
    cx.run_until_parked();

    assert_eq!(quantity(cx, &state), stopped);
}

#[gpui::test]
fn releasing_away_from_the_button_stops_the_repeat(cx: &mut TestAppContext) {
    let (state, cx) = stepper(cx);

    cx.simulate_mouse_down(INCREASE, MouseButton::Left, Modifiers::none());
    cx.executor().advance_clock(Duration::from_millis(400));
    cx.run_until_parked();
    cx.simulate_mouse_up(
        point(px(100.0), px(300.0)),
        MouseButton::Left,
        Modifiers::none(),
    );

    let stopped = quantity(cx, &state);

    cx.executor().advance_clock(Duration::from_secs(2));
    cx.run_until_parked();

    assert_eq!(quantity(cx, &state), stopped);
}

fn focused(cx: &mut VisualTestContext, state: &Entity<InputState>) -> bool {
    cx.update(|window, cx| state.read(cx).is_focused(window))
}

struct Labelled {
    name: Entity<InputState>,
}

impl Render for Labelled {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let focus = self.name.focus_handle(cx);

        div().w(px(300.0)).child(
            Field::new()
                .label("Full name")
                .target(&focus)
                .child(Input::new("name", &self.name)),
        )
    }
}

#[gpui::test]
fn clicking_the_label_focuses_the_input(cx: &mut TestAppContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (view, cx) = cx.add_window_view(|window, cx| Labelled {
        name: cx.new(|cx| InputState::new(window, cx)),
    });
    let name = view.read_with(cx, |view, _| view.name.clone());

    cx.update(|window, _| window.activate_window());
    cx.run_until_parked();

    assert!(!focused(cx, &name));

    cx.simulate_click(point(px(20.0), px(8.0)), Modifiers::none());
    cx.run_until_parked();

    assert!(focused(cx, &name));
}

struct NameField {
    state: Entity<InputState>,
    disabled: bool,
}

impl Render for NameField {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().child(
            Input::new("name", &self.state)
                .label("Name")
                .disabled(self.disabled),
        )
    }
}

fn name_field(disabled: bool, cx: &mut TestAppContext) -> &mut VisualTestContext {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (_, cx) = cx.add_window_view(|window, cx| NameField {
        state: cx.new(|cx| InputState::new(window, cx)),
        disabled,
    });

    cx.update(|window, cx| window.draw(cx).clear(cx));

    cx
}

#[gpui::test]
fn clicking_the_label_of_a_field_focuses_it(cx: &mut TestAppContext) {
    let cx = name_field(false, cx);

    cx.simulate_click(point(px(10.0), px(8.0)), Modifiers::default());

    assert!(cx.update(|window, cx| window.focused(cx).is_some()));
}

#[gpui::test]
fn clicking_the_label_of_a_disabled_field_focuses_nothing(cx: &mut TestAppContext) {
    let cx = name_field(true, cx);

    cx.simulate_click(point(px(10.0), px(8.0)), Modifiers::default());

    assert!(cx.update(|window, cx| window.focused(cx).is_none()));
}
