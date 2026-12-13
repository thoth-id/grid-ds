export interface StepperStep {
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Marks the step as failed. */
  error?: boolean;
}
export interface StepperProps {
  steps: StepperStep[];
  /** Index of the current step. Earlier steps are complete. */
  current: number;
  orientation?: 'horizontal' | 'vertical';
  /** Called with the index of a completed step; only completed steps are clickable. */
  onStepClick?: (index: number) => void;
  label?: string;
  className?: string;
}
export declare function Stepper(props: StepperProps): React.ReactElement;
