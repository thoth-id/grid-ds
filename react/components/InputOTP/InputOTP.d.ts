export type InputOTPProps = InputBaseProps<string, HTMLInputElement, {
  /** Number of cells. Default 6 */
  length?: number;
  /** Splits the cells with a dash: 3 gives 123-456 */
  groupSize?: number;
  /** Characters accepted. Default `numeric` */
  pattern?: 'numeric' | 'alphanumeric';
  onComplete?: (value: string) => void;
}, InputTextNative>;
export declare const InputOTP: React.ForwardRefExoticComponent<InputOTPProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { OTP: typeof InputOTP }
