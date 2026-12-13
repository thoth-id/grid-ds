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
