export interface WaveformSelection { start: number; end: number }

export interface WaveformProps {
  peaks: number[];
  format?: 'abs' | 'pairs';
  duration: number;
  value?: number;
  defaultValue?: number;
  onChange?: (seconds: number) => void;
  selectable?: boolean;
  selection?: WaveformSelection | null;
  defaultSelection?: WaveformSelection | null;
  onSelectionChange?: (selection: WaveformSelection | null) => void;
  step?: number;
  height?: number;
  showTime?: boolean;
  label?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}
export declare function Waveform(props: WaveformProps): React.ReactElement;
