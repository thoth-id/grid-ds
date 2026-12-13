export type MeterValue = number | [number, number];

export interface MeterProps {
  value: MeterValue;
  unit?: 'db' | 'linear';
  min?: number;
  max?: number;
  orientation?: 'vertical' | 'horizontal';
  segments?: number;
  length?: number;
  thickness?: number;
  warnAt?: number;
  clipAt?: number;
  peak?: boolean;
  peakHold?: number;
  peakDecay?: number;
  peakStyle?: 'cell' | 'tick';
  clip?: boolean;
  onClipReset?: () => void;
  labels?: boolean;
  label?: string;
  className?: string;
}
export declare function Meter(props: MeterProps): React.ReactElement;
