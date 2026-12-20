import type { IconName } from '../../../../web/src/icons'
import { cx, norm } from '../../../../web/src/utils'
import { useOpen, useOpenHandle } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { renderShortcut } from '../../shared/menu'
import { createPart, findPart } from '../../shared/parts'
import { React, h, useEffect, useId, useRef, useState } from '../../shared/react'
import { useHotkey } from '../../shared/shortcuts'
import type { OpenHandle } from '../../shared/types'
import type {
  ChangeEvent,
  ForwardedRef,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode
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
  autoFocus?: boolean
  /** `Command.Empty` replaces the text shown when nothing matches. */
  children?: ReactNode
  className?: string
  defaultQuery?: string
  groups: CommandGroup[]
  label?: string
  placeholder?: string
  onSelect?: (item: CommandItem) => void
}

export interface CommandDialogProps extends CommandProps {
  defaultOpen?: boolean
  /** `k` opens it with Cmd or Ctrl and K. A full key string such as `mod+shift+p` also works. */
  hotkey?: string
  /** Controlled state. The dialog asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  onClose?: () => void
  onOpen?: () => void
}

interface CommandContentProps extends CommandProps {
  onClose?: () => void
}

export interface CommandEmptyProps {
  children?: ReactNode
}

export interface CommandComponent {
  (props: CommandContentProps): ReactElement
  Empty: (props: CommandEmptyProps) => ReactElement
}

const CommandEmpty = createPart('CommandEmpty')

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

function Command(props: CommandContentProps): ReactElement {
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

function CommandDialogField(props: CommandDialogProps, ref: ForwardedRef<OpenHandle>): ReactElement | null {
  const {
    defaultOpen,
    hotkey,
    label,
    open,
    onClose: onCloseProp,
    onOpen,
    onSelect
  } = props
  const t = useT()
  const panelRef = useRef<HTMLDivElement>(null)
  const [isOpen, setOpen] = useOpen({
    defaultOpen,
    open,
    onClose: onCloseProp,
    onOpen
  })

  useOpenHandle(ref, setOpen)

  useHotkey({
    keys: commandHotkey(hotkey),
    label: label || t('command.dialog'),
    within: () => (isOpen ? [panelRef] : undefined),
    run: () => {
      setOpen(!isOpen)
    }
  })

  if (!isOpen) {
    return null
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    if (event.target === event.currentTarget) {
      setOpen(false)
    }
  }

  function onClose(): void {
    setOpen(false)
  }

  function onItemSelect(item: CommandItem): void {
    setOpen(false)
    onSelect?.(item)
  }

  return h('div', {
    className: 'gds-overlay gds-overlay--top',
    onPointerDown
  },
    h('div', {
      ref: panelRef,
      'aria-label': label || t('command.dialog'),
      'aria-modal': true,
      className: 'gds-dialog gds-command-dialog',
      role: 'dialog'
    },
      h(Command, {
        ...props,
        autoFocus: true,
        onClose,
        onSelect: onItemSelect
      })
    )
  )
}

const CommandDialog = React.forwardRef<OpenHandle, CommandDialogProps>(CommandDialogField)

const CommandExport: CommandComponent = Object.assign(Command, { Empty: CommandEmpty })

export { CommandExport as Command, CommandDialog, CommandEmpty }
