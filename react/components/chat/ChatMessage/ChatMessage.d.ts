export interface ChatAttachment { name: string; size?: string; href?: string }
export type ChatStatus = 'sent' | 'delivered' | 'read';
export interface ChatMessageData {
  id: RowId;
  author?: string;
  own?: boolean;
  time: string | number | Date;
  text: string;
  status?: ChatStatus;
  attachments?: ChatAttachment[];
}
export interface ChatMessageProps {
  author?: string;
  own?: boolean;
  time?: string | number | Date;
  status?: ChatStatus;
  attachments?: ChatAttachment[];
  grouped?: boolean;
  locale?: string;
  className?: string;
  children?: React.ReactNode;
}
export declare function ChatMessage(props: ChatMessageProps): React.ReactElement;
