export interface KnobProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  bipolar?: boolean;
  layout?: 'stack' | 'inline';
  label?: string;
  'aria-label'?: string;
  format?: (value: number) => React.ReactNode;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  id?: string;
  className?: string;
}
export declare function Knob(props: KnobProps): React.ReactElement;
