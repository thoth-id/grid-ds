export interface FlowEdgeRef { from: string; to: string }

export function flowTrace(edges: FlowEdgeRef[], from: string, dir: string): { nodes: Record<string, boolean>; edges: Record<number, boolean> } {
  const seen: Record<string, boolean> = {}, hit: Record<number, boolean> = {}, stack = [from], a = dir === 'down' ? 'from' : 'to', b = dir === 'down' ? 'to' : 'from';
  seen[from] = true;
  while (stack.length) {
    const cur = stack.pop();
    edges.forEach((e, i) => {
      if (e[a] !== cur) return;
      hit[i] = true;
      if (!seen[e[b]]) { seen[e[b]] = true; stack.push(e[b]); }
    });
  }
  return { nodes: seen, edges: hit };
}

export function flowPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = Math.max(24, Math.abs(x2 - x1) / 2);
  return 'M' + x1 + ',' + y1 + 'C' + (x1 + dx) + ',' + y1 + ' ' + (x2 - dx) + ',' + y2 + ' ' + x2 + ',' + y2;
}

export function flowEdgeClass(style?: string | null, tone?: string | null): string {
  return 'gds-flow-edge gds-flow-edge--' + (style || 'solid') + ' gds-flow-tone--' + (tone || 'ink');
}
