/// Where a pan value sits, for the text of a pan readout.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Pan {
    Center,
    Left(u32),
    Right(u32),
}

pub fn pan(value: f32) -> Pan {
    if value == 0.0 {
        Pan::Center
    } else if value < 0.0 {
        Pan::Left(value.abs().round() as u32)
    } else {
        Pan::Right(value.round() as u32)
    }
}

/// `value` limited to `min` and `max`.
pub fn clamp(value: f32, min: f32, max: f32) -> f32 {
    max.min(min.max(value))
}

/// `value` moved to the nearest multiple of `step` from `min`, within the range.
pub fn snap(value: f32, min: f32, max: f32, step: f32) -> f32 {
    let snapped = ((value - min) / step).round() * step + min;

    clamp((snapped * 10_000.0).round() / 10_000.0, min, max)
}

/// The value that a key moves to, or `None` for other keys. Arrow keys move one `step`, Page Up
/// and Page Down ten, Home and End to the ends.
pub fn key_value(key: &str, value: f32, min: f32, max: f32, step: f32) -> Option<f32> {
    let next = match key {
        "up" | "right" => value + step,
        "down" | "left" => value - step,
        "pageup" => value + step * 10.0,
        "pagedown" => value - step * 10.0,
        "home" => min,
        "end" => max,
        _ => return None,
    };

    Some(clamp(next, min, max))
}

/// Writes `value` with `digits` decimals, rounding halves away from zero as `toFixed` does.
pub fn fixed(value: f32, digits: u32) -> String {
    let scale = 10f32.powi(digits as i32);
    let rounded = (value.abs() * scale).round() / scale;
    let sign = if value < 0.0 && rounded > 0.0 {
        "-"
    } else {
        ""
    };

    format!("{sign}{rounded:.*}", digits as usize)
}

/// Returns a level in decibels, such as "-6.0 dB", with "-inf" at or below `min`.
pub fn db_text(value: f32, min: f32) -> String {
    if value <= min {
        return "-inf".into();
    }

    if value.abs() < 0.05 {
        return "0.0 dB".into();
    }

    let sign = if value > 0.0 { "+" } else { "" };

    format!("{sign}{} dB", fixed(value, 1))
}

/// A time as `mm:ss`, with `.mmm` when `has_millis`, and hours when `total` (or the time) is
/// an hour or more.
pub fn time_text(time: f32, has_millis: bool, total: Option<f32>) -> String {
    let seconds = f64::from(time.max(0.0));
    let rest = seconds - (seconds / 60.0).floor() * 60.0;
    let reference = total.map_or(seconds, f64::from);
    let mut minutes = (seconds / 60.0).floor() as u64;
    let mut hours = 0;

    if reference >= 3600.0 {
        hours = minutes / 60;
        minutes -= hours * 60;
    }

    let head = if hours > 0 {
        format!("{hours}:{minutes:02}")
    } else {
        format!("{minutes:02}")
    };

    if !has_millis {
        return format!("{head}:{:02}", (rest + 1e-6).floor() as u64);
    }

    let millis = ((rest % 1.0) * 1000.0 + 1e-6).floor() as u64;

    format!("{head}:{:02}.{millis:03}", rest.floor() as u64)
}

/// The values of a scale drawn from top to bottom: `max`, the marked values between the ends
/// from high to low, and `min`. They are spaced evenly, so the travel is finer near the top.
pub fn stops(min: f32, max: f32, ticks: &[f32]) -> Vec<f32> {
    let mut middle: Vec<f32> = ticks
        .iter()
        .copied()
        .filter(|&tick| tick > min && tick < max)
        .collect();

    middle.sort_by(|first, second| second.total_cmp(first));

    let mut stops = vec![max];

    stops.extend(middle);
    stops.push(min);

    stops
}

/// Returns the position of `value` along the scale, 0 at the bottom and 1 at the top.
pub fn to_frac(value: f32, stops: &[f32]) -> f32 {
    let last = stops.len() - 1;
    let clamped = clamp(value, stops[last], stops[0]);
    let mut index = 0;

    while index < last.saturating_sub(1) && clamped < stops[index + 1] {
        index += 1;
    }

    let span = stops[index] - stops[index + 1];
    let position = if span == 0.0 {
        0.0
    } else {
        (stops[index] - clamped) / span
    };

    1.0 - (index as f32 + position) / last as f32
}

