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

export interface ChannelStripProps {
  label: string;
  level?: MeterValue;
  volume?: number;
  defaultVolume?: number;
  onVolumeChange?: (db: number) => void;
  pan?: number;
  defaultPan?: number;
  onPanChange?: (pan: number) => void;
  muted?: boolean;
  defaultMuted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  solo?: boolean;
  defaultSolo?: boolean;
  onSoloChange?: (solo: boolean) => void;
  length?: number;
  disabled?: boolean;
  className?: string;
}
export declare function ChannelStrip(props: ChannelStripProps): React.ReactElement;

export interface SpectrumProps {
  bins?: number[];
  analyser?: AnalyserNode;
  sampleRate?: number;
  mode?: 'bars' | 'line';
  min?: number;
  max?: number;
  fMin?: number;
  fMax?: number;
  bands?: number;
  height?: number;
  label?: string;
  className?: string;
}
export declare function Spectrum(props: SpectrumProps): React.ReactElement;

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

export interface TransportProps {
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  recording?: boolean;
  defaultRecording?: boolean;
  onRecordingChange?: (recording: boolean) => void;
  loop?: boolean;
  defaultLoop?: boolean;
  onLoopChange?: (loop: boolean) => void;
  onStop?: () => void;
  onBack?: () => void;
  onForward?: () => void;
  controls?: Array<'back' | 'record' | 'forward' | 'loop'>;
  time?: number;
  duration?: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  disabled?: boolean;
  className?: string;
}
export declare function Transport(props: TransportProps): React.ReactElement;

export interface XYValue { x: number; y: number }

export interface XYPadProps {
  value?: XYValue;
  defaultValue?: XYValue;
  onChange?: (value: XYValue) => void;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  step?: number;
  bigStep?: number;
  xLabel?: string;
  yLabel?: string;
  formatX?: (x: number) => string;
  formatY?: (y: number) => string;
  size?: number;
  showValue?: boolean;
  label?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}
export declare function XYPad(props: XYPadProps): React.ReactElement;

export interface SendMatrixRow {
  id: string;
  label: string;
  icon?: IconName;
  description?: string;
  level?: MeterValue;
  muted?: boolean;
}

export interface SendMatrixColumn {
  id: string;
  label: string;
  icon?: IconName;
  description?: string;
  hidden?: boolean;
}

export interface SendMatrixCell { level: number; on: boolean }

export type SendMatrixValue = Record<string, Record<string, SendMatrixCell>>;

export interface SendMatrixProps {
  rows: SendMatrixRow[];
  columns: SendMatrixColumn[];
  value?: SendMatrixValue;
  defaultValue?: SendMatrixValue;
  onChange?: (next: SendMatrixValue) => void;
  control?: 'fader' | 'knob';
  unit?: 'db' | 'percent';
  master?: Record<string, number>;
  onMasterChange?: (next: Record<string, number>) => void;
  masterLabel?: string;
  onHiddenChange?: (columnId: string, hidden: boolean) => void;
  rowActions?: (row: SendMatrixRow) => React.ReactNode;
  label: string;
  className?: string;
}
export declare function SendMatrix(props: SendMatrixProps): React.ReactElement;
