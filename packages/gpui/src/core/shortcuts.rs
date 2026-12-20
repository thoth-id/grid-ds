//! Key strings of the shortcut catalog, the same format as React: `+` joins keys held together and
//! a space separates the steps of a sequence (`n`, `mod+s`, `g d`, `mod+k mod+s`, `shift+?`, `f2`).

use std::fmt;

/// One step of a key string.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Chord {
    pub alt: bool,
    pub ctrl: bool,
    pub key: String,
    pub shift: bool,
    /// Cmd on macOS, Ctrl elsewhere.
    pub primary: bool,
}

impl Chord {
    /// Returns the text of the chord with its modifiers in a fixed order, so equal chords compare
    /// equal.
    fn text(&self) -> String {
        let mut parts = Vec::new();

        if self.primary {
            parts.push("mod");
        }

        if self.ctrl {
            parts.push("ctrl");
        }

        if self.alt {
            parts.push("alt");
        }

        if self.shift {
            parts.push("shift");
        }

        parts.push(&self.key);

        parts.join("+")
    }

    /// Whether Ctrl, Cmd or Alt is held, which is what lets a shortcut run while the user types.
    fn is_modified(&self) -> bool {
        self.primary || self.ctrl || self.alt
    }
}

/// A parsed key string.
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Keys {
    pub chords: Vec<Chord>,
}

const NAMED: [&str; 16] = [
    "arrowdown",
    "arrowleft",
    "arrowright",
    "arrowup",
    "backspace",
    "delete",
    "end",
    "enter",
    "esc",
    "home",
    "insert",
    "pagedown",
    "pageup",
    "plus",
    "space",
    "tab",
];

fn normalize_key(key: &str) -> String {
    let lower = key.to_lowercase();

    match lower.as_str() {
        " " => "space".into(),
        "escape" => "esc".into(),
        "del" => "delete".into(),
        "return" => "enter".into(),
        _ => lower,
    }
}

fn is_function_key(key: &str) -> bool {
    key.strip_prefix('f')
        .and_then(|number| number.parse::<u8>().ok())
        .is_some_and(|number| (1..=12).contains(&number))
}

fn is_valid_key(key: &str) -> bool {
    key.chars().count() == 1 || NAMED.contains(&key) || is_function_key(key)
}

/// A symbol already says that Shift is held: `shift+?` and `?` are the same key.
fn is_character_key(key: &str) -> bool {
    key == "plus"
        || (key.chars().count() == 1 && key.chars().all(|letter| !letter.is_alphanumeric()))
}

fn parse_chord(text: &str, mac: bool) -> Option<Chord> {
    // `+` joins keys, so the key itself is written `plus`, or `+` at the end: "mod++".
    let (modifiers, key) = if text == "+" {
        (None, "plus")
    } else if let Some(head) = text.strip_suffix("++") {
        (Some(head), "plus")
    } else {
        match text.rsplit_once('+') {
            Some((head, key)) => (Some(head), key),
            None => (None, text),
        }
    };
    let parts: Vec<&str> = modifiers.map_or_else(Vec::new, |head| head.split('+').collect());
    let key = normalize_key(key);

    if !is_valid_key(&key) {
        return None;
    }

    let mut chord = Chord {
        alt: false,
        ctrl: false,
        key,
        primary: false,
        shift: false,
    };

    for part in parts {
        match part.to_lowercase().as_str() {
            "mod" => chord.primary = true,
            "ctrl" if !mac => chord.primary = true,
            "ctrl" => chord.ctrl = true,
            "alt" => chord.alt = true,
            "shift" => chord.shift = true,
            _ => return None,
        }
    }

    if is_character_key(&chord.key) {
        chord.shift = false;
    }

    Some(chord)
}

impl Keys {
    /// Parses a key string, or returns `None` when it is malformed. `mac` decides what `ctrl`
    /// means.
    pub fn parse(keys: &str, mac: bool) -> Option<Self> {
        let chords = keys
            .split_whitespace()
            .map(|step| parse_chord(step, mac))
            .collect::<Option<Vec<_>>>()?;

        (!chords.is_empty()).then_some(Self { chords })
    }

    /// Returns the normalized text, such as `mod+k mod+s`.
    pub fn text(&self) -> String {
        self.chords
            .iter()
            .map(Chord::text)
            .collect::<Vec<_>>()
            .join(" ")
    }

    /// Whether any step holds Ctrl, Cmd or Alt.
    pub fn is_modified(&self) -> bool {
        self.chords.iter().any(Chord::is_modified)
    }

    /// Returns the keystrokes in GPUI syntax, separated by spaces: `cmd-k` on macOS and `ctrl-k`
    /// elsewhere.
    pub fn gpui(&self, mac: bool) -> String {
        self.chords
            .iter()
            .map(|chord| {
                let mut parts = Vec::new();

                if chord.ctrl || (chord.primary && !mac) {
                    parts.push("ctrl");
                }

                if chord.alt {
                    parts.push("alt");
                }

                if chord.shift {
                    parts.push("shift");
                }

                if chord.primary && mac {
                    parts.push("cmd");
                }

                parts.push(gpui_key(&chord.key));

                parts.join("-")
            })
            .collect::<Vec<_>>()
            .join(" ")
    }

