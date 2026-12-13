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
