export type FlowTone = 'ink' | 'quiet' | 'muted' | 'success' | 'warning' | 'danger';
export type FlowEdgeStyle = 'solid' | 'dashed' | 'dotted' | 'dashdot';

export interface FlowColumn { id: string; label: string; icon?: IconName; align?: 'start' | 'center' }
export interface FlowNode { id: string; column: string; title: string; subtitle?: string; icon?: IconName; tone?: FlowTone }
export interface FlowEdge { from: string; to: string; style?: FlowEdgeStyle; tone?: FlowTone; animated?: boolean }
export interface FlowLegendItem { style?: FlowEdgeStyle; tone?: FlowTone; label: string }

export interface FlowGraphProps {
  columns: FlowColumn[];
  nodes: FlowNode[];
  edges: FlowEdge[];
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string | null) => void;
  legend?: FlowLegendItem[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  label?: string;
  className?: string;
}
export declare function FlowGraph(props: FlowGraphProps): React.ReactElement;
