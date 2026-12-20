import { addDays, sameDay } from '../../../../web/src/dates'
import { cx } from '../../../../web/src/utils'
import { ChatMessage } from '../ChatMessage/ChatMessage'
import type { ChatMessageData } from '../ChatMessage/ChatMessage'
import type { RowId } from '../Table/Table'
import { useIsoLayoutEffect } from '../../shared/hooks'
import { useLocale, useT } from '../../shared/i18n'
import { findPart, warnLooseParts } from '../../shared/parts'
import { React, h, useEffect, useRef, useState } from '../../shared/react'
import type { CSSProperties, ReactElement, ReactNode, UIEvent } from 'react'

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

export type ChatThreadAnnounceLevel = 'assertive' | 'polite'

export interface ChatThreadAnnouncement {
  /** `assertive` interrupts the screen reader; `polite` waits for it to finish. */
  level: ChatThreadAnnounceLevel
  text: string
}

export interface ChatThreadProps<M extends ChatThreadItem = ChatMessageData> {
  /**
   * Read to screen readers when a message from someone else arrives. Return a string (polite),
   * `{ text, level }` or null to stay silent.
   */
  announce?(message: M): ChatThreadAnnouncement | string | null
  /** `ChatThread.Footer` after the last message and `ChatThread.Empty` shown when there are no messages. */
  children?: ReactNode
  className?: string
  height?: number | string
  label?: string
  locale?: string
  /**
   * Maximum width of the centered column (messages, day separators, footer, empty).
   * The scroll area stays full width.
   */
  maxWidth?: number | string
  messages: M[]
  /** Renders each message yourself. Required when messages are not `ChatMessageData`. */
  renderMessage?(message: M, context: ChatThreadContext): ReactNode
}

export interface ChatThreadPartProps {
  children?: ReactNode
  className?: string
}

export interface ChatThreadComponent {
  (props: ChatThreadProps<ChatMessageData>): ReactElement
  <M extends ChatThreadItem>(
    props: ChatThreadProps<M> & {
      renderMessage: (message: M, context: ChatThreadContext) => ReactNode
    }
  ): ReactElement
  Empty: (props: ChatThreadPartProps) => ReactElement
  Footer: (props: ChatThreadPartProps) => ReactElement
}

type ChatThreadMessage = ChatThreadItem & Partial<ChatMessageData>

interface ChatThreadPrevious {
  date: Date
  message: ChatThreadMessage
}

const CHAT_THREAD_GROUP_MS = 5 * 60000

const CHAT_THREAD_NEAR_PX = 48

const CHAT_THREAD_REPEAT_MS = 60

function ChatThreadFooter(props: ChatThreadPartProps): ReactElement {
  const {
    children,
    className
  } = props

  return h('div', { className: cx('gds-chat-foot', className) }, children)
}

function ChatThreadEmpty(props: ChatThreadPartProps): ReactElement {
  const {
    children,
    className
  } = props

  return h('div', { className: cx('gds-chat-empty', className) }, children)
}

