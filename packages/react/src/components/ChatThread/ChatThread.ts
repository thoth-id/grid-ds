import { addDays, sameDay } from '../../../../core/src/dates'
import { cx } from '../../../../core/src/utils'
import { ChatMessage } from '../ChatMessage/ChatMessage'
import type { ChatMessageData } from '../ChatMessage/ChatMessage'
import type { RowId } from '../Table/Table'
import { useIsoLayoutEffect } from '../../shared/hooks'
import { useLocale, useT } from '../../shared/i18n'
import { React, h, useEffect, useRef, useState } from '../../shared/react'
import type { ReactElement, ReactNode, UIEvent } from 'react'

export interface ChatThreadItem {
  author?: string
  id: RowId
  own?: boolean
  time: string | number | Date
}

export interface ChatThreadContext {
  grouped: boolean
  index: number
  locale?: string
  newDay: boolean
}

export interface ChatThreadProps<M extends ChatThreadItem = ChatMessageData> {
  /** Text read to screen readers when a message from someone else arrives. Return null to stay silent. */
  announce?(message: M): string | null
  className?: string
  height?: number | string
  label?: string
  locale?: string
  messages: M[]
  /** Renders each message yourself. Required when messages are not `ChatMessageData`. */
  renderMessage?(message: M, context: ChatThreadContext): ReactNode
}

type ChatThreadMessage = ChatThreadItem & Partial<ChatMessageData>

interface ChatThreadPrevious {
  date: Date
  message: ChatThreadMessage
}

const CHAT_THREAD_GROUP_MS = 5 * 60000

const CHAT_THREAD_NEAR_PX = 48

function isChatThreadGrouped(
  previous: ChatThreadPrevious | null,
  message: ChatThreadMessage,
  date: Date,
  isNewDay: boolean
): boolean {
  if (!previous || isNewDay) {
    return false
  }

  const isSameAuthor = previous.message.author === message.author
  const isSameOwner = Boolean(previous.message.own) === Boolean(message.own)
  const isClose = date.getTime() - previous.date.getTime() < CHAT_THREAD_GROUP_MS

  return isSameAuthor && isSameOwner && isClose
}

function ChatThread(props: ChatThreadProps<ChatMessageData>): ReactElement
function ChatThread<M extends ChatThreadItem>(
  props: ChatThreadProps<M> & {
    renderMessage: (message: M, context: ChatThreadContext) => ReactNode
  }
): ReactElement
function ChatThread(props: ChatThreadProps<ChatThreadMessage>): ReactElement {
  const {
    announce,
    className,
    height,
    label,
    locale: localeProp,
    messages: messagesProp,
    renderMessage
  } = props
  const messages = messagesProp || []
  const t = useT()
  const locale = useLocale(localeProp)
  const [said, setSaid] = useState('')
  const boxRef = useRef<HTMLDivElement>(null)
  const seenRef = useRef<RowId | null>(null)
  const nearRef = useRef(true)
  const last: ChatThreadMessage | undefined = messages[messages.length - 1]
  const lastId = last?.id

  useIsoLayoutEffect(() => {
    const element = boxRef.current
    const shouldScroll = nearRef.current || Boolean(last?.own)

    if (element && shouldScroll) {
      element.scrollTop = element.scrollHeight
    }
  }, [messages.length])

  useEffect(() => {
    const isNotFirst = seenRef.current !== null
    const hasChanged = lastId !== seenRef.current

    const shouldAnnounce = isNotFirst && hasChanged && last && !last.own

    if (shouldAnnounce) {
      const spoken = getAnnouncement(last)
      const hasSpoken = spoken !== null && spoken !== undefined

      if (hasSpoken) {
        setSaid(spoken)
      }
    }

    seenRef.current = lastId ?? ''
  }, [lastId])

  function getAnnouncement(message: ChatThreadMessage): string | null {
    if (announce) {
      return announce(message)
    }

    const hasNoText = message.text === undefined || message.text === null

    if (hasNoText) {
      return null
    }

    const intro = t('extras.chat.newMessage', 'New message from {author}')

    return intro.replace('{author}', message.author || '') + ': ' + message.text
  }

  function getDayLabel(date: Date): string {
    const now = new Date()

    if (sameDay(date, now)) {
      return t('extras.chat.today', 'Today')
    }

    if (sameDay(date, addDays(now, -1))) {
      return t('extras.chat.yesterday', 'Yesterday')
    }

    const isSameYear = date.getFullYear() === now.getFullYear()

    return date.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'long',
      year: isSameYear ? undefined : 'numeric'
    })
  }

  function onScroll(event: UIEvent<HTMLDivElement>): void {
    const element = event.currentTarget
    const distance = element.scrollHeight - element.scrollTop - element.clientHeight

    nearRef.current = distance < CHAT_THREAD_NEAR_PX
  }

  const rows: ReactElement[] = []
  let previous: ChatThreadPrevious | null = null

  for (let index = 0; index < messages.length; index++) {
    const message = messages[index]
    const date = new Date(message.time)
    const isNewDay = !previous || !sameDay(previous.date, date)
    const isGrouped = isChatThreadGrouped(previous, message, date, isNewDay)

    if (isNewDay) {
      const separator = h('div', {
        key: 'day' + message.id,
        className: 'gds-chat-day',
        role: 'separator'
      },
        h('span', null, getDayLabel(date))
      )

      rows.push(separator)
    }

    if (renderMessage) {
      const context: ChatThreadContext = {
        grouped: isGrouped,
        index,
        locale,
        newDay: isNewDay
      }

      const content = renderMessage(message, context)
      const row = h(React.Fragment, { key: message.id }, content)

      rows.push(row)
    } else {
      const row = h(ChatMessage, {
        key: message.id,
        attachments: message.attachments,
        author: message.author,
        grouped: isGrouped,
        locale,
        own: message.own,
        status: message.status,
        time: message.time
      },
        message.text
      )

      rows.push(row)
    }

    previous = {
      date,
      message
    }
  }

  return h('div', { className: cx('gds-chat', className) },
    h('div', {
      ref: boxRef,
      'aria-label': label || t('extras.chat.messages', 'Messages'),
      'aria-live': 'off',
      className: 'gds-chat-list gds-scroll',
      role: 'log',
      style: height ? { height } : undefined,
      tabIndex: 0,
      onScroll
    },
      rows
    ),
    h('div', {
      'aria-live': 'polite',
      className: 'gds-sr',
      role: 'status'
    },
      said
    )
  )
}

export { ChatThread }
