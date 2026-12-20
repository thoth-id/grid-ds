//! The paths, edge curves and moving dashes of `FlowGraph`.

use std::collections::HashSet;

/// Which way a trace follows the edges.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Direction {
    /// To what a node feeds.
    Down,
    /// To what feeds a node.
    Up,
}

/// The nodes and edges (by index) that lie on a path from one node.
#[derive(Clone, Debug, Default, Eq, PartialEq)]
pub struct Trace {
    pub edges: HashSet<usize>,
    pub nodes: HashSet<String>,
}

/// Follows `edges`, as `(from, to)` pairs of node ids, from `from` in one direction until
/// they end.
pub fn trace(edges: &[(&str, &str)], from: &str, direction: Direction) -> Trace {
    let mut result = Trace::default();
    let mut stack = vec![from];

    result.nodes.insert(from.to_string());

    while let Some(current) = stack.pop() {
        for (index, &(source, target)) in edges.iter().enumerate() {
            let (near, far) = match direction {
                Direction::Down => (source, target),
                Direction::Up => (target, source),
            };

            if near == current {
                result.edges.insert(index);

                if result.nodes.insert(far.to_string()) {
                    stack.push(far);
                }
            }
        }
    }

    result
}

/// Returns the whole path through a node: what feeds it and what it feeds.
pub fn trace_through(edges: &[(&str, &str)], node: &str) -> Trace {
    let mut path = trace(edges, node, Direction::Up);
    let down = trace(edges, node, Direction::Down);

    path.edges.extend(down.edges);
    path.nodes.extend(down.nodes);

    path
}

/// Returns the four points of the cubic curve that joins the right edge of a source to the left
/// edge of a target: start, two controls, end.
pub fn curve(x1: f32, y1: f32, x2: f32, y2: f32) -> [(f32, f32); 4] {
    let dx = ((x2 - x1).abs() / 2.0).max(24.0);

    [(x1, y1), (x1 + dx, y1), (x2 - dx, y2), (x2, y2)]
}

/// Points along the cubic curve `[start, control, control, end]`, `steps` segments long.
pub fn sample(curve: [(f32, f32); 4], steps: usize) -> Vec<(f32, f32)> {
    let [(x0, y0), (x1, y1), (x2, y2), (x3, y3)] = curve;

    (0..=steps)
        .map(|step| {
            let t = step as f32 / steps.max(1) as f32;
            let u = 1.0 - t;
            let (a, b, c, d) = (u * u * u, 3.0 * u * u * t, 3.0 * u * t * t, t * t * t);

            (
                a * x0 + b * x1 + c * x2 + d * x3,
                a * y0 + b * y1 + c * y2 + d * y3,
            )
        })
        .collect()
}

/// Returns the pieces of a line that a dash of `length` every `period` leaves, moved `offset` along
/// it. It is how a moving dash is drawn on a solid edge.
pub fn marching(
    points: &[(f32, f32)],
    period: f32,
    length: f32,
    offset: f32,
) -> Vec<Vec<(f32, f32)>> {
    let mut at = vec![0.0];

    for pair in points.windows(2) {
        let last = at[at.len() - 1];

        at.push(last + (pair[1].0 - pair[0].0).hypot(pair[1].1 - pair[0].1));
    }

    let total = at[at.len() - 1];
    let point = |distance: f32| {
        let index = at
            .partition_point(|&reach| reach < distance)
            .clamp(1, points.len() - 1);
        let span = at[index] - at[index - 1];
        let t = if span > 0.0 {
            (distance - at[index - 1]) / span
        } else {
            0.0
        };
        let (from, to) = (points[index - 1], points[index]);

        (from.0 + (to.0 - from.0) * t, from.1 + (to.1 - from.1) * t)
    };
    let mut pieces = Vec::new();
    let mut start = offset.rem_euclid(period);

    while points.len() > 1 && start < total {
        let end = (start + length).min(total);
        let mut piece = vec![point(start)];

        piece.extend(
            (0..points.len())
                .filter(|&index| at[index] > start && at[index] < end)
                .map(|index| points[index]),
        );
        piece.push(point(end));
        pieces.push(piece);
        start += period;
    }

    pieces
}

