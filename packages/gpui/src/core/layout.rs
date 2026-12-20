//! The panel size math of `Resizable`, in percent.

/// The smallest and largest size of a panel, in percent.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct PanelLimits {
    pub min: f32,
    pub max: f32,
}

/// The sizes a handle can take its panel to, in percent.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct PanelRange {
    pub lo: f32,
    pub hi: f32,
}

/// The starting sizes in percent: the ones given, with the panels without one sharing what is
/// left, scaled so that they add up to 100.
pub fn resizable_init(defaults: &[Option<f32>]) -> Vec<f32> {
    let free = defaults.iter().filter(|size| size.is_none()).count();
    let fixed: f32 = defaults.iter().flatten().sum();
    let each = if free > 0 {
        (100.0 - fixed).max(0.0) / free as f32
    } else {
        0.0
    };
    let filled: Vec<f32> = defaults.iter().map(|size| size.unwrap_or(each)).collect();
    let sum = filled.iter().sum::<f32>();
    let sum = if sum == 0.0 { 1.0 } else { sum };

    filled.iter().map(|size| size * 100.0 / sum).collect()
}

/// What the handle after panel `index` can do: the pair of panels keeps its total, and each
/// stays inside its limits. When no size fits, the handle stays where it is.
pub fn resizable_range(base: &[f32], limits: &[PanelLimits], index: usize) -> PanelRange {
    let sum = base[index] + base[index + 1];
    let lo = limits[index].min.max(sum - limits[index + 1].max);
    let hi = limits[index].max.min(sum - limits[index + 1].min);

    if hi < lo {
        return PanelRange {
            lo: base[index],
            hi: base[index],
        };
    }

    PanelRange { lo, hi }
}

/// The sizes after the handle after panel `index` moves its panel to `want` percent.
pub fn resizable_split(base: &[f32], limits: &[PanelLimits], index: usize, want: f32) -> Vec<f32> {
    let range = resizable_range(base, limits, index);
    let sum = base[index] + base[index + 1];
    let size = want.clamp(range.lo, range.hi);
    let mut next = base.to_vec();

    next[index] = size;
    next[index + 1] = sum - size;

    next
}

#[cfg(test)]
mod tests {
    use super::{PanelLimits, PanelRange, resizable_init, resizable_range, resizable_split};

    const LIMITS: [PanelLimits; 3] = [
        PanelLimits {
            min: 10.0,
            max: 100.0,
        },
        PanelLimits {
            min: 20.0,
            max: 60.0,
        },
        PanelLimits {
            min: 10.0,
            max: 100.0,
        },
    ];

    #[test]
    fn panels_without_a_size_share_what_is_left() {
        assert_eq!(
            resizable_init(&[Some(20.0), None, None]),
            [20.0, 40.0, 40.0]
        );
        assert_eq!(resizable_init(&[None, None]), [50.0, 50.0]);
    }

    #[test]
    fn sizes_are_scaled_to_a_hundred() {
        assert_eq!(resizable_init(&[Some(30.0), Some(30.0)]), [50.0, 50.0]);
        assert_eq!(
            resizable_init(&[Some(80.0), None, None]),
            [80.0, 10.0, 10.0]
        );
    }

    #[test]
    fn a_handle_keeps_the_total_of_its_pair_inside_the_limits() {
        let base = [30.0, 40.0, 30.0];

        assert_eq!(
            resizable_range(&base, &LIMITS, 0),
            PanelRange { lo: 10.0, hi: 50.0 }
        );
        assert_eq!(resizable_split(&base, &LIMITS, 0, 80.0), [50.0, 20.0, 30.0]);
        assert_eq!(resizable_split(&base, &LIMITS, 0, 0.0), [10.0, 60.0, 30.0]);
        assert_eq!(
            resizable_range(&base, &LIMITS, 1),
            PanelRange { lo: 20.0, hi: 60.0 }
        );
    }

    #[test]
    fn a_handle_with_no_room_stays_put() {
        let limits = [
            PanelLimits {
                min: 50.0,
                max: 60.0,
            },
            PanelLimits {
                min: 50.0,
                max: 60.0,
            },
        ];

        assert_eq!(
            resizable_range(&[40.0, 30.0], &limits, 0),
            PanelRange { lo: 40.0, hi: 40.0 }
        );
    }
}
