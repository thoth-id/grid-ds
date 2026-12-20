//! Roving focus: one control of a group is the tab stop and the arrow keys move focus between the
//! rest.

use gpui::{App, ElementId, Entity, FocusHandle, KeyDownEvent, Window};

/// Which arrow keys move inside a group. Home and End always do.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub(crate) enum Arrows {
    /// Left and Up go back, Right and Down go forward.
    All,
    Horizontal,
    Vertical,
    /// Left and Right go back and forward, Up and Down change row.
    Grid {
        columns: usize,
    },
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub(crate) enum Move {
    Previous,
    Next,
    First,
    Last,
    Up,
    Down,
}

impl Move {
    pub(crate) fn of(key: &str, arrows: Arrows) -> Option<Self> {
        let (previous, next) = match arrows {
            Arrows::All => (["left", "up"].as_slice(), ["right", "down"].as_slice()),
            Arrows::Horizontal | Arrows::Grid { .. } => (["left"].as_slice(), ["right"].as_slice()),
            Arrows::Vertical => (["up"].as_slice(), ["down"].as_slice()),
        };

        if previous.contains(&key) {
            Some(Self::Previous)
        } else if next.contains(&key) {
            Some(Self::Next)
        } else if key == "home" {
            Some(Self::First)
        } else if key == "end" {
            Some(Self::Last)
        } else if matches!(arrows, Arrows::Grid { .. }) && key == "up" {
            Some(Self::Up)
        } else if matches!(arrows, Arrows::Grid { .. }) && key == "down" {
            Some(Self::Down)
        } else {
            None
        }
    }
}

/// The item to move to from `current`, skipping disabled ones and wrapping at the ends.
/// Up and Down stay put when no row has an enabled item in that direction.
pub(crate) fn target(
    movement: Move,
    current: usize,
    enabled: &[bool],
    columns: usize,
) -> Option<usize> {
    let count = enabled.len();
    let first = enabled.iter().position(|&is_enabled| is_enabled)?;
    let last = enabled.iter().rposition(|&is_enabled| is_enabled)?;

    match movement {
        Move::First => Some(first),
        Move::Last => Some(last),
        Move::Next => (1..=count)
            .map(|step| (current + step) % count)
            .find(|&index| enabled[index]),
        Move::Previous => (1..=count)
            .map(|step| (current + count - step % count) % count)
            .find(|&index| enabled[index]),
        Move::Up | Move::Down => {
            let columns = columns.max(1);
            let (row, column) = (current / columns, current % columns);
            let rows = count.div_ceil(columns);
            let candidates: Vec<usize> = if movement == Move::Down {
                (row + 1..rows).collect()
            } else {
                (0..row).rev().collect()
            };

            candidates.into_iter().find_map(|candidate| {
                let start = candidate * columns;
                let end = (start + columns).min(count);

                (start..end)
                    .filter(|&index| enabled[index])
                    .min_by_key(|&index| (index - start).abs_diff(column))
            })
        }
    }
}

/// The focus handles of a group of controls where one is the tab stop and the arrow keys move
/// focus between the rest.
pub(crate) struct Roving {
    handles: Vec<FocusHandle>,
    enabled: Vec<bool>,
    stop: usize,
}

impl Roving {
    /// `selected` is the item that holds the tab stop. Without one, or when it is disabled,
    /// the first enabled item does.
    pub(crate) fn new(
        id: impl Into<ElementId>,
        enabled: Vec<bool>,
        selected: Option<usize>,
        window: &mut Window,
        cx: &mut App,
    ) -> Self {
        let handles: Entity<Vec<FocusHandle>> =
            window.use_keyed_state(id.into(), cx, |_, _| Vec::new());
        let count = enabled.len();

        handles.update(cx, |handles, cx| {
            while handles.len() < count {
                handles.push(cx.focus_handle());
            }
        });

        let stop = selected
            .filter(|&index| enabled.get(index) == Some(&true))
            .or_else(|| enabled.iter().position(|&is_enabled| is_enabled))
            .unwrap_or(0);

        Self {
            handles: handles.read(cx)[..count].to_vec(),
            enabled,
            stop,
        }
    }

    /// The handle of an item, a tab stop only when it is the one of the group.
    pub(crate) fn handle(&self, index: usize) -> FocusHandle {
        self.handles[index].clone().tab_stop(index == self.stop)
    }

    /// Returns the listener for the key presses that reach the group from its items.
    /// `on_move` gets the item that took focus.
    pub(crate) fn on_key_down(
        &self,
        arrows: Arrows,
        on_move: impl Fn(usize, &mut Window, &mut App) + 'static,
    ) -> impl Fn(&KeyDownEvent, &mut Window, &mut App) + 'static {
        let handles = self.handles.clone();
        let enabled = self.enabled.clone();
        let columns = match arrows {
            Arrows::Grid { columns } => columns,
            _ => 1,
        };

        move |event, window, cx| {
            let Some(movement) = Move::of(event.keystroke.key.as_str(), arrows) else {
                return;
            };
            let Some(current) = handles.iter().position(|handle| handle.is_focused(window)) else {
                return;
            };

            if event.keystroke.modifiers.modified() {
                return;
            }

            cx.stop_propagation();

            if let Some(next) = target(movement, current, &enabled, columns) {
                window.focus(&handles[next], cx);
                on_move(next, window, cx);
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::{Arrows, Move, target};

    const ENABLED: [bool; 5] = [true, false, true, true, false];

    #[test]
    fn next_and_previous_skip_disabled_items_and_wrap() {
        assert_eq!(target(Move::Next, 0, &ENABLED, 1), Some(2));
        assert_eq!(target(Move::Next, 3, &ENABLED, 1), Some(0));
        assert_eq!(target(Move::Previous, 0, &ENABLED, 1), Some(3));
        assert_eq!(target(Move::Previous, 2, &ENABLED, 1), Some(0));
    }

    #[test]
    fn home_and_end_go_to_the_first_and_last_enabled_items() {
        assert_eq!(target(Move::First, 3, &ENABLED, 1), Some(0));
        assert_eq!(target(Move::Last, 0, &ENABLED, 1), Some(3));
        assert_eq!(target(Move::Next, 0, &[false, false], 1), None);
    }

    #[test]
    fn rows_pick_the_nearest_column_and_do_not_wrap() {
        let enabled = [true; 7];

        assert_eq!(target(Move::Down, 1, &enabled, 3), Some(4));
        assert_eq!(target(Move::Down, 5, &enabled, 3), Some(6));
        assert_eq!(target(Move::Down, 6, &enabled, 3), None);
        assert_eq!(target(Move::Down, 2, &enabled, 3), Some(5));
        assert_eq!(target(Move::Up, 4, &enabled, 3), Some(1));
        assert_eq!(target(Move::Up, 1, &enabled, 3), None);
    }

    #[test]
    fn arrows_follow_the_axis_of_the_group() {
        assert_eq!(Move::of("down", Arrows::All), Some(Move::Next));
        assert_eq!(Move::of("down", Arrows::Horizontal), None);
        assert_eq!(Move::of("up", Arrows::Vertical), Some(Move::Previous));
        assert_eq!(
            Move::of("down", Arrows::Grid { columns: 3 }),
            Some(Move::Down)
        );
        assert_eq!(Move::of("end", Arrows::Horizontal), Some(Move::Last));
    }
}