    /// The text for this platform as a `shortcut` prop takes it: `mod+shift+z` is `⇧⌘Z` on macOS
    /// and `Ctrl+Shift+Z` elsewhere, `g d` is `G D`.
    pub fn display(&self, mac: bool) -> String {
        self.chords
            .iter()
            .map(|chord| display_chord(chord, mac))
            .collect::<Vec<_>>()
            .join(" ")
    }
}

fn gpui_key(key: &str) -> &str {
    match key {
        "arrowdown" => "down",
        "arrowleft" => "left",
        "arrowright" => "right",
        "arrowup" => "up",
        "esc" => "escape",
        "plus" => "+",
        _ => key,
    }
}

fn cap_text(key: &str, mac: bool) -> String {
    match key {
        "arrowdown" => return "↓".into(),
        "arrowleft" => return "←".into(),
        "arrowright" => return "→".into(),
        "arrowup" => return "↑".into(),
        "backspace" if mac => return "⌫".into(),
        "enter" if mac => return "↵".into(),
        "backspace" => return "Backspace".into(),
        "delete" => return "Del".into(),
        "enter" => return "Enter".into(),
        "esc" => return "Esc".into(),
        "insert" => return "Ins".into(),
        "pagedown" => return "PgDn".into(),
        "pageup" => return "PgUp".into(),
        "plus" => return "+".into(),
        "space" => return "Space".into(),
        "tab" => return "Tab".into(),
        _ => {}
    }

    if key.chars().count() == 1 || is_function_key(key) {
        return key.to_uppercase();
    }

    let mut letters = key.chars();

    letters
        .next()
        .map(|first| first.to_uppercase().chain(letters).collect())
        .unwrap_or_default()
}

fn display_chord(chord: &Chord, mac: bool) -> String {
    let key = cap_text(&chord.key, mac);

    if mac {
        let mut text = String::new();

        if chord.ctrl {
            text.push('⌃');
        }

        if chord.alt {
            text.push('⌥');
        }

        if chord.shift {
            text.push('⇧');
        }

        if chord.primary {
            text.push('⌘');
        }

        text.push_str(&key);

        return text;
    }

    let mut parts = Vec::new();

    if chord.primary {
        parts.push("Ctrl".to_string());
    }

    if chord.alt {
        parts.push("Alt".into());
    }

    if chord.shift {
        parts.push("Shift".into());
    }

    parts.push(key);

    parts.join("+")
}

/// A problem found while a catalog is bound.
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum ShortcutIssue {
    /// Two entries can run on the same key at the same time: the same keys, or one a prefix of the
    /// other (`g` and `g d`, where the longer one can never run), in the same context.
    Conflict {
        first: String,
        keys: String,
        prefix: bool,
        second: String,
    },
    /// An id that is already in the catalog; the second entry is skipped.
    DuplicateId { id: String },
    /// A `within` that GPUI cannot parse as a key context.
    InvalidContext { id: String, within: String },
    /// A key string that is malformed.
    InvalidKeys { id: String, keys: String },
}

impl fmt::Display for ShortcutIssue {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Conflict {
                first,
                keys,
                prefix: true,
                second,
            } => write!(
                formatter,
                "\"{first}\" and \"{second}\" are active together and one is the start of the other (\"{keys}\"); the shorter one runs first, so the longer one never does."
            ),
            Self::Conflict {
                first,
                keys,
                second,
                ..
            } => write!(
                formatter,
                "\"{first}\" and \"{second}\" both use \"{keys}\" in the same context; the last one bound wins."
            ),
            Self::DuplicateId { id } => write!(
                formatter,
                "\"{id}\" is in the catalog twice; the second one is skipped."
            ),
            Self::InvalidContext { id, within } => {
                write!(formatter, "\"{id}\" has the invalid context \"{within}\".")
            }
            Self::InvalidKeys { id, keys } => {
                write!(formatter, "\"{id}\" has the invalid keys \"{keys}\".")
            }
        }
    }
}

fn same_or_prefix(a: &str, b: &str) -> bool {
    a == b || a.starts_with(&format!("{b} ")) || b.starts_with(&format!("{a} "))
}

