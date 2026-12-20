use super::alert::{Alert, AlertContent, AlertTitle};
use super::button::Button;
use super::code_block::MONO_ADVANCE;
use super::field::Field;
use super::icon::Icon;
use super::pointer::bounds_slot;
use super::qr_code::QrCode;
use super::send_matrix::width_probe;
use super::spinner::Spinner;
use super::{Size, Tone};
use crate::core::pix::{self, PixPayload};
use crate::icon_name::IconName;
use crate::strings::ActiveStrings;
use crate::text::Text;
use crate::theme::ActiveTheme;
use crate::tokens;
use gpui::{
    App, Bounds, ClipboardItem, Context, Div, ElementId, FontWeight, IntoElement, Pixels,
    RenderOnce, Role, SharedString, Task, TextAlign, Window, canvas, div, prelude::*, px,
};
use std::cell::Cell;
use std::rc::Rc;
use std::time::{Duration, Instant};

/// Below this width the QR code sits above the details.
const STACK_BELOW: Pixels = px(520.0);
const COPIED_FOR: Duration = Duration::from_millis(1500);
/// A tick lands this long after the second changes, so the count never shows the old second.
const TICK_MARGIN: Duration = Duration::from_millis(5);

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum PixStatus {
    #[default]
    Waiting,
    Paid,
    Expired,
}

/// The "copia e cola" code of a payment: a ready string, or the fields to build it from.
#[derive(Clone, Debug)]
pub enum PixCode {
    Payload(SharedString),
    Fields(PixPayload),
}

impl From<&str> for PixCode {
    fn from(payload: &str) -> Self {
        Self::Payload(payload.to_owned().into())
    }
}

impl From<String> for PixCode {
    fn from(payload: String) -> Self {
        Self::Payload(payload.into())
    }
}

impl From<SharedString> for PixCode {
    fn from(payload: SharedString) -> Self {
        Self::Payload(payload)
    }
}

impl From<PixPayload> for PixCode {
    fn from(fields: PixPayload) -> Self {
        Self::Fields(fields)
    }
}

type CopyHandler = Rc<dyn Fn(&str, &mut Window, &mut App)>;
type Handler = Rc<dyn Fn(&mut Window, &mut App)>;

/// Everything a payer needs to pay with Pix: the amount, the QR code, the "copia e cola" code
/// with a Copy button, a countdown and the state of the payment.
///
/// The app tells when the payment was received with [`status`](Self::status).
#[derive(IntoElement)]
pub struct PixPayment {
    id: ElementId,
    amount: Option<f64>,
    code: PixCode,
    expires_at: Option<Instant>,
    now: Option<Instant>,
    on_copy: Option<CopyHandler>,
    on_expire: Option<Handler>,
    on_regenerate: Option<Handler>,
    side: Pixels,
    status: Option<PixStatus>,
}

impl PixPayment {
    pub fn new(id: impl Into<ElementId>, code: impl Into<PixCode>) -> Self {
        Self {
            id: id.into(),
            amount: None,
            code: code.into(),
            expires_at: None,
            now: None,
            on_copy: None,
            on_expire: None,
            on_regenerate: None,
            side: px(192.0),
            status: None,
        }
    }

    /// Sets the amount to show, rounded once to cents. It is only shown: a ready payload keeps its
    /// own. Fields built from a [`PixPayload`] show its amount without this.
    pub fn amount(mut self, amount: f64) -> Self {
        self.amount = Some(amount);
        self
    }

    /// Shows a countdown and ends the code when it reaches zero. Make it from the clock of the
    /// app: `cx.background_executor().now() + Duration::from_secs(900)`.
    pub fn expires_at(mut self, expires_at: Instant) -> Self {
        self.expires_at = Some(expires_at);
        self
    }

    /// Fixes the clock of the countdown, which then runs no timer. For tests and still pictures.
    pub fn now(mut self, now: Instant) -> Self {
        self.now = Some(now);
        self
    }

    /// Runs after the code was copied to the clipboard, with the code.
    pub fn on_copy(mut self, handler: impl Fn(&str, &mut Window, &mut App) + 'static) -> Self {
        self.on_copy = Some(Rc::new(handler));
        self
    }

