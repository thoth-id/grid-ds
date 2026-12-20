use gpui::{
    Context, Entity, IntoElement, Render, TestAppContext, VisualTestContext, Window, div,
    prelude::*,
};
use grid_gpui::{Appearance, Density, PixPayload, PixPayment, PixStatus, Theme};
use std::time::{Duration, Instant};

struct Checkout {
    copies: Vec<String>,
    expired: usize,
    expires_at: Option<Instant>,
    regenerated: usize,
    renders: usize,
    shown: bool,
    status: Option<PixStatus>,
}

impl Render for Checkout {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        self.renders += 1;

        let (copied, expired, regenerated) = (cx.entity(), cx.entity(), cx.entity());
        let mut payment = PixPayment::new(
            "pix",
            PixPayload::new("pagamentos@acme.com.br", "Acme Comércio Ltda", "São Paulo")
                .amount(349.9)
                .txid("PED20481"),
        )
        .on_copy(move |code, _, cx| {
            copied.update(cx, |checkout, _| checkout.copies.push(code.to_owned()));
        })
        .on_expire(move |_, cx| expired.update(cx, |checkout, _| checkout.expired += 1))
        .on_regenerate(move |_, cx| {
            regenerated.update(cx, |checkout, _| checkout.regenerated += 1)
        });

        if let Some(expires_at) = self.expires_at {
            payment = payment.expires_at(expires_at);
        }

        if let Some(status) = self.status {
            payment = payment.status(status);
        }

        div()
            .size_full()
            .when(self.shown, |page| page.child(payment))
    }
}

const PAYLOAD: &str = "00020126440014br.gov.bcb.pix0122pagamentos@acme.com.br5204000053039865406349.905802BR5918ACME COMERCIO LTDA6009SAO PAULO62120508PED2048163045B39";

fn open(
    cx: &mut TestAppContext,
    seconds: Option<u64>,
    status: Option<PixStatus>,
) -> (Entity<Checkout>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let now = cx.executor().now();
    let (checkout, cx) = cx.add_window_view(|_, _| Checkout {
        copies: Vec::new(),
        expired: 0,
        expires_at: seconds.map(|seconds| now + Duration::from_secs(seconds)),
        regenerated: 0,
        renders: 0,
        shown: true,
        status,
    });

    cx.update(|window, _| window.activate_window());
    cx.run_until_parked();

    (checkout, cx)
}

fn pass(cx: &mut VisualTestContext, seconds: u64) {
    cx.executor().advance_clock(Duration::from_secs(seconds));
    cx.run_until_parked();
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

fn press_enter(cx: &mut VisualTestContext) {
    cx.simulate_event(gpui::KeyDownEvent {
        keystroke: gpui::Keystroke::parse("enter").unwrap(),
        is_held: false,
        prefer_character_input: false,
    });
    cx.simulate_event(gpui::KeyUpEvent {
        keystroke: gpui::Keystroke::parse("enter").unwrap(),
    });
}

#[gpui::test]
fn the_countdown_ends_once_and_calls_on_expire(cx: &mut TestAppContext) {
    let (checkout, cx) = open(cx, Some(3), None);

    pass(cx, 2);
    assert_eq!(checkout.read_with(cx, |checkout, _| checkout.expired), 0);

    pass(cx, 2);
    assert_eq!(checkout.read_with(cx, |checkout, _| checkout.expired), 1);

    pass(cx, 30);
    assert_eq!(checkout.read_with(cx, |checkout, _| checkout.expired), 1);
}

#[gpui::test]
fn a_paid_payment_never_expires(cx: &mut TestAppContext) {
    let (checkout, cx) = open(cx, Some(3), Some(PixStatus::Paid));

    pass(cx, 10);

    assert_eq!(checkout.read_with(cx, |checkout, _| checkout.expired), 0);
}

#[gpui::test]
fn a_new_expiry_expires_again(cx: &mut TestAppContext) {
    let (checkout, cx) = open(cx, Some(1), None);

    pass(cx, 2);
    assert_eq!(checkout.read_with(cx, |checkout, _| checkout.expired), 1);

    let later = cx.executor().now() + Duration::from_secs(5);
    checkout.update(cx, |checkout, cx| {
        checkout.expires_at = Some(later);
        cx.notify();
    });
    pass(cx, 1);
    pass(cx, 6);

    assert_eq!(checkout.read_with(cx, |checkout, _| checkout.expired), 2);
}

#[gpui::test]
fn copy_writes_the_code_to_the_clipboard_and_reports_it(cx: &mut TestAppContext) {
    let (checkout, cx) = open(cx, None, None);

    cx.update(|window, cx| window.focus_next(cx));
    press_enter(cx);

    assert_eq!(
        checkout.read_with(cx, |checkout, _| checkout.copies.clone()),
        [PAYLOAD]
    );
    assert_eq!(
        cx.read_from_clipboard()
            .and_then(|item| item.text())
            .as_deref(),
        Some(PAYLOAD)
    );
}

#[gpui::test]
fn the_expired_state_offers_a_new_code(cx: &mut TestAppContext) {
    let (checkout, cx) = open(cx, None, Some(PixStatus::Expired));

    cx.update(|window, cx| window.focus_next(cx));
    press_enter(cx);

    assert_eq!(
        checkout.read_with(cx, |checkout, _| checkout.regenerated),
        1
    );
    assert!(cx.read_from_clipboard().is_none());
}

#[gpui::test]
fn the_clock_stops_when_the_payment_goes_away(cx: &mut TestAppContext) {
    let (checkout, cx) = open(cx, Some(600), None);
    let renders =
        |cx: &mut VisualTestContext| checkout.read_with(cx, |checkout, _| checkout.renders);
    let wait = |cx: &mut VisualTestContext, seconds: u64| {
        cx.executor().advance_clock(Duration::from_secs(seconds));
        cx.run_until_parked();
    };
    let before = renders(cx);

    wait(cx, 3);
    assert!(renders(cx) > before);

    checkout.update(cx, |checkout, cx| {
        checkout.shown = false;
        cx.notify();
    });
    wait(cx, 1);

    let hidden = renders(cx);

    wait(cx, 30);

    assert_eq!(renders(cx), hidden);
}
