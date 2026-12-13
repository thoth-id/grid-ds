export interface StatProps {
  label: React.ReactNode;
  value: React.ReactNode;
  delta?: React.ReactNode;
  trend?: 'up' | 'down' | 'flat';
  good?: 'up' | 'down';
  tone?: Tone;
  caption?: React.ReactNode;
  sparkline?: React.ReactNode;
  className?: string;
}
export declare function Stat(props: StatProps): React.ReactElement;