    /// Runs once when the countdown reaches zero, unless the payment was paid.
    pub fn on_expire(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_expire = Some(Rc::new(handler));
        self
    }

    /// Runs when the payer asks for a new code from the expired state.
    pub fn on_regenerate(mut self, handler: impl Fn(&mut Window, &mut App) + 'static) -> Self {
        self.on_regenerate = Some(Rc::new(handler));
        self
    }

    /// QR size in px. Defaults to 192.
    pub fn size(mut self, side: impl Into<Pixels>) -> Self {
        self.side = side.into();
        self
    }

    /// Without it the code is waiting until the countdown ends.
    pub fn status(mut self, status: PixStatus) -> Self {
        self.status = Some(status);
        self
    }
}

/// Whole seconds left, rounded up as the countdown shows them.
fn seconds_left(expires_at: Instant, now: Instant) -> u64 {
    let left = expires_at.saturating_duration_since(now);

    left.as_secs() + u64::from(left.subsec_nanos() > 0)
}

/// What the payer sees: paid wins, then expired by the app or by the countdown.
fn resolve(status: Option<PixStatus>, left: Option<u64>) -> PixStatus {
    match status {
        Some(PixStatus::Paid) => PixStatus::Paid,
        Some(PixStatus::Expired) => PixStatus::Expired,
        _ if left == Some(0) => PixStatus::Expired,
        _ => PixStatus::Waiting,
    }
}

/// How long until the countdown shows another second.
fn next_tick(expires_at: Instant, now: Instant) -> Option<Duration> {
    let left = expires_at.saturating_duration_since(now);

    if left.is_zero() {
        return None;
    }

    let into_second = Duration::from_millis(u64::from(left.subsec_millis()));
    let wait = if into_second.is_zero() {
        Duration::from_secs(1)
    } else {
        into_second
    };

    Some(wait + TICK_MARGIN)
}

/// What lives while the payment is on screen: the width, the clock tick and the copied mark.
struct PixState {
    copied: bool,
    fired_for: Option<Instant>,
    width: Rc<Cell<Pixels>>,
    ticker: Option<Task<()>>,
    ticking_for: Option<Instant>,
    _reset_copied: Option<Task<()>>,
}

impl PixState {
    fn new() -> Self {
        Self {
            copied: false,
            fired_for: None,
            width: Rc::new(Cell::new(Pixels::ZERO)),
            ticker: None,
            ticking_for: None,
            _reset_copied: None,
        }
    }

    /// Runs the clock while a countdown is live, and stops it when it is not.
    fn tick(&mut self, live: Option<Instant>, window: &Window, cx: &mut Context<Self>) {
        let Some(expires_at) = live else {
            self.ticker = None;
            self.ticking_for = None;

            return;
        };

        if self.ticking_for == Some(expires_at) {
            return;
        }

        self.ticking_for = Some(expires_at);
        self.ticker = Some(cx.spawn_in(window, async move |this, cx| {
            loop {
                let now = cx.background_executor().now();
                let Some(wait) = next_tick(expires_at, now) else {
                    break;
                };

                cx.background_executor().timer(wait).await;

                if this.update(cx, |_, cx| cx.notify()).is_err() {
                    break;
                }
            }
        }));
    }

    fn mark_copied(&mut self, cx: &mut Context<Self>) {
        self.copied = true;
        self._reset_copied = Some(cx.spawn(async move |this, cx| {
            cx.background_executor().timer(COPIED_FOR).await;
            this.update(cx, |state, cx| {
                state.copied = false;
                cx.notify();
            })
            .ok();
        }));
        cx.notify();
    }
}

impl RenderOnce for PixPayment {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let state = window.use_keyed_state((self.id.clone(), "pix"), cx, |_, _| PixState::new());
        let code_span = bounds_slot((self.id.clone(), "code-span"), window, cx);
        let clock = self.now.unwrap_or_else(|| cx.background_executor().now());
        let left = self
            .expires_at
            .map(|expires_at| seconds_left(expires_at, clock));
        let status = resolve(self.status, left);
        let is_waiting = status == PixStatus::Waiting;
        let live = self.expires_at.filter(|_| self.now.is_none() && is_waiting);

