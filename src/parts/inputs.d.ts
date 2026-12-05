export interface FileProgress {
  /** 0 to 100. Leave out for an indeterminate bar */
  value?: number;
  status?: 'uploading' | 'done' | 'error';
  /** Replaces the default "Uploaded" or "Failed" text */
  message?: string;
}
export interface FileInputProps extends FieldProps {
  files?: File[];
  defaultFiles?: File[];
  onChange?: (files: File[]) => void;
  /** Same format as the native attribute: ".pdf,image/*" */
  accept?: string;
  multiple?: boolean;
  /** Bytes */
  maxSize?: number;
  maxFiles?: number;
  /** `dropzone` (default) or a compact button with the file name */
  variant?: 'dropzone' | 'button';
  /** Upload state per file, keyed by file name */
  progress?: Record<string, FileProgress>;
  disabled?: boolean;
  id?: string;
}
export declare function FileInput(props: FileInputProps): React.ReactElement;

export interface DownloadButtonProps {
  /** URL to save. Use with `filename` */
  href?: string;
  filename?: string;
  /** Resolve with a Blob or a URL to save it, or with nothing if you saved it yourself. Reject to show the error and a retry */
  onDownload?: () => Promise<Blob | string | void>;
  /** Shown beside the label, e.g. "PDF, 1.2 MB" */
  sizeLabel?: string;
  /** 0 to 100 while working */
  progress?: number;
  errorText?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  disabled?: boolean;
  className?: string;
  /** Idle label, default "Download" */
  children?: React.ReactNode;
}
export declare function DownloadButton(props: DownloadButtonProps): React.ReactElement;

export interface NumberInputProps extends FieldProps {
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Default 1 */
  step?: number;
  /** Fixed decimal places. Default: the decimals of `step` */
  precision?: number;
  /** Format and parse locale. Defaults to the GridProvider locale, then "en-US". */
  locale?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  decrementLabel?: string;
  incrementLabel?: string;
  id?: string;
}
export declare function NumberInput(props: NumberInputProps): React.ReactElement;

export interface MultiSelectOption { value: string; label: string; disabled?: boolean }
export interface MultiSelectProps extends FieldProps {
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (values: string[]) => void;
  /** Let people add values that are not in `options` */
  creatable?: boolean;
  /** Most values that can be selected */
  max?: number;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
export declare function MultiSelect(props: MultiSelectProps): React.ReactElement;
