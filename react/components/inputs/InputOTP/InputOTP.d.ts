export interface InputOTPProps extends FieldProps { length?: number; groupSize?: number; pattern?: 'numeric' | 'alphanumeric'; value?: string; defaultValue?: string; onChange?: (value: string) => void; onComplete?: (value: string) => void; disabled?: boolean; id?: string }
export declare function InputOTP(props: InputOTPProps): React.ReactElement;
