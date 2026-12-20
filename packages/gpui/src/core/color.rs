/// A colour by hue (0 to 360), saturation and brightness (0 to 1).
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Hsv {
    pub h: f32,
    pub s: f32,
    pub v: f32,
}

/// The swatches under the colour area, as `#rrggbb`.
pub const PRESETS: [&str; 8] = [
    "#111111", "#5e5e5e", "#c62828", "#9a4a00", "#157030", "#1f5fbf", "#6b3fa0", "#ffffff",
];

pub const DEFAULT: &str = "#111111";

fn channel(color: Hsv, offset: f32) -> f32 {
    let sector = (offset + color.h / 60.0) % 6.0;

    color.v - color.v * color.s * sector.min(4.0 - sector).clamp(0.0, 1.0)
}

/// The red, green and blue of `#rrggbb` as 0 to 255, or `None` when it is not that.
pub fn rgb(hex: &str) -> Option<[u8; 3]> {
    let digits = hex.strip_prefix('#')?;

    if digits.len() != 6 || !digits.bytes().all(|byte| byte.is_ascii_hexdigit()) {
        return None;
    }

    let value = u32::from_str_radix(digits, 16).ok()?;

    Some([(value >> 16) as u8, (value >> 8) as u8, value as u8])
}

pub fn hsv(hex: &str) -> Option<Hsv> {
    let [red, green, blue] = rgb(hex)?.map(|part| f32::from(part) / 255.0);
    let max = red.max(green).max(blue);
    let delta = max - red.min(green).min(blue);
    let mut hue = 0.0;

    if delta > 0.0 {
        hue = if max == red {
            ((green - blue) / delta) % 6.0
        } else if max == green {
            (blue - red) / delta + 2.0
        } else {
            (red - green) / delta + 4.0
        } * 60.0;

        if hue < 0.0 {
            hue += 360.0;
        }
    }

    Some(Hsv {
        h: hue,
        s: if max > 0.0 { delta / max } else { 0.0 },
        v: max,
    })
}

/// Lower case `#rrggbb`.
pub fn hex(color: Hsv) -> String {
    let [red, green, blue] =
        [5.0, 3.0, 1.0].map(|offset| (channel(color, offset) * 255.0).round() as u8);

    format!("#{red:02x}{green:02x}{blue:02x}")
}

/// Lower case `#rrggbb` from `#rgb` or `#rrggbb`, with or without the `#`, or `None`.
pub fn normalize(text: &str) -> Option<String> {
    let trimmed = text.trim().to_lowercase();
    let digits = trimmed.strip_prefix('#').unwrap_or(&trimmed);

    if !digits.bytes().all(|byte| byte.is_ascii_hexdigit()) {
        return None;
    }

    match digits.len() {
        3 => Some(format!(
            "#{}",
            digits
                .chars()
                .flat_map(|digit| [digit, digit])
                .collect::<String>()
        )),
        6 => Some(format!("#{digits}")),
        _ => None,
    }
}

#[cfg(test)]
mod tests {
    use super::{Hsv, hex, hsv, normalize, rgb};

    #[test]
    fn hex_survives_a_round_trip_through_hsv() {
        for color in [
            "#1f5fbf", "#c62828", "#157030", "#111111", "#ffffff", "#6b3fa0", "#000000",
        ] {
            assert_eq!(hex(hsv(color).expect("a colour")), color);
        }
    }

    #[test]
    fn primary_colours_have_the_expected_hue() {
        assert_eq!(
            hsv("#ff0000"),
            Some(Hsv {
                h: 0.0,
                s: 1.0,
                v: 1.0
            })
        );
        assert_eq!(hsv("#00ff00").map(|color| color.h), Some(120.0));
        assert_eq!(hsv("#0000ff").map(|color| color.h), Some(240.0));
        assert_eq!(hsv("#808080").map(|color| color.s), Some(0.0));
        assert_eq!(
            hex(Hsv {
                h: 60.0,
                s: 1.0,
                v: 1.0
            }),
            "#ffff00"
        );
    }

    #[test]
    fn colours_are_read_with_or_without_the_hash_and_in_short_form() {
        assert_eq!(normalize("#ABC"), Some("#aabbcc".to_string()));
        assert_eq!(normalize("1F5FBF"), Some("#1f5fbf".to_string()));
        assert_eq!(normalize(" #1f5fbf "), Some("#1f5fbf".to_string()));
        assert_eq!(normalize("#12345"), None);
        assert_eq!(normalize("#gggggg"), None);
        assert_eq!(normalize(""), None);
        assert_eq!(rgb("#1f5fbf"), Some([31, 95, 191]));
        assert_eq!(rgb("1f5fbf"), None);
    }
}