        state.update(cx, |state, cx| state.tick(live, window, cx));

        let timed_out = left == Some(0) && self.status != Some(PixStatus::Paid);

        if let (true, Some(expires_at)) = (timed_out, self.expires_at) {
            let first = state.update(cx, |state, _| {
                state.fired_for.replace(expires_at) != Some(expires_at)
            });

            if let (true, Some(handler)) = (first, self.on_expire.clone()) {
                window.defer(cx, move |window, cx| handler(window, cx));
            }
        } else {
            state.update(cx, |state, _| state.fired_for = None);
        }

        let (code, error) = match &self.code {
            PixCode::Payload(payload) => (Some(payload.clone()), None),
            PixCode::Fields(fields) => match fields.build() {
                Ok(code) => (Some(code.into()), None),
                Err(error) => (None, Some(error.to_string())),
            },
        };
        let amount = self.amount.or(match &self.code {
            PixCode::Fields(fields) => fields.amount,
            PixCode::Payload(_) => None,
        });
        let copied = state.read(cx).copied;
        let stacked =
            state.read(cx).width.get() < STACK_BELOW && state.read(cx).width.get() > Pixels::ZERO;
        let colors = cx.theme().colors.clone();
        let density = cx.theme().density;
        let label_size = density.text_size() - px(1.0);
        let label = |text: SharedString| {
            div()
                .text_size(label_size)
                .line_height(density.line_height())
                .text_color(colors.ink_muted)
                .child(text)
        };
        let width = state.read(cx).width.clone();

        let media = match (&code, status) {
            (None, _) => None,
            (Some(_), PixStatus::Paid) => Some(state_tile(self.side, true, cx)),
            (Some(_), PixStatus::Expired) => Some(state_tile(self.side, false, cx)),
            (Some(code), PixStatus::Waiting) => Some(
                QrCode::new((self.id.clone(), "qr"), code.clone())
                    .size(self.side)
                    .label(cx.text(Text::PixQrLabel))
                    .into_any_element(),
            ),
        };

        let head = div()
            .flex()
            .flex_wrap()
            .items_end()
            .justify_between()
            .gap_x(tokens::SPACE_6)
            .gap_y(tokens::SPACE_3)
            .when_some(amount, |head, amount| {
                head.child(
                    column(px(4.0))
                        .child(label(cx.text(Text::PixAmount)))
                        .child(
                            div()
                                .text_size(px(24.0))
                                .line_height(px(30.0))
                                .font_weight(FontWeight::SEMIBOLD)
                                .font_features(crate::shared::tabular())
                                .whitespace_nowrap()
                                .child(pix::format_brl(amount)),
                        ),
                )
            })
            .when_some(left.filter(|_| is_waiting), |head, left| {
                head.child(
                    column(px(4.0))
                        .child(label(cx.text(Text::PixExpiresIn)))
                        .child(
                            div()
                                .id("timer")
                                .role(Role::Timer)
                                .font_family(tokens::FONT_MONO)
                                .font_weight(FontWeight::MEDIUM)
                                .text_size(px(20.0))
                                .line_height(px(30.0))
                                .font_features(crate::shared::tabular())
                                .child(pix::clock(left)),
                        ),
                )
            });

