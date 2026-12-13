export interface FaderProps {
  unit?: 'db' | 'percent';
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  ticks?: number[];
  orientation?: 'vertical' | 'horizontal';
  length?: number;
  label?: string;
  meter?: MeterValue;
  meterProps?: Partial<Omit<MeterProps, 'value' | 'orientation' | 'length'>>;
  format?: (value: number) => React.ReactNode;
  showValue?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}
export declare function Fader(props: FaderProps): React.ReactElement;
