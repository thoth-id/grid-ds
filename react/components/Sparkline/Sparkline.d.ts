export type ChartTone = 'danger' | 'warning' | 'success';

export interface ChartThreshold {
  value: number;
  label?: string;
  tone?: ChartTone;
}

export interface SparklineProps {
  data: number[];
  height?: number;
  showLast?: boolean;
  format?: (value: number) => string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  label?: string;
  className?: string;
}
export declare function Sparkline(props: SparklineProps): React.ReactElement;
