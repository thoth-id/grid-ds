import { ignoresShortcut, keyName, shortcutChords } from '../../../../web/src/keyboard'
import { useOpen, useOpenHandle } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { renderShortcut } from '../../shared/menu'
import { React, h, useEffect, useId } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import { Dialog } from '../Dialog/Dialog'
import type { ForwardedRef, ReactElement } from 'react'

export interface KeyboardShortcutsItem {
  /**
   * The keys, split like a menu `shortcut` (`G D`, `⇧⌘Z`, `Ctrl+K`). An array lists alternatives, shown with "or".
   */
  keys: string | string[]
  label: string
}

export interface KeyboardShortcutsGroup {
  items: KeyboardShortcutsItem[]
  label: string
}

export interface KeyboardShortcutsProps {
  defaultOpen?: boolean
  groups: KeyboardShortcutsGroup[]
  /** The key that opens it from anywhere, `?` by default. `false` or `null` turns it off. */
  hotkey?: string | false | null
  /** Controlled state. The dialog asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  /** The heading and accessible name. Default "Keyboard shortcuts", translated. */
  title?: string
  trigger?: ReactElement
  width?: number | string
  onClose?: () => void
  onOpen?: () => void
}

function KeyboardShortcutsField(props: KeyboardShortcutsProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    defaultOpen,
    groups,
    hotkey: hotkeyProp,
    open,
    title: titleProp,
    trigger,
    width,
    onClose,
    onOpen
  } = props
  const t = useT()
  const baseId = useId()
  const hotkey = hotkeyProp === undefined ? '?' : hotkeyProp
  const title = titleProp || t('shortcuts.title')
  const [isOpen, setOpen] = useOpen({
    defaultOpen,
    open,
    onClose,
    onOpen
  })

  useOpenHandle(ref, setOpen)

  useEffect(() => {
    if (!hotkey) {
      return
    }

    function onKeyDown(event: KeyboardEvent): void {
      if (event.key !== hotkey || ignoresShortcut(event)) {
        return
      }

      event.preventDefault()
      setOpen(true)
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [hotkey])

  function onDialogOpen(): void {
    setOpen(true)
  }

  function onDialogClose(): void {
    setOpen(false)
  }

  function spokenKeys(keys: string): string {
    return shortcutChords(keys)
      .map((chord) => {
        return chord.map((key) => {
          const name = keyName(key)

          return name ? t(`shortcuts.key.${name}`) : key
        }).join(' ')
      })
      .join(` ${t('shortcuts.then')} `)
  }

  function renderKeys(item: KeyboardShortcutsItem): ReactElement {
    const alternatives = Array.isArray(item.keys) ? item.keys : [item.keys]
    const or = t('shortcuts.or')

    return h(React.Fragment, null,
      h('span', {
        'aria-hidden': true,
        className: 'gds-shortcuts-keys'
      },
        alternatives.map((keys, index) => {
          return h(React.Fragment, { key: index },
            index > 0 && h('span', { className: 'gds-shortcuts-or' }, or),
            renderShortcut(keys)
          )
        })
      ),
      h('span', { className: 'gds-sr' },
        ': ' + alternatives.map(spokenKeys).join(` ${or} `)
      )
    )
  }

  function renderGroup(group: KeyboardShortcutsGroup, index: number): ReactElement {
    const headId = `${baseId}g${index}`

    return h('section', {
      key: index,
      'aria-labelledby': headId,
      className: 'gds-shortcuts-group'
    },
      h('h3', {
        className: 'gds-shortcuts-head',
        id: headId
      },
        group.label
      ),
      h('ul', { className: 'gds-shortcuts-list' },
        group.items.map((item, itemIndex) => {
          return h('li', {
            key: itemIndex,
            className: 'gds-shortcuts-row'
          },
            h('span', { className: 'gds-shortcuts-label' }, item.label),
            renderKeys(item)
          )
        })
      )
    )
  }

  return h(Dialog, {
    open: isOpen,
    trigger,
    width: width || 'min(720px, 100%)',
    onClose: onDialogClose,
    onOpen: onDialogOpen
  },
    h(Dialog.Header, null,
      h(Dialog.Title, null, title)
    ),
    h(Dialog.Content, { className: 'gds-shortcuts' },
      groups.map(renderGroup)
    )
  )
}

const KeyboardShortcuts = React.forwardRef<OpenHandle, KeyboardShortcutsProps>(KeyboardShortcutsField)

export { KeyboardShortcuts }