        let main = column(tokens::SPACE_4)
            .flex_1()
            .min_w_0()
            .p(tokens::SPACE_4)
            .when_some(error, |main, message| {
                main.child(
                    Alert::new()
                        .tone(Tone::Danger)
                        .child(AlertTitle::new(cx.text(Text::PixError)))
                        .child(AlertContent::new(message)),
                )
            })
            .when(code.is_some(), |main| main.child(head))
            .when(code.is_some() && is_waiting, |main| {
                main.child(
                    div()
                        .id("waiting")
                        .role(Role::Status)
                        .flex()
                        .items_center()
                        .gap(tokens::SPACE_2)
                        .text_color(colors.ink_muted)
                        .child(Spinner::new("spinner").decorative().size(Size::Sm))
                        .child(cx.text(Text::PixWaiting)),
                )
            })
            .when(code.is_some() && status == PixStatus::Paid, |main| {
                main.child(
                    Alert::new()
                        .tone(Tone::Success)
                        .child(AlertTitle::new(cx.text(Text::PixPaid)))
                        .child(AlertContent::new(cx.text(Text::PixPaidHint))),
                )
            })
            .when(code.is_some() && status == PixStatus::Expired, |main| {
                let regenerate = self.on_regenerate.clone();

                main.child(
                    Alert::new()
                        .tone(Tone::Warning)
                        .child(AlertTitle::new(cx.text(Text::PixExpired)))
                        .child(AlertContent::new(cx.text(Text::PixExpiredHint)))
                        .actions(
                            Button::new("regenerate", cx.text(Text::PixRegenerate))
                                .size(Size::Sm)
                                .on_click(move |_, window, cx| {
                                    if let Some(handler) = &regenerate {
                                        handler(window, cx);
                                    }
                                }),
                        ),
                )
            })
            .when_some(code.clone().filter(|_| is_waiting), |main, code| {
                let on_copy = self.on_copy.clone();
                let state = state.clone();
                let copied_text = cx.text(Text::PixCopied);
                let (icon, text) = if copied {
                    (IconName::Check, copied_text.clone())
                } else {
                    (IconName::ContentCopy, cx.text(Text::PixCopy))
                };

                main.child(
                    column(tokens::SPACE_3)
                        .items_start()
                        .child(
                            div().w_full().child(
                                Field::new()
                                    .label(cx.text(Text::PixCodeLabel))
                                    .child(code_box(
                                        &code,
                                        density.text_size() - px(1.0),
                                        code_span.clone(),
                                        cx,
                                    )),
                            ),
                        )
                        .child(Button::new("copy", text).icon(icon).on_click({
                            let code = code.clone();

                            move |_, window, cx| {
                                cx.write_to_clipboard(ClipboardItem::new_string(code.to_string()));
                                state.update(cx, |state, cx| state.mark_copied(cx));

                                if let Some(handler) = &on_copy {
                                    handler(&code, window, cx);
                                }
                            }
                        }))
                        .child(
                            div()
                                .id("copied")
                                .role(Role::Status)
                                .absolute()
                                .when(copied, |status| status.aria_label(copied_text)),
                        ),
                )
            })
            .when(code.is_some() && is_waiting, |main| {
                main.child(steps(label(cx.text(Text::PixStepsTitle)), cx))
            });

        div()
            .id(self.id)
            .role(Role::Group)
            .aria_label(cx.text(Text::PixTitle))
            .relative()
            .flex()
            .when(stacked, |frame| frame.flex_col())
            .w_full()
            .border_1()
            .border_color(colors.line)
            .bg(colors.bg)
            .text_color(colors.ink)
            .font_family(tokens::FONT_SANS)
            .text_size(density.text_size())
            .line_height(density.line_height())
            .when_some(media, |frame, media| {
                frame.child(
                    div()
                        .flex()
                        .flex_none()
                        .justify_center()
                        .items_start()
                        .p(tokens::SPACE_4)
                        .bg(colors.surface)
                        .when(stacked, |tile| tile.items_center().border_b_1())
                        .when(!stacked, |tile| tile.border_r_1())
                        .border_color(colors.line)
                        .child(media),
                )
            })
            .child(main)
            .child(
                canvas(
                    move |bounds, window, _| {
                        if width.replace(bounds.size.width) != bounds.size.width {
                            window.refresh();
                        }
                    },
                    |_, _, _, _| {},
                )
                .absolute()
                .top_0()
                .left_0()
                .size_full(),
            )
    }
}

fn column(gap: Pixels) -> Div {
    div().flex().flex_col().gap(gap)
}

/// The square that takes the place of the QR code once the payment is paid or expired.
fn state_tile(side: Pixels, paid: bool, cx: &App) -> gpui::AnyElement {
    let colors = &cx.theme().colors;
    let (background, color, icon) = if paid {
        (colors.success_bg, colors.success, IconName::CheckCircle)
    } else {
        (colors.warning_bg, colors.warning, IconName::Warning)
    };

    div()
        .flex()
        .flex_none()
        .items_center()
        .justify_center()
        .size(side)
        .border_1()
        .border_color(colors.line)
        .bg(background)
        .text_color(color)
        .child(Icon::new(icon).size(px(48.0)))
        .into_any_element()
}

