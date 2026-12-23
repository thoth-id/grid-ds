import type { IconName } from '../../../../web/src/icons'
import { overlayInert } from '../../../../web/src/focus'
import { cx, norm } from '../../../../web/src/utils'
import { useOpen, useOpenHandle } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { renderShortcut } from '../../shared/menu'
import { createOverlayTrigger, renderOverlayTrigger } from '../../shared/overlays'
import type { OverlayTriggerProps } from '../../shared/overlays'
import { createPart, findPart } from '../../shared/parts'
import { React, h, useEffect, useId, useRef, useState } from '../../shared/react'
import { useHotkey } from '../../shared/shortcuts'
import type { OpenHandle } from '../../shared/types'
import type {
  ChangeEvent,
  ForwardRefExoticComponent,
  ForwardedRef,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export interface CommandItem {
  disabled?: boolean
  icon?: IconName
  keywords?: string
  label: string
  shortcut?: string
  onSelect?: () => void
}

export interface CommandGroup {
  items: CommandItem[]
  label?: string
}

export interface CommandProps {
  /** Focuses the search box on mount, with `inline`. The modal always focuses it. */
  autoFocus?: boolean
  /** `Command.Trigger` opens it and `Command.Empty` replaces the text shown when nothing matches. */
  children?: ReactNode
  className?: string
  defaultOpen?: boolean
  defaultQuery?: string
  groups: CommandGroup[]
  /** `k` opens it with Cmd or Ctrl and K. A full key string such as `mod+shift+p` also works. */
  hotkey?: string
  /**
   * Shows it in the page instead of in a modal. `defaultOpen`, `hotkey`, `open`, `onOpen`, the ref and
   * `Command.Trigger` do nothing then, and `onClose` runs on Esc.
   */
  inline?: boolean
  label?: string
  /** Controlled state. The modal asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  placeholder?: string
  onClose?: () => void
  onOpen?: () => void
  onSelect?: (item: CommandItem) => void
}

export type CommandTriggerProps = OverlayTriggerProps

export interface CommandEmptyProps {
  children?: ReactNode
}

export interface CommandComponent extends ForwardRefExoticComponent<CommandProps & RefAttributes<OpenHandle>> {
  Empty: (props: CommandEmptyProps) => ReactElement
  Trigger: (props: CommandTriggerProps) => ReactElement
}

const CommandEmpty = createPart('CommandEmpty')
const CommandTrigger = createOverlayTrigger('CommandTrigger')

interface CommandEntry {
  index: number
  item: CommandItem
}

interface CommandSection {
  entries: CommandEntry[]
  label?: string
}

interface CommandMatches {
  flat: CommandItem[]
  sections: CommandSection[]
}

function getCommandMatches(
  groups: CommandGroup[],
  query: string
): CommandMatches {
  const search = norm(query.trim())
  const flat: CommandItem[] = []
  const sections: CommandSection[] = []

  for (const group of groups) {
    const entries: CommandEntry[] = []

    for (const item of group.items) {
      const text = norm(`${item.label} ${item.keywords || ''}`)
      const isMatch = !search || text.includes(search)

      if (isMatch) {
        entries.push({
          index: flat.length,
          item
        })
        flat.push(item)
      }
    }

    if (entries.length) {
      sections.push({
        entries,
        label: group.label
      })
    }
  }

  return {
    flat,
    sections
  }
}

function CommandPanel(props: CommandProps): ReactElement {
  const {
    autoFocus,
    children,
    className,
    defaultQuery: defaultQueryProp,
    groups: groupsProp,
    label,
    placeholder,
    onClose,
    onSelect
  } = props
  const defaultQuery = defaultQueryProp || ''
  const groups = groupsProp || []
  const t = useT()
  const empty = findPart(children, CommandEmpty)
  const baseId = useId()
  const [query, setQuery] = useState(defaultQuery)
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const {
    flat,
    sections
  } = getCommandMatches(groups, query)

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    const list = listRef.current
    const element = list?.querySelector<HTMLElement>(`[data-i="${active}"]`)

    if (!list || !element) {
      return
    }

    const top = element.offsetTop
    const bottom = top + element.offsetHeight

    if (top < list.scrollTop) {
      list.scrollTop = top
    } else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight
    }
  }, [active])

  function run(item: CommandItem | undefined): void {
    if (!item || item.disabled) {
      return
    }

    item.onSelect?.()
    onSelect?.(item)
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLInputElement>): void {
    const nextActive = flat.length ? (active + 1) % flat.length : 0
    const previousActive = flat.length ? (active - 1 + flat.length) % flat.length : 0

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActive(nextActive)
        break

      case 'ArrowUp':
        event.preventDefault()
        setActive(previousActive)
        break

      case 'Tab':
        event.preventDefault()
        setActive(event.shiftKey ? previousActive : nextActive)
        break

      case 'Enter':
        event.preventDefault()
        run(flat[active])
        break

      case 'Escape':
        if (onClose) {
          event.preventDefault()
          onClose()
        }

        break
    }
  }

  function onChange(event: ChangeEvent<HTMLInputElement>): void {
    setQuery(event.target.value)
    setActive(0)
  }

  function renderEntry(entry: CommandEntry): ReactElement {
    const isActive = entry.index === active

    function onClick(): void {
      run(entry.item)
    }

    function onPointerMove(): void {
      setActive(entry.index)
    }

    return h('div', {
      key: entry.index,
      'aria-disabled': entry.item.disabled || undefined,
      'aria-selected': isActive,
      className: cx('gds-menu-item', isActive && 'is-active'),
      'data-i': entry.index,
      id: `${baseId}o${entry.index}`,
      role: 'option',
      onClick,
      onPointerMove
    },
      entry.item.icon && h(Icon, { name: entry.item.icon }),
      h('span', { className: 'gds-menu-text' },
        entry.item.label
      ),
      entry.item.shortcut && renderShortcut(entry.item.shortcut)
    )
  }

  function renderOptions(): ReactNode {
    if (!sections.length) {
      return h('div', { className: 'gds-command-empty' },
        empty ? empty.props.children : t('command.empty')
      )
    }

    return sections.map((section, index) => {
      return h('div', {
        key: index,
        'aria-label': section.label,
        className: 'gds-command-group',
        role: 'group'
      },
        section.label && h('div', {
          'aria-hidden': true,
          className: 'gds-menu-label'
        },
          section.label
        ),
        section.entries.map(renderEntry)
      )
    })
  }

  return h('div', { className: cx('gds-command', className) },
    h('div', { className: 'gds-command-search' },
      h(Icon, { name: 'search' }),
      h('input', {
        ref: inputRef,
        'aria-activedescendant': flat[active] ? `${baseId}o${active}` : undefined,
        'aria-controls': `${baseId}l`,
        'aria-expanded': true,
        'aria-label': label || t('command.search'),
        className: 'gds-command-input',
        placeholder: placeholder || t('command.placeholder'),
        role: 'combobox',
        value: query,
        onChange,
        onKeyDown
      })
    ),
    h('div', {
      ref: listRef,
      'aria-label': label || t('command.list'),
      className: 'gds-command-list',
      id: `${baseId}l`,
      role: 'listbox'
    },
      renderOptions()
    )
  )
}

function commandHotkey(hotkey: string | undefined): string {
  if (!hotkey) {
    return ''
  }

  return hotkey.includes('+') ? hotkey : `mod+${hotkey}`
}

interface CommandModalProps extends CommandProps {
  handleRef: ForwardedRef<OpenHandle>
}

function CommandModal(props: CommandModalProps): ReactElement {
  const {
    handleRef,
    ...commandProps
  } = props
  const {
    children,
    defaultOpen,
    hotkey,
    label,
    open,
    onClose: onCloseProp,
    onOpen: onOpenProp,
    onSelect
  } = commandProps
  const t = useT()
  const panelRef = useRef<HTMLDivElement>(null)
  const [isOpen, setOpen] = useOpen({
    defaultOpen,
    open,
    onClose: onCloseProp,
    onOpen: onOpenProp
  })

  useOpenHandle(handleRef, setOpen)

  useHotkey({
    keys: commandHotkey(hotkey),
    label: label || t('command.dialog'),
    within: () => (isOpen ? [panelRef] : undefined),
    run: () => {
      setOpen(!isOpen)
    }
  })

  useEffect(() => {
    const panel = panelRef.current

    if (!isOpen || !panel) {
      return
    }

    const active = document.activeElement
    const canReturn = active instanceof HTMLElement || active instanceof SVGElement
    const release = overlayInert(panel.parentNode)

    panel.querySelector('input')?.focus({ preventScroll: true })

    return () => {
      release()

      if (canReturn) {
        active.focus()
      }
    }
  }, [isOpen])

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    if (event.target === event.currentTarget) {
      setOpen(false)
    }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (event.key === 'Escape') {
      event.stopPropagation()
    }
  }

  function onOpen(): void {
    setOpen(true)
  }

  function onClose(): void {
    setOpen(false)
  }

  function onItemSelect(item: CommandItem): void {
    setOpen(false)
    onSelect?.(item)
  }

  return h(React.Fragment, null,
    renderOverlayTrigger(children, CommandTrigger, onOpen),
    isOpen && h('div', {
      className: 'gds-overlay gds-overlay--top',
      onKeyDown,
      onPointerDown
    },
      h('div', {
        ref: panelRef,
        'aria-label': label || t('command.dialog'),
        'aria-modal': true,
        className: 'gds-dialog gds-command-dialog',
        role: 'dialog'
      },
        h(CommandPanel, {
          ...commandProps,
          autoFocus: false,
          onClose,
          onSelect: onItemSelect
        })
      )
    )
  )
}

function CommandField(props: CommandProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  if (props.inline) {
    return h(CommandPanel, props)
  }

  return h(CommandModal, {
    ...props,
    handleRef: ref
  })
}

const CommandBase = React.forwardRef<OpenHandle, CommandProps>(CommandField)

const Command: CommandComponent = Object.assign(CommandBase, {
  Empty: CommandEmpty,
  Trigger: CommandTrigger
})

export { Command, CommandEmpty, CommandTrigger }