/// Returns the value at `fraction` along the scale, the opposite of [`to_frac`].
pub fn from_frac(fraction: f32, stops: &[f32]) -> f32 {
    let last = stops.len() - 1;
    let scaled = (1.0 - clamp(fraction, 0.0, 1.0)) * last as f32;
    let index = (scaled.floor() as usize).min(last - 1);

    stops[index] - (scaled - index as f32) * (stops[index] - stops[index + 1])
}

/// Returns the level that a send delivers: the level of the source plus the gain of the send.
/// `percent` sends run from `min` (silence) at 0 to unity gain at 100.
pub fn send_meter(level: [f32; 2], volume: f32, is_percent: bool, min: f32) -> [f32; 2] {
    let gain = if !is_percent {
        volume
    } else if volume <= 0.0 {
        min
    } else {
        20.0 * (volume / 100.0).log10()
    };

    level.map(|value| clamp(value + gain, min, 0.0))
}

/// Folds the `bins` of a spectrum, in decibels and linear in frequency up to `rate / 2`, into
/// `count` bands that are equal on a log axis from `min_freq` to `max_freq`.
pub fn bands(
    bins: &[f32],
    rate: f32,
    count: usize,
    min_freq: f32,
    max_freq: f32,
    min: f32,
) -> Vec<f32> {
    let bin_count = bins.len();
    let bin_width = rate / 2.0 / bin_count as f32;
    let ratio = max_freq / min_freq;

    (0..count)
        .map(|band| {
            let low = min_freq * ratio.powf(band as f32 / count as f32) / bin_width;
            let high = min_freq * ratio.powf((band + 1) as f32 / count as f32) / bin_width;
            let value = if high - low < 1.0 {
                let center = (low + high) / 2.0;
                let index = (center.floor().max(0.0) as usize).min(bin_count - 2);
                let (low_value, high_value) = (bins[index], bins[index + 1]);

                low_value + (high_value - low_value) * (center - index as f32).clamp(0.0, 1.0)
            } else {
                let first = low.floor().max(0.0) as usize;
                let last = (high.floor().max(0.0) as usize).min(bin_count - 1);

                bins[first.min(last)..=last]
                    .iter()
                    .copied()
                    .fold(f32::NEG_INFINITY, f32::max)
            };

            if value.is_finite() { value } else { min }
        })
        .collect()
}

/// Marks that hold the highest level of each channel of a meter, and let it fall after a pause.
#[derive(Clone, Debug, Default)]
pub struct PeakTracker {
    values: Vec<f32>,
    times: Vec<f64>,
    last: f64,
}

/// Where the peak of a channel is drawn.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum PeakMark {
    /// The index of the cell that the peak lights.
    Cell(usize),
    /// The fraction of the length where the tick is drawn.
    Tick(f32),
}

impl PeakTracker {
    /// Raises the peaks that the new levels (as fractions of the range) reach.
    pub fn push(&mut self, fractions: &[f32], now_ms: f64) {
        if self.values.len() != fractions.len() {
            self.values.clear();
            self.times.clear();
        }

        for (index, &fraction) in fractions.iter().enumerate() {
            match self.values.get(index) {
                Some(&current) if fraction < current => {}
                Some(_) => {
                    self.values[index] = fraction;
                    self.times[index] = now_ms;
                }
                None => {
                    self.values.push(fraction);
                    self.times.push(now_ms);
                }
            }
        }
    }

    /// Lets the peaks above their level fall by `decay` of the range per second once `hold_ms`
    /// has passed since they were set. Returns whether any peak is still above its level.
    pub fn advance(&mut self, fractions: &[f32], now_ms: f64, hold_ms: f64, decay: f32) -> bool {
        let delta = ((now_ms - self.last) / 1000.0).max(0.0) as f32;
        let mut is_busy = false;

        self.last = now_ms;

        for (index, &fraction) in fractions.iter().enumerate() {
            let Some(value) = self.values.get_mut(index) else {
                continue;
            };

            if *value > fraction {
                is_busy = true;

                if now_ms - self.times[index] > hold_ms {
                    *value = fraction.max(*value - decay * delta);
                }
            }
        }

        is_busy
    }

