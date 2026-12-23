//! List math: the page buttons of `Pagination`, moving items in `Sortable` and `Kanban`, and the
//! visible rows of `Tree`.

/// One slot of a row of page buttons.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum PageSlot {
    Page(usize),
    Gap,
}

/// The slots of a row of page buttons: every page up to seven, else the first, the last and the
/// ones around `page`, with a gap where pages are left out. `page` counts from 1.
pub fn page_list(page: usize, count: usize) -> Vec<PageSlot> {
    if count <= 7 {
        return (1..=count).map(PageSlot::Page).collect();
    }

    let (page, count) = (page as i64, count as i64);
    let (mut start, mut end) = (page - 1, page + 1);

    if page >= count - 2 {
        start = count - 4;
        end = count - 1;
    }

    if page <= 3 {
        start = 2;
        end = 5;
    }

    let mut slots = vec![PageSlot::Page(1)];

    if start > 2 {
        slots.push(PageSlot::Gap);
    }

    slots.extend((start..=end).map(|number| PageSlot::Page(number as usize)));

    if end < count - 1 {
        slots.push(PageSlot::Gap);
    }

    slots.push(PageSlot::Page(count as usize));

    slots
}

/// Returns a copy of `items` with the one at `from` moved to `to`.
/// The order that puts the items of each section together, sections in the order they first
/// appear. `sections` holds the section of each item.
pub fn section_order<T: PartialEq>(sections: &[T]) -> Vec<usize> {
    let mut order: Vec<usize> = (0..sections.len()).collect();
    let first = |index: usize| sections.iter().position(|item| *item == sections[index]);

    order.sort_by_key(|&index| first(index));

    order
}

pub fn move_item<T: Clone>(items: &[T], from: usize, to: usize) -> Vec<T> {
    let mut moved = items.to_vec();

    if from >= moved.len() {
        return moved;
    }

    let item = moved.remove(from);

    moved.insert(to.min(moved.len()), item);

    moved
}

/// What a card drag shows: where the card came from and where it would land.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct KanbanDrag {
    /// The column the card would land in.
    pub column: usize,
    pub from_column: usize,
    pub from_index: usize,
    /// The index in `column` the card would land at.
    pub over: usize,
}

/// A card of the board, as the column and index it has in the data.
pub type CardSlot = (usize, usize);

/// The cards of each column as they show while `drag` is on: the dragged card leaves its column
/// and sits at `over` in the target one. `lengths` are the card counts of the columns.
pub fn kanban_view(lengths: &[usize], drag: Option<KanbanDrag>) -> Vec<Vec<CardSlot>> {
    let mut view: Vec<Vec<CardSlot>> = lengths
        .iter()
        .enumerate()
        .map(|(column, &length)| (0..length).map(|index| (column, index)).collect())
        .collect();

    let Some(drag) = drag.filter(|drag| {
        drag.column < view.len()
            && view
                .get(drag.from_column)
                .is_some_and(|column| drag.from_index < column.len())
    }) else {
        return view;
    };

    view[drag.from_column].retain(|&slot| slot != (drag.from_column, drag.from_index));

    let target = &mut view[drag.column];
    target.insert(
        drag.over.min(target.len()),
        (drag.from_column, drag.from_index),
    );

    view
}

/// A node of a tree. A node with `children` is a folder, even when they are empty.
pub trait TreeLike: Sized {
    fn id(&self) -> &str;
    fn children(&self) -> Option<&[Self]>;
}

/// One visible row of a tree.
pub struct TreeRow<'a, N> {
    pub node: &'a N,
    pub level: usize,
    pub folder: bool,
    pub open: bool,
    /// The index in the rows of the folder this node is in.
    pub parent: Option<usize>,
    /// Position among the siblings, from 1.
    pub position: usize,
    /// Number of siblings, with this node.
    pub size: usize,
}

/// The rows a tree shows: its nodes in order, with the children of the open folders after them.
pub fn tree_flat<'a, N: TreeLike>(nodes: &'a [N], open: &[impl AsRef<str>]) -> Vec<TreeRow<'a, N>> {
    let mut rows = Vec::new();

    push_tree_rows(nodes, open, 0, None, &mut rows);

    rows
}