function toAnnouncement(spoken: ChatThreadAnnouncement | string): ChatThreadAnnouncement {
  if (typeof spoken === 'string') {
    return { level: 'polite', text: spoken }
  }

  return spoken
}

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
    children,
    className,
    height,
    label,
    locale: localeProp,
    maxWidth,
    messages: messagesProp,
    renderMessage
  } = props
  const messages = messagesProp || []
  const t = useT()
  const locale = useLocale(localeProp)
  const [said, setSaid] = useState<ChatThreadAnnouncement | null>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const columnRef = useRef<HTMLDivElement>(null)
  const seenRef = useRef<RowId | null>(null)
  const saidRef = useRef<ChatThreadAnnouncement | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pinnedRef = useRef(true)
  const offsetRef = useRef(0)
  const footer = findPart(children, ChatThreadFooter)
  const empty = findPart(children, ChatThreadEmpty)
  const last: ChatThreadMessage | undefined = messages[messages.length - 1]
  const lastId = last?.id

  warnLooseParts('ChatThread', children, [ChatThreadFooter, ChatThreadEmpty], [ChatThreadFooter, ChatThreadEmpty])

  function pinToBottom(): void {
    const element = boxRef.current

    if (element && element.clientHeight > 0) {
      element.scrollTop = element.scrollHeight
    }
  }

  function say(announcement: ChatThreadAnnouncement): void {
    const previous = saidRef.current
    const isRepeat = previous?.text === announcement.text && previous.level === announcement.level

    clearTimeout(timerRef.current)
    saidRef.current = announcement

    if (!isRepeat) {
      setSaid(announcement)

      return
    }

    setSaid(null)
    timerRef.current = setTimeout(() => setSaid(announcement), CHAT_THREAD_REPEAT_MS)
  }

  useIsoLayoutEffect(() => {
    if (last?.own) {
      pinnedRef.current = true
    }
  }, [messages.length])

  useIsoLayoutEffect(() => {
    if (pinnedRef.current) {
      pinToBottom()
    }
  })

  useIsoLayoutEffect(() => {
    const element = boxRef.current
    const column = columnRef.current

    if (!element || !column || typeof ResizeObserver === 'undefined') {
      return undefined
    }

    let wasHidden = element.clientHeight === 0

    const observer = new ResizeObserver(() => {
      const isHidden = element.clientHeight === 0

      if (isHidden) {
        wasHidden = true

        return
      }

      if (pinnedRef.current) {
        pinToBottom()
      } else if (wasHidden) {
        element.scrollTop = offsetRef.current
      }

      wasHidden = false
    })

    observer.observe(element)
    observer.observe(column)

    return () => observer.disconnect()
  }, [])

  useEffect(() => () => clearTimeout(timerRef.current), [])

  useEffect(() => {
    const isNotFirst = seenRef.current !== null
    const hasChanged = lastId !== seenRef.current

    const shouldAnnounce = isNotFirst && hasChanged && last && !last.own

    if (shouldAnnounce) {
      const spoken = getAnnouncement(last)
      const hasSpoken = spoken !== null && spoken !== undefined

      if (hasSpoken) {
        say(toAnnouncement(spoken))
      }
    }

    seenRef.current = lastId ?? ''
  }, [lastId])

  function getAnnouncement(message: ChatThreadMessage): ChatThreadAnnouncement | string | null {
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

    if (element.clientHeight === 0) {
      return
    }

    const distance = element.scrollHeight - element.scrollTop - element.clientHeight

    pinnedRef.current = distance < CHAT_THREAD_NEAR_PX
    offsetRef.current = element.scrollTop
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

  const columnStyle: CSSProperties | undefined = maxWidth === undefined ? undefined : { maxWidth }
  const isEmpty = messages.length === 0
  const name = label || t('extras.chat.messages', 'Messages')
  const polite = said?.level === 'polite' ? said.text : ''
  const assertive = said?.level === 'assertive' ? said.text : ''

  return h('div', { className: cx('gds-chat', className) },
    h('div', {
      ref: boxRef,
      'aria-label': name,
      className: 'gds-chat-scroll gds-scroll',
      role: 'region',
      style: height ? { height } : undefined,
      tabIndex: 0,
      onScroll
    },
      h('div', {
        ref: columnRef,
        className: 'gds-chat-column',
        style: columnStyle
      },
        h('div', {
          'aria-label': name,
          'aria-live': 'off',
          className: 'gds-chat-list',
          role: 'log'
        },
          rows
        ),
        isEmpty && empty,
        footer
      )
    ),
    h('div', {
      'aria-live': 'polite',
      className: 'gds-sr',
      role: 'status'
    },
      polite
    ),
    h('div', {
      'aria-live': 'assertive',
      className: 'gds-sr',
      role: 'alert'
    },
      assertive
    )
  )
}

const ChatThreadExport: ChatThreadComponent = Object.assign(ChatThread, {
  Empty: ChatThreadEmpty,
  Footer: ChatThreadFooter
})

export { ChatThreadExport as ChatThread, ChatThreadEmpty, ChatThreadFooter }
