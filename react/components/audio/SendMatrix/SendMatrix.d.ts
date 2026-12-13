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
