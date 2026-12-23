import { Button, Command } from '@thoth-dev/grid-ds'
import { getGroupEntries, GROUPS } from './catalog'
import type { SidebarSection } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

const IS_MAC = /mac|iphone|ipad/i.test(navigator.platform)

/** One list: each group is an item that shows or hides its components. */
export function getSections(
  current: string,
  openGroups: ReadonlySet<string>,
  onToggle: (group: string) => void
): SidebarSection[] {
  const items = GROUPS.flatMap((group) => {
    const isOpen = openGroups.has(group)
    const entries = getGroupEntries(group)
    const head = {
      badge: entries.length,
      icon: isOpen ? 'caret' : 'right',
      label: (
        <strong>
          {group}
        </strong>
      ),
      onClick: () => onToggle(group)
    }
    const children = entries.map((entry) => ({
      active: entry.name === current,
      badge: entry.react === 'missing' ? 'GPUI' : undefined,
      href: '#' + entry.name,
      label: (
        <span className={'nav-child'}>
          {entry.name}
        </span>
      )
    }))

    return isOpen ? [head, ...children] : [head]
  })

  return [{ items }]
}

export function Search(): ReactElement {
  const groups = GROUPS.map((group) => ({
    items: getGroupEntries(group).map((entry) => ({
      keywords: group,
      label: entry.name,
      onSelect: () => {
        location.hash = entry.name
      }
    })),
    label: group
  }))

  return (
    <Command
      groups={groups}
      hotkey={'k'}
      label={'Components'}
      placeholder={'Search components'}
    >
      <Command.Trigger>
        <Button
          block
          className={'search'}
          icon={'search'}
        >
          <span>
            {'Search components'}
          </span>
          <kbd className={'gds-kbd'}>
            {IS_MAC ? '⌘K' : 'Ctrl K'}
          </kbd>
        </Button>
      </Command.Trigger>
    </Command>
  )
}
