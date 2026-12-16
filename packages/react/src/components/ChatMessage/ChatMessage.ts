import { chatTime } from '../../../../core/src/dates'
import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import type { RowId } from '../Table/Table'
import { useLocale, useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { React, h } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface ChatAttachment {
  href?: string
  name: string
  size?: string
}

export type ChatStatus =
  | 'delivered'
  | 'read'
  | 'sent'

export interface ChatMessageData {
  attachments?: ChatAttachment[]
  author?: string
  id: RowId
  own?: boolean
  status?: ChatStatus
  text: string
  time: string | number | Date
}

export interface ChatMessageProps {
  attachments?: ChatAttachment[]
  author?: string
  /** Message content. `ChatMessage.Actions` renders below the bubble. */
  children?: ReactNode
  className?: string
  grouped?: boolean
  locale?: string
  own?: boolean
  status?: ChatStatus
  time?: string | number | Date
}

export interface ChatMessageActionsProps {
  children?: ReactNode
}

export interface ChatMessageComponent {
  (props: ChatMessageProps): ReactElement
  Actions: (props: ChatMessageActionsProps) => ReactElement
}

const CHAT_MESSAGE_STATE: Record<ChatStatus, IconName> = {
  delivered: 'done_all',
  read: 'done_all',
  sent: 'check'
}

function ChatMessageActions(props: ChatMessageActionsProps): ReactElement {
  const {
    children
  } = props

  return h(React.Fragment, null, children)
}

function isChatMessageActions(
  child: ReactNode
): child is ReactElement<ChatMessageActionsProps> {
  return React.isValidElement(child) && child.type === ChatMessageActions
}

function getChatMessageDate(time: ChatMessageProps['time'] | null): Date | null {
  const value = time ?? null

  if (value === null) {
    return null
  }

  return new Date(value)
}

function renderChatMessageAttachment(
  attachment: ChatAttachment,
  index: number
): ReactElement {
  const {
    href,
    name,
    size
  } = attachment
  const inner = [
    h(Icon, {
      key: 'i',
      name: 'description'
    }),
    h('span', {
      key: 'n',
      className: 'gds-chat-file-name'
    },
      name
    ),
    size && h('span', {
      key: 's',
      className: 'gds-chat-file-size'
    },
      size
    )
  ]

  if (href) {
    return h('li', { key: index },
      h('a', {
        className: 'gds-chat-file',
        download: name,
        href
      },
        inner
      )
    )
  }

  return h('li', { key: index },
    h('span', { className: 'gds-chat-file' }, inner)
  )
}

function ChatMessage(props: ChatMessageProps): ReactElement {
  const {
    attachments,
    author,
    children,
    className,
    grouped: isGrouped,
    locale: localeProp,
    own: isOwn,
    status,
    time
  } = props
  const t = useT()
  const locale = useLocale(localeProp)
  const content: ReactNode[] = []
  let actions: ReactElement<ChatMessageActionsProps> | null = null

  for (const child of React.Children.toArray(children)) {
    if (isChatMessageActions(child)) {
      actions = child
    } else {
      content.push(child)
    }
  }

  const date = getChatMessageDate(time)
  const stateLabel = {
    delivered: t('extras.chat.delivered', 'Delivered'),
    read: t('extras.chat.read', 'Read'),
    sent: t('extras.chat.sent', 'Sent')
  }

  function renderTime(value: Date): ReactElement {
    const text = chatTime(value, locale)
    const dateTime = value.toISOString()

    return h('time', {
      className: 'gds-chat-time',
      dateTime
    },
      text
    )
  }

  function renderState(value: ChatStatus): ReactElement {
    return h('span', {
      'aria-label': stateLabel[value],
      className: cx('gds-chat-state', 'is-' + value),
      role: 'img'
    },
      h(Icon, {
        name: CHAT_MESSAGE_STATE[value],
        size: 14
      })
    )
  }

  return h('div', { className: cx('gds-chat-msg', isOwn && 'is-own', isGrouped && 'is-grouped', className) },
    !isGrouped && h('div', { className: 'gds-chat-meta' },
      !isOwn && author && h('strong', { className: 'gds-chat-author' }, author),
      date && renderTime(date)
    ),
    h('div', { className: 'gds-chat-bubble' },
      content.length > 0 && h('div', { className: 'gds-chat-text' }, content),
      attachments && attachments.length > 0 && h('ul', { className: 'gds-chat-files' },
        attachments.map(renderChatMessageAttachment)
      ),
      isOwn && status && renderState(status)
    ),
    actions && h('div', { className: 'gds-chat-actions' }, actions.props.children)
  )
}

const ChatMessageExport: ChatMessageComponent = Object.assign(ChatMessage, {
  Actions: ChatMessageActions
})

export { ChatMessageExport as ChatMessage }
