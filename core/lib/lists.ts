export interface KanbanDrag { id: string | number; fromCol: number; fromIdx: number; col: number; over: number }

export function kanbanView<I extends { id: string | number }>(cols: { items: I[] }[], d?: KanbanDrag | null): I[][] {
  if (!d) return cols.map((c) => c.items);
  const item = cols[d.fromCol].items[d.fromIdx];
  return cols.map((c, ci) => {
    const a = c.items.filter((x) => x.id !== d.id);
    if (ci === d.col) a.splice(d.over, 0, item);
    return a;
  });
}

export function pageList(page: number, count: number): (number | string)[] {
  const out: (number | string)[] = [];
  let i: number;
  if (count <= 7) { for (i = 1; i <= count; i++) out.push(i); return out; }
  const s = page <= 3 ? 2 : page >= count - 2 ? count - 4 : page - 1;
  const e = page <= 3 ? 5 : page >= count - 2 ? count - 1 : page + 1;
  out.push(1);
  if (s > 2) out.push('gap-s');
  for (i = s; i <= e; i++) out.push(i);
  if (e < count - 1) out.push('gap-e');
  out.push(count);
  return out;
}

export function moveItem<T>(arr: T[], from: number, to: number): T[] {
  const a = arr.slice();
  a.splice(to, 0, a.splice(from, 1)[0]);
  return a;
}

export interface TreeNodeLike<N> { id: string | number; children?: N[] }

export interface TreeRow<N extends TreeNodeLike<N>> {
  node: N;
  level: number;
  parentId: string | number | null | undefined;
  pos: number;
  size: number;
  folder: boolean;
  open: boolean;
}

export function treeFlat<N extends TreeNodeLike<N>>(nodes: N[], open: (string | number)[], level: number, parentId: string | number | null | undefined, out: TreeRow<N>[]): TreeRow<N>[] {
  nodes.forEach((n, i) => {
    const folder = Array.isArray(n.children), on = folder && open.indexOf(n.id) >= 0;
    out.push({ node: n, level, parentId, pos: i + 1, size: nodes.length, folder, open: on });
    if (on && n.children) treeFlat(n.children, open, level + 1, n.id, out);
  });
  return out;
}
