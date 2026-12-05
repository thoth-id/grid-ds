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

export interface BarSeries {
  name: string;
  data: number[];
}

export interface BarChartProps {
  categories: string[];
  series?: BarSeries[];
  data?: number[];
  name?: string;
  orientation?: 'vertical' | 'horizontal';
  height?: number;
  format?: (value: number) => string;
  axisFormat?: (value: number) => string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  thresholds?: ChartThreshold[];
  label?: string;
  className?: string;
}
export declare function BarChart(props: BarChartProps): React.ReactElement;

export interface LinePoint {
  x: number | string;
  y: number;
}

export interface LineSeries {
  name: string;
  data: LinePoint[];
}

export interface LineChartProps {
  series: LineSeries[];
  height?: number;
  format?: (value: number) => string;
  axisFormat?: (value: number) => string;
  xFormat?: (x: number, full?: boolean) => string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  yMin?: number;
  yMax?: number;
  thresholds?: ChartThreshold[];
  label?: string;
  className?: string;
}
export declare function LineChart(props: LineChartProps): React.ReactElement;