/// Where the arrow keys move from a node, as `(column, row)` positions: Up and Down inside
/// its column, Left and Right to the nearest card of the next column that has any, Home and End
/// to the ends of its column. `columns` holds the ids of each column from top to bottom,
/// `centers` the vertical center of a node and `linked` whether two nodes share an edge.
pub fn neighbour(
    key: &str,
    column: usize,
    row: usize,
    columns: &[Vec<String>],
    center: impl Fn(&str) -> f32,
    linked: impl Fn(&str, &str) -> bool,
) -> Option<(usize, usize)> {
    let list = columns.get(column)?;

    match key {
        "up" => Some((column, row.saturating_sub(1))),
        "down" => Some((column, (row + 1).min(list.len().checked_sub(1)?))),
        "home" => Some((column, 0)),
        "end" => Some((column, list.len().checked_sub(1)?)),
        "left" | "right" => {
            let step: isize = if key == "right" { 1 } else { -1 };
            let mut target = column as isize + step;

            while target >= 0 && columns.get(target as usize).is_some_and(Vec::is_empty) {
                target += step;
            }

            let candidates = columns.get(usize::try_from(target).ok()?)?;
            let from = &list[row];
            let near: Vec<usize> = (0..candidates.len())
                .filter(|&index| linked(from, &candidates[index]))
                .collect();
            let pool = if near.is_empty() {
                (0..candidates.len()).collect()
            } else {
                near
            };
            let y = center(from);
            let row = pool.into_iter().min_by(|&first, &second| {
                let first = (center(&candidates[first]) - y).abs();
                let second = (center(&candidates[second]) - y).abs();

                first.total_cmp(&second)
            })?;

            Some((target as usize, row))
        }
        _ => None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const EDGES: [(&str, &str); 5] = [
        ("mic", "ch1"),
        ("music", "ch2"),
        ("ch1", "me"),
        ("ch2", "me"),
        ("ch2", "stream"),
    ];

    fn sorted(nodes: &HashSet<String>) -> Vec<&str> {
        let mut list: Vec<&str> = nodes.iter().map(String::as_str).collect();

        list.sort();

        list
    }

    #[test]
    fn a_trace_follows_one_direction_to_the_end() {
        let down = trace(&EDGES, "mic", Direction::Down);

        assert_eq!(sorted(&down.nodes), ["ch1", "me", "mic"]);
        assert_eq!(down.edges, HashSet::from([0, 2]));

        let up = trace(&EDGES, "me", Direction::Up);

        assert_eq!(sorted(&up.nodes), ["ch1", "ch2", "me", "mic", "music"]);
        assert_eq!(up.edges, HashSet::from([0, 1, 2, 3]));
    }

    #[test]
    fn a_path_covers_what_feeds_and_what_is_fed() {
        let path = trace_through(&EDGES, "ch2");

        assert_eq!(sorted(&path.nodes), ["ch2", "me", "music", "stream"]);
        assert_eq!(path.edges, HashSet::from([1, 3, 4]));
    }

    #[test]
    fn a_trace_survives_cycles_and_unknown_nodes() {
        let cycle = [("a", "b"), ("b", "a")];

        assert_eq!(trace(&cycle, "a", Direction::Down).edges.len(), 2);
        assert_eq!(trace(&EDGES, "nobody", Direction::Down).nodes.len(), 1);
    }

    #[test]
    fn a_curve_leaves_and_arrives_horizontally() {
        let points = curve(100.0, 10.0, 300.0, 90.0);

        assert_eq!(
            points,
            [(100.0, 10.0), (200.0, 10.0), (200.0, 90.0), (300.0, 90.0)]
        );
        assert_eq!(curve(0.0, 0.0, 10.0, 5.0)[1], (24.0, 0.0));
    }

    #[test]
    fn a_sampled_curve_keeps_its_ends() {
        let points = sample(curve(0.0, 0.0, 100.0, 50.0), 8);

        assert_eq!(points.len(), 9);
        assert_eq!(points[0], (0.0, 0.0));
        assert_eq!(points[8], (100.0, 50.0));
        assert!((points[4].0 - 50.0).abs() < 0.01 && (points[4].1 - 25.0).abs() < 0.01);
    }

    #[test]
    fn marching_dashes_repeat_along_a_line_and_move_with_the_offset() {
        let line = [(0.0, 0.0), (50.0, 0.0)];
        let pieces = marching(&line, 20.0, 2.0, 5.0);

        assert_eq!(pieces.len(), 3);
        assert_eq!(pieces[0], [(5.0, 0.0), (7.0, 0.0)]);
        assert_eq!(pieces[2], [(45.0, 0.0), (47.0, 0.0)]);
        assert_eq!(marching(&line, 20.0, 2.0, 25.0), pieces);
    }

    fn columns() -> Vec<Vec<String>> {
        vec![
            vec!["a".into(), "b".into()],
            vec![],
            vec!["c".into(), "d".into(), "e".into()],
        ]
    }

    fn center(id: &str) -> f32 {
        match id {
            "a" => 10.0,
            "b" => 70.0,
            "c" => 0.0,
            "d" => 60.0,
            _ => 120.0,
        }
    }

    #[test]
    fn up_down_home_and_end_stay_in_the_column() {
        let columns = columns();
        let go = |key, row| neighbour(key, 2, row, &columns, center, |_, _| false);

        assert_eq!(go("up", 0), Some((2, 0)));
        assert_eq!(go("up", 2), Some((2, 1)));
        assert_eq!(go("down", 2), Some((2, 2)));
        assert_eq!(go("home", 2), Some((2, 0)));
        assert_eq!(go("end", 0), Some((2, 2)));
        assert_eq!(go("enter", 0), None);
    }

    #[test]
    fn sideways_skips_empty_columns_and_prefers_linked_then_nearest() {
        let columns = columns();

        assert_eq!(
            neighbour("right", 0, 1, &columns, center, |_, _| false),
            Some((2, 1))
        );
        assert_eq!(
            neighbour("right", 0, 1, &columns, center, |_, other| other == "e"),
            Some((2, 2))
        );
        assert_eq!(
            neighbour("right", 2, 0, &columns, center, |_, _| false),
            None
        );
        assert_eq!(
            neighbour("left", 2, 2, &columns, center, |_, _| false),
            Some((0, 1))
        );
        assert_eq!(
            neighbour("left", 0, 0, &columns, center, |_, _| false),
            None
        );
    }
}
