export interface SliderProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: React.ReactNode;
  showValue?: boolean;
  format?: (value: number) => React.ReactNode;
  disabled?: boolean;
  id?: string;
  className?: string;
}
export declare function Slider(props: SliderProps): React.ReactElement;
