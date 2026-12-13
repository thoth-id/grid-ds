export interface FileProgress {
  /** 0 to 100. Leave out for an indeterminate bar */
  value?: number;
  status?: 'uploading' | 'done' | 'error';
  /** Replaces the default "Uploaded" or "Failed" text */
  message?: string;
}
export interface InputFileOwnProps {
  /** Extensions, MIME types or `'*'` for any file: `['.svg', '.pdf']`, `['image/*']`. Filters the dialog and dropped files. */
  accept?: readonly string[] | '*';
  /** Bytes */
  maxSize?: number;
  maxFiles?: number;
  /** `dropzone` (default) or a compact button with the file name */
  variant?: 'dropzone' | 'button';
  /** Upload state per file, keyed by file name */
  progress?: Record<string, FileProgress>;
}
/** Native attributes of the browse button */
export type InputFileNative = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'>;
/** One file: the value is a `File` or `null` */
export type InputFileSingleProps = InputBaseProps<File | null, HTMLButtonElement, InputFileOwnProps & { multiple?: false }, InputFileNative>;
/** Several files: the value is a `File[]` */
export type InputFileMultipleProps = InputBaseProps<File[], HTMLButtonElement, InputFileOwnProps & { multiple: true }, InputFileNative>;
export type InputFileProps = InputFileSingleProps | InputFileMultipleProps;
export declare const InputFile: React.ForwardRefExoticComponent<InputFileProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { File: typeof InputFile }
