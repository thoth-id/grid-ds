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