fn push_tree_rows<'a, N: TreeLike>(
    nodes: &'a [N],
    open: &[impl AsRef<str>],
    level: usize,
    parent: Option<usize>,
    rows: &mut Vec<TreeRow<'a, N>>,
) {
    for (index, node) in nodes.iter().enumerate() {
        let children = node.children();
        let is_open = children.is_some() && open.iter().any(|id| id.as_ref() == node.id());
        let at = rows.len();

        rows.push(TreeRow {
            node,
            level,
            folder: children.is_some(),
            open: is_open,
            parent,
            position: index + 1,
            size: nodes.len(),
        });

        if let (true, Some(children)) = (is_open, children) {
            push_tree_rows(children, open, level + 1, Some(at), rows);
        }
    }
}

/// The card an arrow key, Home or End moves focus to from `from`, or `None` when it stays.
/// Up and Down do not wrap. Left and Right go to the nearest column with cards, at the same index
/// or the last one if it is shorter. `lengths` has the size of each column.
pub fn kanban_neighbor(key: &str, from: CardSlot, lengths: &[usize]) -> Option<CardSlot> {
    let (column, index) = from;
    let step: isize = match key {
        "up" => return index.checked_sub(1).map(|index| (column, index)),
        "down" => return (index + 1 < lengths[column]).then_some((column, index + 1)),
        "home" => return Some((column, 0)),
        "end" => return Some((column, lengths[column] - 1)),
        "left" => -1,
        "right" => 1,
        _ => return None,
    };
    let mut next = column as isize + step;

    while next >= 0 && (next as usize) < lengths.len() {
        let length = lengths[next as usize];

        if length > 0 {
            return Some((next as usize, index.min(length - 1)));
        }

        next += step;
    }

    None
}

#[cfg(test)]
mod tests {
    use super::PageSlot::{Gap, Page};
    use super::{
        KanbanDrag, TreeLike, kanban_neighbor, kanban_view, move_item, page_list, tree_flat,
    };

    #[test]
    fn short_ranges_show_every_page() {
        assert_eq!(page_list(1, 1), [Page(1)]);
        assert_eq!(page_list(4, 7), (1..=7).map(Page).collect::<Vec<_>>());
    }

    #[test]
    fn the_start_keeps_the_first_pages_and_one_gap() {
        assert_eq!(
            page_list(2, 12),
            [Page(1), Page(2), Page(3), Page(4), Page(5), Gap, Page(12)]
        );
    }

    #[test]
    fn the_middle_has_a_gap_on_each_side() {
        assert_eq!(
            page_list(6, 12),
            [Page(1), Gap, Page(5), Page(6), Page(7), Gap, Page(12)]
        );
    }

    #[test]
    fn the_end_keeps_the_last_pages_and_one_gap() {
        assert_eq!(
            page_list(11, 12),
            [Page(1), Gap, Page(8), Page(9), Page(10), Page(11), Page(12)]
        );
    }
    #[test]
    fn move_item_takes_one_out_and_puts_it_back() {
        assert_eq!(move_item(&[1, 2, 3, 4], 0, 2), [2, 3, 1, 4]);
        assert_eq!(move_item(&[1, 2, 3, 4], 3, 0), [4, 1, 2, 3]);
        assert_eq!(move_item(&[1, 2, 3], 1, 1), [1, 2, 3]);
    }

    #[test]
    fn move_item_ignores_an_index_out_of_range() {
        assert_eq!(move_item(&[1, 2], 2, 0), [1, 2]);
    }

    #[test]
    fn kanban_view_ignores_a_drag_that_no_longer_fits() {
        let place = |column, from_column, from_index| KanbanDrag {
            column,
            from_column,
            from_index,
            over: 0,
        };
        let plain = kanban_view(&[2, 1], None);

        assert_eq!(kanban_view(&[2, 1], Some(place(2, 0, 0))), plain);
        assert_eq!(kanban_view(&[2, 1], Some(place(1, 2, 0))), plain);
        assert_eq!(kanban_view(&[2, 1], Some(place(1, 0, 2))), plain);
    }

