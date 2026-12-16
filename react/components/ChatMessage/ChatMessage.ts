import { chatTime } from '../../../core/lib/dates';
import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import type { RowId } from '../Table/Table';
import { useLocale, useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { React, h } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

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
  /** Message content. `ChatMessage.Actions` renders below the bubble. */
  children?: ReactNode;
}
export interface ChatMessageActionsProps { children?: ReactNode }
export interface ChatMessageComponent {
  (props: ChatMessageProps): ReactElement;
  Actions: (props: ChatMessageActionsProps) => ReactElement;
}

const CHAT_STATE: Record<ChatStatus, IconName> = { sent: 'check', delivered: 'done_all', read: 'done_all' };

function ChatMessageActions(p: ChatMessageActionsProps): ReactElement { return h(React.Fragment, null, p.children); }

function ChatMessage(p: ChatMessageProps): ReactElement {
  const t = useT(), locale = useLocale(p.locale);
  let actions: ReactElement<ChatMessageActionsProps> | null = null;
  const content: ReactNode[] = [];
  React.Children.toArray(p.children).forEach(function (c) {
    if (React.isValidElement(c) && c.type === ChatMessageActions) actions = c as ReactElement<ChatMessageActionsProps>;
    else content.push(c);
  });
  const d = p.time == null ? null : new Date(p.time);
  const stateLabel = { sent: t('extras.chat.sent', 'Sent'), delivered: t('extras.chat.delivered', 'Delivered'), read: t('extras.chat.read', 'Read') };
  return h('div', { className: cx('gds-chat-msg', p.own && 'is-own', p.grouped && 'is-grouped', p.className) },
    !p.grouped && h('div', { className: 'gds-chat-meta' },
      !p.own && p.author && h('strong', { className: 'gds-chat-author' }, p.author),
      d && h('time', { className: 'gds-chat-time', dateTime: d.toISOString() }, chatTime(d, locale))),
    h('div', { className: 'gds-chat-bubble' },
      content.length > 0 && h('div', { className: 'gds-chat-text' }, content),
      p.attachments && p.attachments.length > 0 && h('ul', { className: 'gds-chat-files' }, p.attachments.map(function (a, i) {
        const inner = [h(Icon, { key: 'i', name: 'description' }), h('span', { key: 'n', className: 'gds-chat-file-name' }, a.name), a.size && h('span', { key: 's', className: 'gds-chat-file-size' }, a.size)];
        return h('li', { key: i }, a.href ? h('a', { className: 'gds-chat-file', href: a.href, download: a.name }, inner) : h('span', { className: 'gds-chat-file' }, inner));
      })),
      p.own && p.status && h('span', { className: cx('gds-chat-state', 'is-' + p.status), role: 'img', 'aria-label': stateLabel[p.status] }, h(Icon, { name: CHAT_STATE[p.status], size: 14 }))),
    actions && h('div', { className: 'gds-chat-actions' }, (actions as ReactElement<ChatMessageActionsProps>).props.children));
}

const ChatMessageExport: ChatMessageComponent = Object.assign(ChatMessage, { Actions: ChatMessageActions });

export { ChatMessageExport as ChatMessage };
