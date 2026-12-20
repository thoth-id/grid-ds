//! The press logic of `HoldButton`: latch on a tap, stay on only while held.

/// Why a hold button changed.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum HoldHow {
    /// The button went down and turned on at once.
    Press,
    /// A short tap, so it stays on, or a tap on a latched button, so it turns off.
    Latch,
    /// A long press ended, so it turned off.
    Hold,
    /// The press was cut short by focus loss or a lost pointer, so it turned off.
    Cancel,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct HoldChange {
    pub pressed: bool,
    pub how: HoldHow,
}

/// What ending a press asks the caller to do.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum HoldEnd {
    Nothing,
    Change(HoldChange),
    /// Report the change once `release_delay` has passed, then call [`Hold::finish_wait`].
    After(HoldChange),
}

/// The state machine of a button that latches on a tap and stays on only while held: a press
/// turns it on at once, a short press latches it, a long one turns it off on release.
#[derive(Clone, Debug, Default)]
pub struct Hold {
    is_down: bool,
    was_pressed: bool,
    down_at_ms: f64,
    is_waiting: bool,
}

impl Hold {
    /// The pointer or key went down while the button was `pressed`. A repeat of an ongoing
    /// press does nothing.
    pub fn start(&mut self, pressed: bool, now_ms: f64) -> Option<HoldChange> {
        if self.is_down {
            return None;
        }

        self.is_waiting = false;
        self.is_down = true;
        self.was_pressed = pressed;
        self.down_at_ms = now_ms;

        (!pressed).then_some(HoldChange {
            pressed: true,
            how: HoldHow::Press,
        })
    }

    /// The press ended, or with `is_cancel` was lost. `threshold_ms` tells a tap from a hold.
    pub fn end(
        &mut self,
        is_cancel: bool,
        now_ms: f64,
        threshold_ms: f64,
        release_delay_ms: f64,
    ) -> HoldEnd {
        if !self.is_down {
            return HoldEnd::Nothing;
        }

        self.is_down = false;

        if self.was_pressed {
            return if is_cancel {
                HoldEnd::Nothing
            } else {
                HoldEnd::Change(HoldChange {
                    pressed: false,
                    how: HoldHow::Latch,
                })
            };
        }

        if is_cancel {
            return HoldEnd::Change(HoldChange {
                pressed: false,
                how: HoldHow::Cancel,
            });
        }

        if now_ms - self.down_at_ms < threshold_ms {
            return HoldEnd::Change(HoldChange {
                pressed: true,
                how: HoldHow::Latch,
            });
        }

        let release = HoldChange {
            pressed: false,
            how: HoldHow::Hold,
        };

        if release_delay_ms > 0.0 {
            self.is_waiting = true;

            return HoldEnd::After(release);
        }

        HoldEnd::Change(release)
    }

    /// The release delay is over. Returns whether the release still stands: a new press during
    /// the delay takes it back.
    pub fn finish_wait(&mut self) -> bool {
        std::mem::take(&mut self.is_waiting)
    }

    /// Whether a press is ongoing.
    pub fn is_down(&self) -> bool {
        self.is_down
    }

    /// The button went away, or was disabled, with a press ongoing or a release waiting. A
    /// latched button stays on.
    pub fn abandon(&mut self) -> Option<HoldChange> {
        if self.is_waiting {
            self.is_waiting = false;
            self.is_down = false;

            return Some(HoldChange {
                pressed: false,
                how: HoldHow::Hold,
            });
        }

        if !std::mem::take(&mut self.is_down) || self.was_pressed {
            return None;
        }

        Some(HoldChange {
            pressed: false,
            how: HoldHow::Cancel,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const THRESHOLD: f64 = 300.0;

    fn change(pressed: bool, how: HoldHow) -> HoldChange {
        HoldChange { pressed, how }
    }

    #[test]
    fn a_press_turns_on_at_once_and_a_tap_keeps_it_on() {
        let mut hold = Hold::default();

        assert_eq!(hold.start(false, 0.0), Some(change(true, HoldHow::Press)));
        assert_eq!(
            hold.end(false, 120.0, THRESHOLD, 0.0),
            HoldEnd::Change(change(true, HoldHow::Latch))
        );
    }

    #[test]
    fn a_long_press_turns_off_on_release() {
        let mut hold = Hold::default();

        hold.start(false, 0.0);

        assert_eq!(
            hold.end(false, 900.0, THRESHOLD, 0.0),
            HoldEnd::Change(change(false, HoldHow::Hold))
        );
    }

    #[test]
    fn a_press_on_a_latched_button_turns_it_off_on_release() {
        let mut hold = Hold::default();

        assert_eq!(hold.start(true, 0.0), None);
        assert_eq!(
            hold.end(false, 900.0, THRESHOLD, 0.0),
            HoldEnd::Change(change(false, HoldHow::Latch))
        );
    }

    #[test]
    fn cancelling_turns_a_press_off_but_leaves_a_latch_on() {
        let mut hold = Hold::default();

        hold.start(false, 0.0);

        assert_eq!(
            hold.end(true, 50.0, THRESHOLD, 0.0),
            HoldEnd::Change(change(false, HoldHow::Cancel))
        );

        hold.start(true, 100.0);

        assert_eq!(hold.end(true, 150.0, THRESHOLD, 0.0), HoldEnd::Nothing);
    }

    #[test]
    fn key_repeat_and_stray_releases_do_nothing() {
        let mut hold = Hold::default();

        assert_eq!(hold.end(false, 0.0, THRESHOLD, 0.0), HoldEnd::Nothing);

        hold.start(false, 0.0);

        assert_eq!(hold.start(true, 10.0), None);
    }

    #[test]
    fn a_release_delay_waits_and_a_new_press_takes_it_back() {
        let mut hold = Hold::default();

        hold.start(false, 0.0);

        assert_eq!(
            hold.end(false, 900.0, THRESHOLD, 400.0),
            HoldEnd::After(change(false, HoldHow::Hold))
        );
        assert!(hold.finish_wait());
        assert!(!hold.finish_wait());

        hold.start(false, 1000.0);
        hold.end(false, 2000.0, THRESHOLD, 400.0);
        hold.start(true, 2100.0);

        assert!(!hold.finish_wait());
    }

    #[test]
    fn abandoning_ends_a_press_or_a_wait_but_keeps_a_latch() {
        let mut hold = Hold::default();

        assert_eq!(hold.abandon(), None);

        hold.start(false, 0.0);

        assert!(hold.is_down());
        assert_eq!(hold.abandon(), Some(change(false, HoldHow::Cancel)));
        assert!(!hold.is_down());

        hold.start(true, 0.0);

        assert_eq!(hold.abandon(), None);

        hold.start(false, 0.0);
        hold.end(false, 900.0, THRESHOLD, 400.0);

        assert_eq!(hold.abandon(), Some(change(false, HoldHow::Hold)));
        assert!(!hold.finish_wait());
    }
}