/// The locked box that shows the code the payer can paste in the bank app.
fn code_box(code: &SharedString, size: Pixels, span: Rc<Cell<Bounds<Pixels>>>, cx: &App) -> Div {
    let colors = &cx.theme().colors;
    let padding = cx.theme().density.control_padding();
    let inner = f32::from(span.get().size.width) - 2.0 * f32::from(padding);

    div()
        .relative()
        .w_full()
        .min_w_0()
        .overflow_hidden()
        .min_h(px(98.0))
        .px(padding)
        .py(px(8.0))
        .border_1()
        .border_color(colors.line)
        .bg(colors.surface)
        .font_family(tokens::FONT_MONO)
        .text_size(size)
        .line_height(cx.theme().density.line_height())
        .text_align(TextAlign::Left)
        .child(width_probe(span))
        .child(div().w_0().min_w_full().children(break_anywhere(
            code,
            f32::from(size) * MONO_ADVANCE,
            inner,
        )))
}

/// The rows of `code` cut after as many characters as fit in `width`, like CSS
/// `word-break: break-all`. The code is ASCII, so no glyph is split. Elements per character
/// would have their widths rounded to whole pixels and drift from the browser.
fn break_anywhere(code: &SharedString, advance: f32, width: f32) -> Vec<Div> {
    let letters: Vec<char> = code.chars().collect();
    let fit = if width > advance {
        (width / advance + 1e-3) as usize
    } else {
        letters.len().max(1)
    };

    letters
        .chunks(fit)
        .map(|row| {
            div()
                .whitespace_nowrap()
                .child(row.iter().collect::<String>())
        })
        .collect()
}

fn steps(title: Div, cx: &App) -> Div {
    let colors = &cx.theme().colors;
    let rows = [Text::PixStep1, Text::PixStep2, Text::PixStep3]
        .into_iter()
        .enumerate()
        .map(|(index, text)| {
            div()
                .flex()
                .child(
                    div()
                        .w(tokens::SPACE_6)
                        .flex_none()
                        .pr(px(4.0))
                        .text_align(TextAlign::Right)
                        .child(format!("{}.", index + 1)),
                )
                .child(div().flex_1().child(cx.text(text)))
        });

    column(tokens::SPACE_2)
        .child(title.font_weight(FontWeight::NORMAL))
        .child(column(px(4.0)).text_color(colors.ink_muted).children(rows))
}

#[cfg(test)]
mod tests {
    use super::{PixStatus, next_tick, resolve, seconds_left};
    use std::time::{Duration, Instant};

    #[test]
    fn seconds_round_up() {
        let now = Instant::now();

        assert_eq!(seconds_left(now + Duration::from_millis(872_400), now), 873);
        assert_eq!(seconds_left(now + Duration::from_secs(872), now), 872);
        assert_eq!(seconds_left(now, now + Duration::from_secs(5)), 0);
    }

    #[test]
    fn paid_wins_and_zero_expires() {
        assert_eq!(resolve(None, None), PixStatus::Waiting);
        assert_eq!(resolve(None, Some(3)), PixStatus::Waiting);
        assert_eq!(resolve(None, Some(0)), PixStatus::Expired);
        assert_eq!(
            resolve(Some(PixStatus::Waiting), Some(0)),
            PixStatus::Expired
        );
        assert_eq!(
            resolve(Some(PixStatus::Expired), Some(9)),
            PixStatus::Expired
        );
        assert_eq!(resolve(Some(PixStatus::Paid), Some(0)), PixStatus::Paid);
    }

    #[test]
    fn the_tick_lands_just_after_the_second_changes() {
        let now = Instant::now();

        assert_eq!(
            next_tick(now + Duration::from_millis(2400), now),
            Some(Duration::from_millis(405))
        );
        assert_eq!(
            next_tick(now + Duration::from_secs(3), now),
            Some(Duration::from_millis(1005))
        );
        assert_eq!(next_tick(now, now), None);
    }
}
