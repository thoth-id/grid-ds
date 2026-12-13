export interface ChatComposerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSend?: (text: string) => void;
  onAttach?: () => void;
  placeholder?: string;
  label?: string;
  maxRows?: number;
  disabled?: boolean;
  className?: string;
}
export declare function ChatComposer(props: ChatComposerProps): React.ReactElement;