    #[test]
    fn kanban_view_moves_the_dragged_card_to_the_target_column() {
        let drag = KanbanDrag {
            column: 1,
            from_column: 0,
            from_index: 1,
            over: 0,
        };

        assert_eq!(
            kanban_view(&[3, 1], None),
            [vec![(0, 0), (0, 1), (0, 2)], vec![(1, 0)]]
        );
        assert_eq!(
            kanban_view(&[3, 1], Some(drag)),
            [vec![(0, 0), (0, 2)], vec![(0, 1), (1, 0)]]
        );
    }

    #[test]
    fn kanban_view_reorders_inside_a_column() {
        let drag = KanbanDrag {
            column: 0,
            from_column: 0,
            from_index: 0,
            over: 2,
        };

        assert_eq!(
            kanban_view(&[3], Some(drag)),
            [vec![(0, 1), (0, 2), (0, 0)]]
        );
    }

    #[test]
    fn kanban_neighbor_moves_inside_a_column_without_wrapping() {
        let lengths = [3, 2];

        assert_eq!(kanban_neighbor("down", (0, 0), &lengths), Some((0, 1)));
        assert_eq!(kanban_neighbor("down", (0, 2), &lengths), None);
        assert_eq!(kanban_neighbor("up", (0, 0), &lengths), None);
        assert_eq!(kanban_neighbor("up", (0, 2), &lengths), Some((0, 1)));
        assert_eq!(kanban_neighbor("home", (0, 2), &lengths), Some((0, 0)));
        assert_eq!(kanban_neighbor("end", (0, 0), &lengths), Some((0, 2)));
        assert_eq!(kanban_neighbor("tab", (0, 0), &lengths), None);
    }

    #[test]
    fn kanban_neighbor_crosses_columns_and_skips_empty_ones() {
        let lengths = [3, 0, 2];

        assert_eq!(kanban_neighbor("right", (0, 1), &lengths), Some((2, 1)));
        assert_eq!(kanban_neighbor("right", (0, 2), &lengths), Some((2, 1)));
        assert_eq!(kanban_neighbor("left", (2, 1), &lengths), Some((0, 1)));
        assert_eq!(kanban_neighbor("left", (0, 0), &lengths), None);
        assert_eq!(kanban_neighbor("right", (2, 0), &lengths), None);
    }

    struct Node(&'static str, Option<Vec<Self>>);

    #[test]
    fn sections_keep_the_order_they_first_appear_in() {
        assert_eq!(super::section_order(&["a", "b", "a", "c", "b"]), [0, 2, 1, 4, 3]);
        assert_eq!(super::section_order::<&str>(&[]), Vec::<usize>::new());
    }

    impl TreeLike for Node {
        fn id(&self) -> &str {
            self.0
        }

        fn children(&self) -> Option<&[Self]> {
            self.1.as_deref()
        }
    }

    #[test]
    fn tree_flat_lists_the_children_of_open_folders_only() {
        let nodes = [
            Node(
                "app",
                Some(vec![
                    Node("a", None),
                    Node("lib", Some(vec![Node("x", None)])),
                ]),
            ),
            Node("public", Some(vec![])),
            Node("env", None),
        ];
        let ids = |open: &[&str]| -> Vec<(&str, usize, bool)> {
            tree_flat(&nodes, open)
                .iter()
                .map(|row| (row.node.id(), row.level, row.open))
                .collect()
        };

        assert_eq!(
            ids(&[]),
            [("app", 0, false), ("public", 0, false), ("env", 0, false)]
        );
        assert_eq!(
            ids(&["app", "lib", "env"]),
            [
                ("app", 0, true),
                ("a", 1, false),
                ("lib", 1, true),
                ("x", 2, false),
                ("public", 0, false),
                ("env", 0, false),
            ]
        );

        let rows = tree_flat(&nodes, &["app"]);

        assert_eq!(
            (rows[2].parent, rows[2].position, rows[2].size),
            (Some(0), 2, 2)
        );
    }
}
