import { addDays, sameDay } from '../../../core/lib/dates';
import { cx } from '../../../core/lib/utils';
import { ChatMessage } from '../ChatMessage/ChatMessage';
import type { ChatMessageData } from '../ChatMessage/ChatMessage';
import type { RowId } from '../Table/Table';
import { useIsoLayoutEffect } from '../../shared/hooks';
import { useLocale, useT } from '../../shared/i18n';
import { h, useEffect, useRef, useState } from '../../shared/react';
import type { ReactElement, UIEvent } from 'react';

export interface ChatThreadProps {
  messages: ChatMessageData[];
  locale?: string;
  label?: string;
  height?: number | string;
  className?: string;
}

function ChatThread(p: ChatThreadProps): ReactElement {
  const t = useT(), locale = useLocale(p.locale);
  const msgs = p.messages || [];
  const box = useRef<HTMLDivElement>(null), seen = useRef<RowId | null>(null), near = useRef(true);
  const as = useState(''), said = as[0], setSaid = as[1];
  const last = msgs[msgs.length - 1];
  const lastId = last && last.id;

  useIsoLayoutEffect(function () {
    const el = box.current;
    if (el && (near.current || (last && last.own))) el.scrollTop = el.scrollHeight;
  }, [msgs.length]);
  useEffect(function () {
    if (seen.current !== null && lastId !== seen.current && last && !last.own) {
      setSaid(t('extras.chat.newMessage', 'New message from {author}').replace('{author}', last.author || '') + ': ' + last.text);
    }
    seen.current = lastId == null ? '' : lastId;
  }, [lastId]);

  function dayLabel(d: Date) {
    const now = new Date();
    if (sameDay(d, now)) return t('extras.chat.today', 'Today');
    if (sameDay(d, addDays(now, -1))) return t('extras.chat.yesterday', 'Yesterday');
    return d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
  }
  let prev: { m: ChatMessageData; d: Date } | null = null;
  const rows: ReactElement[] = [];
  msgs.forEach(function (m) {
    const d = new Date(m.time), newDay = !prev || !sameDay(prev.d, d);
    if (newDay) rows.push(h('div', { key: 'day' + m.id, role: 'separator', className: 'gds-chat-day' }, h('span', null, dayLabel(d))));
    const grouped = !!prev && !newDay && prev.m.author === m.author && !!prev.m.own === !!m.own && d.getTime() - prev.d.getTime() < 5 * 60000;
    rows.push(h(ChatMessage, {
      key: m.id, author: m.author, own: m.own, time: m.time, status: m.status, attachments: m.attachments, grouped: grouped, locale: locale
    }, m.text));
    prev = { m: m, d: d };
  });

  return h('div', { className: cx('gds-chat', p.className) },
    h('div', {
      ref: box, role: 'log', 'aria-live': 'off', 'aria-label': p.label || t('extras.chat.messages', 'Messages'), tabIndex: 0, className: 'gds-chat-list gds-scroll',
      style: p.height ? { height: p.height } : undefined,
      onScroll: function (e: UIEvent<HTMLDivElement>) { const el = e.currentTarget; near.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48; }
    }, rows),
    h('div', { className: 'gds-sr', 'aria-live': 'polite', role: 'status' }, said));
}

export { ChatThread };
