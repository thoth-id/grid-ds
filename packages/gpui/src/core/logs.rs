use crate::Tone;

/// Which entries of a log show.
#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum LogFilter {
    #[default]
    All,
    /// Warnings and errors.
    Warning,
    /// Errors only.
    Danger,
}

impl LogFilter {
    fn minimum(self) -> u8 {
        match self {
            Self::All => 0,
            Self::Warning => 1,
            Self::Danger => 2,
        }
    }

    /// Whether an entry with this tone shows.
    pub fn keeps(self, tone: Tone) -> bool {
        rank(tone) >= self.minimum()
    }
}

fn rank(tone: Tone) -> u8 {
    match tone {
        Tone::Neutral | Tone::Info | Tone::Success => 0,
        Tone::Warning => 1,
        Tone::Danger => 2,
    }
}

/// `HH:MM:SS` in 24 hours for a number of seconds since midnight. Whole days are dropped.
pub fn format_clock(seconds: u32) -> String {
    let seconds = seconds % 86_400;

    format!(
        "{:02}:{:02}:{:02}",
        seconds / 3600,
        seconds / 60 % 60,
        seconds % 60
    )
}

#[cfg(test)]
mod tests {
    use super::{LogFilter, format_clock};
    use crate::Tone;

    #[test]
    fn warning_keeps_warnings_and_errors_and_danger_only_errors() {
        let tones = [
            Tone::Neutral,
            Tone::Info,
            Tone::Success,
            Tone::Warning,
            Tone::Danger,
        ];
        let kept = |filter: LogFilter| tones.map(|tone| filter.keeps(tone));

        assert_eq!(kept(LogFilter::All), [true; 5]);
        assert_eq!(kept(LogFilter::Warning), [false, false, false, true, true]);
        assert_eq!(kept(LogFilter::Danger), [false, false, false, false, true]);
    }

    #[test]
    fn the_clock_pads_and_wraps_at_midnight() {
        assert_eq!(format_clock(9 * 3600 + 41 * 60 + 2), "09:41:02");
        assert_eq!(format_clock(86_400 + 5), "00:00:05");
    }
}
