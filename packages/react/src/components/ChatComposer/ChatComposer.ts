import { cx } from '../../../../web/src/utils'
import { IconButton } from '../IconButton/IconButton'
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { React, h, useRef } from '../../shared/react'
import type {
  ChangeEvent,
  KeyboardEvent as ReactKeyboardEvent,
  ReactElement,
  ReactNode,
  Ref
} from 'react'

export interface ChatComposerActionContext {
  disabled: boolean
  empty: boolean
  send: () => void
  value: string
}

export interface ChatComposerProps {
  autoFocus?: boolean
  /** `ChatComposer.Leading`, `.Trailing` and `.Action` slots. */
  children?: ReactNode
  className?: string
  defaultValue?: string
  disabled?: boolean
  label?: string
  maxRows?: number
  placeholder?: string
  /** Ref to the textarea, to focus it or read the selection. */
  textareaRef?: Ref<HTMLTextAreaElement>
  value?: string
  onAttach?: () => void
  onSend?: (text: string) => void
  onValueChange?: (value: string) => void
}

export interface ChatComposerSlotProps {
  children?: ReactNode
}

export interface ChatComposerActionProps {
  /** Replaces the send button. A function receives `send`, `value`, `empty` and `disabled`. */
  children?: ReactNode | ((context: ChatComposerActionContext) => ReactNode)
}

export interface ChatComposerComponent {
  (props: ChatComposerProps): ReactElement
  Action: (props: ChatComposerActionProps) => ReactElement
  Leading: (props: ChatComposerSlotProps) => ReactElement
  Trailing: (props: ChatComposerSlotProps) => ReactElement
}

interface ChatComposerSlots {
  action?: ReactElement<ChatComposerActionProps>
  leading?: ReactElement<ChatComposerSlotProps>
  trailing?: ReactElement<ChatComposerSlotProps>
}

function ChatComposerLeading(props: ChatComposerSlotProps): ReactElement {
  const {
    children
  } = props

  return h(React.Fragment, null, children)
}

function ChatComposerTrailing(props: ChatComposerSlotProps): ReactElement {
  const {
    children
  } = props

  return h(React.Fragment, null, children)
}

function ChatComposerAction(props: ChatComposerActionProps): ReactElement {
  const {
    children
  } = props

  return h(React.Fragment, null, typeof children === 'function' ? null : children)
}

function isChatComposerLeading(
  child: ReactNode
): child is ReactElement<ChatComposerSlotProps> {
  return React.isValidElement(child) && child.type === ChatComposerLeading
}

function isChatComposerTrailing(
  child: ReactNode
): child is ReactElement<ChatComposerSlotProps> {
  return React.isValidElement(child) && child.type === ChatComposerTrailing
}

function isChatComposerAction(
  child: ReactNode
): child is ReactElement<ChatComposerActionProps> {
  return React.isValidElement(child) && child.type === ChatComposerAction
}

function getChatComposerSlots(children: ReactNode): ChatComposerSlots {
  const slots: ChatComposerSlots = {}

  for (const child of React.Children.toArray(children)) {
    if (isChatComposerLeading(child)) {
      slots.leading = child
    }

    if (isChatComposerTrailing(child)) {
      slots.trailing = child
    }

    if (isChatComposerAction(child)) {
      slots.action = child
    }
  }

  return slots
}

// As tall as the text, up to `maxRows`. An empty box is one line: its scroll height would count a
// wrapped placeholder.
function fitChatComposerInput(element: HTMLTextAreaElement, maxRows?: number): void {
  element.style.height = 'auto'

  if (!element.value) {
    element.style.overflowY = 'hidden'

    return
  }

  const style = getComputedStyle(element)
  const borders = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
  const paddings = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
  const lineHeight = parseFloat(style.lineHeight) || 20
  const maxHeight = lineHeight * (maxRows || 6) + paddings + borders
  const fullHeight = element.scrollHeight + borders

  element.style.height = Math.min(fullHeight, maxHeight) + 'px'
  element.style.overflowY = fullHeight > maxHeight ? 'auto' : 'hidden'
}

function ChatComposer(props: ChatComposerProps): ReactElement {
  const {
    autoFocus,
    children,
    className,
    defaultValue: defaultValueProp,
    disabled,
    label,
    maxRows,
    placeholder,
    textareaRef,
    value: valueProp,
    onAttach,
    onSend,
    onValueChange
  } = props
  const defaultValue = defaultValueProp || ''
  const t = useT()
  const [value, setValue] = useControlled(valueProp, defaultValue)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const slots = getChatComposerSlots(children)
  const isEmpty = !value.trim()
  const isDisabled = Boolean(disabled)
  const isBlocked = isDisabled || isEmpty || !onSend

  useIsoLayoutEffect(() => {
    const element = inputRef.current

    if (!element) {
      return
    }

    let width = element.offsetWidth
    let frame = 0

    fitChatComposerInput(element, maxRows)

    if (typeof ResizeObserver === 'undefined') {
      return
    }

    // The text wraps again when the width changes, such as when the shell switches to phone mode.
    // Only the width counts: the height set here would otherwise call back without end.
    const observer = new ResizeObserver(() => {
      if (element.offsetWidth === width) {
        return
      }

      width = element.offsetWidth
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => fitChatComposerInput(element, maxRows))
    })

    observer.observe(element)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [value, maxRows])

  function setRefs(element: HTMLTextAreaElement | null): void {
    inputRef.current = element

    if (typeof textareaRef === 'function') {
      textareaRef(element)
    } else if (textareaRef) {
      textareaRef.current = element
    }
  }

  function send(): void {
    const text = value.trim()

    if (isBlocked || !onSend) {
      return
    }

    onSend(text)
    setValue('')
  }

  function onTextChange(event: ChangeEvent<HTMLTextAreaElement>): void {
    setValue(event.target.value)
    onValueChange?.(event.target.value)
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>): void {
    const isSendKey = event.key === 'Enter' && !event.shiftKey

    if (isSendKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      send()
    }
  }

  function renderAction(): ReactNode {
    if (!slots.action) {
      return h(IconButton, {
        'aria-label': t('extras.chat.send', 'Send'),
        disabled: isBlocked,
        icon: 'send',
        variant: 'primary',
        onClick: send
      })
    }

    const custom = slots.action.props.children

    if (typeof custom === 'function') {
      return custom({
        send,
        value,
        empty: isEmpty,
        disabled: isDisabled
      })
    }

    return custom
  }

  return h('div', { className: cx('gds-chat-composer', className) },
    onAttach && h(IconButton, {
      'aria-label': t('extras.chat.attach', 'Attach file'),
      disabled,
      icon: 'attach_file',
      onClick: onAttach
    }),
    slots.leading && h('div', { className: 'gds-chat-slot' }, slots.leading.props.children),
    h('textarea', {
      ref: setRefs,
      'aria-label': label || t('extras.chat.message', 'Message'),
      autoFocus,
      className: 'gds-input gds-textarea gds-chat-input',
      disabled,
      placeholder: placeholder || t('extras.chat.placeholder', 'Write a message'),
      rows: 1,
      value,
      onChange: onTextChange,
      onKeyDown
    }),
    slots.trailing && h('div', { className: 'gds-chat-slot' }, slots.trailing.props.children),
    renderAction()
  )
}

const ChatComposerExport: ChatComposerComponent = Object.assign(ChatComposer, {
  Action: ChatComposerAction,
  Leading: ChatComposerLeading,
  Trailing: ChatComposerTrailing
})

export { ChatComposerExport as ChatComposer }