/// Returns the conflict between two entries, if any. Entries conflict only in the same context,
/// where "no context" is a context of its own.
pub fn conflict(
    first: (&str, &str, Option<&str>),
    second: (&str, &str, Option<&str>),
) -> Option<ShortcutIssue> {
    let (first_id, first_keys, first_within) = first;
    let (second_id, second_keys, second_within) = second;

    if first_within != second_within || !same_or_prefix(first_keys, second_keys) {
        return None;
    }

    Some(ShortcutIssue::Conflict {
        first: first_id.into(),
        keys: if first_keys.len() <= second_keys.len() {
            first_keys
        } else {
            second_keys
        }
        .into(),
        prefix: first_keys != second_keys,
        second: second_id.into(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn parse(keys: &str, mac: bool) -> Keys {
        Keys::parse(keys, mac).expect("valid keys")
    }

    #[test]
    fn converts_keys_to_gpui_syntax() {
        let cases = [
            ("n", "n"),
            ("mod+s", "cmd-s"),
            ("g d", "g d"),
            ("mod+k mod+s", "cmd-k cmd-s"),
            ("shift+?", "?"),
            ("?", "?"),
            ("f2", "f2"),
            ("alt+enter", "alt-enter"),
            ("esc", "escape"),
            ("shift+arrowup", "shift-up"),
            ("mod+plus", "cmd-+"),
            ("space", "space"),
            ("shift+q", "shift-q"),
            ("ctrl+k", "ctrl-k"),
            ("mod+shift+z", "shift-cmd-z"),
        ];

        for (keys, expected) in cases {
            assert_eq!(parse(keys, true).gpui(true), expected, "{keys} on macOS");
        }

        assert_eq!(parse("mod+s", false).gpui(false), "ctrl-s");
        assert_eq!(parse("mod+k mod+s", false).gpui(false), "ctrl-k ctrl-s");
        assert_eq!(parse("ctrl+k", false).gpui(false), "ctrl-k");
        assert_eq!(parse("mod+shift+z", false).gpui(false), "ctrl-shift-z");
    }

    #[test]
    fn normalizes_aliases_and_case() {
        assert_eq!(parse("Escape", true).text(), "esc");
        assert_eq!(parse("MOD+S", true).text(), "mod+s");
        assert_eq!(parse("shift+?", true).text(), "?");
        assert_eq!(parse("shift+x", true).text(), "shift+x");
        assert_eq!(parse("ctrl+k", false).text(), "mod+k");
        assert_eq!(parse("ctrl+k", true).text(), "ctrl+k");
    }

    #[test]
    fn rejects_malformed_keys() {
        for keys in [
            "", "mod+", "+k", "g xx", "N d x1", "hyper+a", "f13", "mod++s",
        ] {
            assert_eq!(Keys::parse(keys, true), None, "{keys}");
        }
    }

    #[test]
    fn a_plus_is_the_key_plus() {
        assert_eq!(parse("+", true).text(), "plus");
        assert_eq!(parse("mod++", true).text(), "mod+plus");
        assert_eq!(parse("mod++", true).gpui(true), "cmd-+");
        assert_eq!(parse("mod+plus", true), parse("mod++", true));
    }

    #[test]
    fn a_shortcut_is_modified_when_ctrl_cmd_or_alt_is_held() {
        assert!(parse("mod+s", true).is_modified());
        assert!(parse("g alt+d", true).is_modified());
        assert!(parse("ctrl+k", true).is_modified());
        assert!(!parse("g d", true).is_modified());
        assert!(!parse("shift+?", true).is_modified());
        assert!(!parse("shift+arrowup", true).is_modified());
    }

    #[test]
    fn displays_keys_for_the_platform() {
        assert_eq!(parse("mod+plus", true).display(true), "⌘+");
        assert_eq!(parse("mod+plus", false).display(false), "Ctrl++");
        assert_eq!(parse("g d", true).display(true), "G D");
        assert_eq!(parse("mod+s", true).display(true), "⌘S");
        assert_eq!(parse("mod+s", false).display(false), "Ctrl+S");
        assert_eq!(parse("mod+shift+z", true).display(true), "⇧⌘Z");
        assert_eq!(parse("mod+shift+z", false).display(false), "Ctrl+Shift+Z");
        assert_eq!(parse("mod+k mod+s", true).display(true), "⌘K ⌘S");
        assert_eq!(parse("mod+k mod+s", false).display(false), "Ctrl+K Ctrl+S");
        assert_eq!(parse("alt+enter", true).display(true), "⌥↵");
        assert_eq!(parse("alt+enter", false).display(false), "Alt+Enter");
        assert_eq!(parse("arrowup", false).display(false), "↑");
        assert_eq!(parse("f2", true).display(true), "F2");
        assert_eq!(parse("pagedown", true).display(true), "PgDn");
    }

    #[test]
    fn entries_conflict_only_in_the_same_context() {
        let page = Some("Page");

        assert!(conflict(("a", "n", None), ("b", "n", None)).is_some());
        assert!(conflict(("a", "n", page), ("b", "n", page)).is_some());
        assert!(conflict(("a", "n", None), ("b", "n", page)).is_none());
        assert!(conflict(("a", "n", page), ("b", "n", Some("List"))).is_none());
        assert!(conflict(("a", "n", None), ("b", "m", None)).is_none());
    }

    #[test]
    fn a_shorter_sequence_hides_a_longer_one_that_starts_with_it() {
        let found = conflict(("go", "g", None), ("dashboard", "g d", None));

        assert!(matches!(
            found,
            Some(ShortcutIssue::Conflict { prefix: true, .. })
        ));
        assert!(conflict(("go", "g", None), ("other", "gg", None)).is_none());
        assert!(conflict(("a", "g d", None), ("b", "g p", None)).is_none());
    }
}
