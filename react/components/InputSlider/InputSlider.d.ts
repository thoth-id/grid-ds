export type InputSliderProps = InputBaseProps<number, HTMLInputElement, {
  min?: number;
  max?: number;
  /** Default 1 */
  step?: number;
  /** Shows the value above the track, on the right. Default true. */
  showValue?: boolean;
  /** Changes how the value is shown */
  format?: (value: number) => React.ReactNode;
}, InputTextNative>;
export declare const InputSlider: React.ForwardRefExoticComponent<InputSliderProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Slider: typeof InputSlider }
