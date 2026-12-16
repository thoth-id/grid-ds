export interface FlowEdgeRef {
  from: string
  to: string
}

export interface FlowTrace {
  edges: Record<number, boolean>
  nodes: Record<string, boolean>
}

export function flowTrace(edges: FlowEdgeRef[], from: string, direction: string): FlowTrace {
  const seen: Record<string, boolean> = {}
  const hit: Record<number, boolean> = {}
  const stack = [from]
  const source = direction === 'down' ? 'from' : 'to'
  const target = direction === 'down' ? 'to' : 'from'

  seen[from] = true

  while (stack.length) {
    const current = stack.pop()

    for (const [index, edge] of edges.entries()) {
      if (edge[source] === current) {
        hit[index] = true

        if (!seen[edge[target]]) {
          seen[edge[target]] = true
          stack.push(edge[target])
        }
      }
    }
  }

  return {
    edges: hit,
    nodes: seen
  }
}

export function flowPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = Math.max(24, Math.abs(x2 - x1) / 2)

  return 'M' + x1 + ',' + y1 + 'C' + (x1 + dx) + ',' + y1 + ' ' + (x2 - dx) + ',' + y2 + ' ' + x2 + ',' + y2
}

export function flowEdgeClass(style?: string | null, tone?: string | null): string {
  return 'gds-flow-edge gds-flow-edge--' + (style || 'solid') + ' gds-flow-tone--' + (tone || 'ink')
}