    pub fn mark(
        &self,
        channel: usize,
        fraction: f32,
        count: usize,
        is_tick: bool,
    ) -> Option<PeakMark> {
        let peak = *self.values.get(channel)?;

        if is_tick {
            return (peak > fraction + 0.004).then(|| PeakMark::Tick(peak));
        }

        let cell = (peak * count as f32 - 1e-9).ceil() as i64 - 1;
        let lit = (fraction * count as f32 - 1e-9).ceil() as i64;

        (peak > fraction && cell >= lit && cell >= 0).then(|| PeakMark::Cell(cell as usize))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn snap_moves_to_the_step_and_stays_in_range() {
        assert_eq!(snap(2.3, 0.0, 10.0, 0.5), 2.5);
        assert_eq!(snap(-4.0, 0.0, 10.0, 1.0), 0.0);
        assert_eq!(snap(11.0, 0.0, 10.0, 1.0), 10.0);
        assert_eq!(snap(-59.8, -60.0, 6.0, 0.5), -60.0);
        assert_eq!(snap(0.30000001, 0.0, 1.0, 0.1), 0.3);
    }

    #[test]
    fn keys_move_by_a_step_ten_steps_or_to_the_ends() {
        assert_eq!(key_value("up", 5.0, 0.0, 10.0, 1.0), Some(6.0));
        assert_eq!(key_value("left", 5.0, 0.0, 10.0, 1.0), Some(4.0));
        assert_eq!(key_value("pageup", 5.0, 0.0, 100.0, 1.0), Some(15.0));
        assert_eq!(key_value("pagedown", 5.0, 0.0, 100.0, 1.0), Some(0.0));
        assert_eq!(key_value("home", 5.0, 0.0, 10.0, 1.0), Some(0.0));
        assert_eq!(key_value("end", 5.0, 0.0, 10.0, 1.0), Some(10.0));
        assert_eq!(key_value("down", 0.0, 0.0, 10.0, 1.0), Some(0.0));
        assert_eq!(key_value("a", 5.0, 0.0, 10.0, 1.0), None);
    }

    #[test]
    fn decibels_read_like_a_mixer() {
        assert_eq!(db_text(-60.0, -60.0), "-inf");
        assert_eq!(db_text(0.02, -60.0), "0.0 dB");
        assert_eq!(db_text(-6.0, -60.0), "-6.0 dB");
        assert_eq!(db_text(3.25, -60.0), "+3.3 dB");
        assert_eq!(db_text(-9.5, -60.0), "-9.5 dB");
    }

    #[test]
    fn pan_names_the_side_and_the_amount() {
        assert_eq!(pan(0.0), Pan::Center);
        assert_eq!(pan(-30.0), Pan::Left(30));
        assert_eq!(pan(25.0), Pan::Right(25));
    }

    #[test]
    fn times_show_hours_only_when_the_take_is_long() {
        assert_eq!(time_text(83.0, false, Some(252.0)), "01:23");
        assert_eq!(time_text(83.25, true, Some(252.0)), "01:23.250");
        assert_eq!(time_text(0.0, true, None), "00:00.000");
        assert_eq!(time_text(3725.0, false, None), "1:02:05");
        assert_eq!(time_text(65.0, false, Some(7200.0)), "01:05");
        assert_eq!(time_text(-3.0, false, None), "00:00");
        assert_eq!(time_text(59.9999999, false, None), "01:00");
    }

    #[test]
    fn stops_run_from_the_top_with_the_ticks_between() {
        assert_eq!(
            stops(-60.0, 6.0, &[0.0, -6.0, -12.0, -24.0, -40.0, 12.0, -60.0]),
            [6.0, 0.0, -6.0, -12.0, -24.0, -40.0, -60.0]
        );
    }

    #[test]
    fn the_scale_is_even_between_stops_and_round_trips() {
        let stops = stops(-60.0, 6.0, &[0.0, -6.0, -12.0, -24.0, -40.0]);

        assert_eq!(to_frac(6.0, &stops), 1.0);
        assert_eq!(to_frac(-60.0, &stops), 0.0);
        assert!((to_frac(0.0, &stops) - 5.0 / 6.0).abs() < 1e-6);
        assert!((to_frac(-3.0, &stops) - (1.0 - 1.5 / 6.0)).abs() < 1e-6);

        for value in [-60.0, -50.0, -24.0, -7.5, 0.0, 4.0, 6.0] {
            let back = from_frac(to_frac(value, &stops), &stops);

            assert!((back - value).abs() < 1e-4, "{value} came back as {back}");
        }

        assert_eq!(from_frac(2.0, &stops), 6.0);
        assert_eq!(from_frac(-1.0, &stops), -60.0);
    }

    #[test]
    fn a_send_adds_its_gain_and_never_passes_zero() {
        assert_eq!(
            send_meter([-20.0, -10.0], -6.0, false, -60.0),
            [-26.0, -16.0]
        );
        assert_eq!(send_meter([-3.0, -3.0], 6.0, false, -60.0), [0.0, 0.0]);
        assert_eq!(send_meter([-20.0, -20.0], 0.0, true, -60.0), [-60.0, -60.0]);

        let half = send_meter([-20.0, -20.0], 50.0, true, -60.0);

        assert!((half[0] - (-26.0206)).abs() < 1e-3);
    }

    #[test]
    fn bands_take_the_loudest_bin_of_each_band() {
        let mut bins = vec![-80.0; 1024];

        bins[40] = -10.0;

        let result = bands(&bins, 48_000.0, 48, 20.0, 20_000.0, -80.0);
        let loudest = result
            .iter()
            .position(|&value| value == -10.0)
            .expect("the band of bin 40");
        let frequency = 20.0 * 1000f32.powf((loudest as f32 + 0.5) / 48.0);

        assert_eq!(result.len(), 48);
        assert!((frequency - 40.0 * 23.4375).abs() < 400.0);
    }

    #[test]
    fn bands_below_one_bin_wide_interpolate() {
        let bins: Vec<f32> = (0..64).map(|bin| -(bin as f32)).collect();
        let result = bands(&bins, 48_000.0, 8, 20.0, 20_000.0, -80.0);

        assert!(result[0] <= 0.0 && result[0] > -1.0);
        assert!(
            bands(&[f32::NEG_INFINITY; 8], 48_000.0, 4, 20.0, 20_000.0, -80.0)
                .iter()
                .all(|&value| value == -80.0)
        );
    }

    #[test]
    fn peaks_hold_then_fall_to_the_level() {
        let mut tracker = PeakTracker::default();

        tracker.push(&[0.9], 0.0);
        tracker.push(&[0.4], 100.0);

        assert!(tracker.advance(&[0.4], 600.0, 1200.0, 0.5));
        assert_eq!(tracker.mark(0, 0.4, 24, false), Some(PeakMark::Cell(21)));

        assert!(tracker.advance(&[0.4], 1500.0, 1200.0, 0.5));
        assert!(tracker.advance(&[0.4], 2500.0, 1200.0, 0.5));
        assert!(!tracker.advance(&[0.4], 3500.0, 1200.0, 0.5));
        assert_eq!(tracker.mark(0, 0.4, 24, false), None);
    }

    #[test]
    fn a_higher_level_raises_the_peak_and_ticks_ignore_tiny_gaps() {
        let mut tracker = PeakTracker::default();

        tracker.push(&[0.5, 0.2], 0.0);
        tracker.push(&[0.7, 0.2], 10.0);

        assert_eq!(tracker.mark(0, 0.7, 10, true), None);
        assert_eq!(tracker.mark(1, 0.19, 10, true), Some(PeakMark::Tick(0.2)));
        assert_eq!(tracker.mark(5, 0.0, 10, true), None);
    }
}
