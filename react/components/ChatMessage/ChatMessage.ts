import { chatTime } from '../../../core/lib/dates';
import type { IconName } from '../../../core/lib/icons';
import { cx } from '../../../core/lib/utils';
import type { RowId } from '../Table/Table';
import { useLocale, useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { h } from '../../shared/react';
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
  children?: ReactNode;
}

const CHAT_STATE: Record<ChatStatus, IconName> = { sent: 'check', delivered: 'done_all', read: 'done_all' };

function ChatMessage(p: ChatMessageProps): ReactElement {
  const t = useT(), locale = useLocale(p.locale);
  const d = p.time == null ? null : new Date(p.time);
  const stateLabel = { sent: t('extras.chat.sent', 'Sent'), delivered: t('extras.chat.delivered', 'Delivered'), read: t('extras.chat.read', 'Read') };
  return h('div', { className: cx('gds-chat-msg', p.own && 'is-own', p.grouped && 'is-grouped', p.className) },
    !p.grouped && h('div', { className: 'gds-chat-meta' },
      !p.own && p.author && h('strong', { className: 'gds-chat-author' }, p.author),
      d && h('time', { className: 'gds-chat-time', dateTime: d.toISOString() }, chatTime(d, locale))),
    h('div', { className: 'gds-chat-bubble' },
      p.children && h('div', { className: 'gds-chat-text' }, p.children),
      p.attachments && p.attachments.length > 0 && h('ul', { className: 'gds-chat-files' }, p.attachments.map(function (a, i) {
        const inner = [h(Icon, { key: 'i', name: 'description' }), h('span', { key: 'n', className: 'gds-chat-file-name' }, a.name), a.size && h('span', { key: 's', className: 'gds-chat-file-size' }, a.size)];
        return h('li', { key: i }, a.href ? h('a', { className: 'gds-chat-file', href: a.href, download: a.name }, inner) : h('span', { className: 'gds-chat-file' }, inner));
      })),
      p.own && p.status && h('span', { className: cx('gds-chat-state', 'is-' + p.status), role: 'img', 'aria-label': stateLabel[p.status] }, h(Icon, { name: CHAT_STATE[p.status], size: 14 }))));
}

export { ChatMessage };
