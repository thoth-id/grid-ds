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
