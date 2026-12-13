export interface ChatThreadProps {
  messages: ChatMessageData[];
  locale?: string;
  label?: string;
  height?: number | string;
  className?: string;
}
export declare function ChatThread(props: ChatThreadProps): React.ReactElement;
