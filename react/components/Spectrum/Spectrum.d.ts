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
