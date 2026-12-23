import { norm } from '../../../web/src/utils'
import type { InputListOption } from '../components/InputSelect/InputSelect'
import { renderIcon } from './icon'
import { h } from './react'
import type { HTMLAttributes, ReactElement, ReactNode } from 'react'

export interface InputOptionState {
  query: string
  selected: boolean
}

export interface InputOptionBody {
  /** ARIA attributes for the element with `role="option"` */
  attrs: HTMLAttributes<HTMLElement>
  content: ReactNode
}

/** The options of each section together, sections in the order they first appear. */
function orderInputOptions<T extends InputListOption>(options: T[]): T[] {
  const sections = new Map<string, T[]>()

  for (const option of options) {
    const key = option.group ?? ''
    const section = sections.get(key)

    if (section) {
      section.push(option)
    } else {
      sections.set(key, [option])
    }
  }

  return Array.from(sections.values()).flat()
}

function isInputOptionMatch(option: InputListOption, search: string): boolean {
  const texts = [option.label, option.description ?? '', ...(option.keywords ?? [])]

  return texts.some((text) => norm(text).indexOf(search) >= 0)
}

function renderInputOptionMark(text: string, search: string): ReactNode {
  const index = search ? norm(text).indexOf(search) : -1

  if (index < 0) {
    return text
  }

  const end = index + search.length
  const before = text.slice(0, index)
  const match = text.slice(index, end)
  const after = text.slice(end)

  return [
    before,
    h('mark', {
      key: 'm',
      className: 'gds-match'
    },
      match
    ),
    after
  ]
}

/**
 * Custom content for an option or the chosen value: it is hidden from assistive tech, which gets
 * the plain label instead.
 */
function renderInputOptionMask(content: ReactNode, label: string): ReactElement[] {
  return [
    h('span', {
      key: 'c',
      'aria-hidden': true,
      className: 'gds-option-custom'
    },
      content
    ),
    h('span', {
      key: 'l',
      className: 'gds-sr'
    },
      label
    )
  ]
}

function renderInputOptionBody(
  option: InputListOption,
  id: string,
  custom: ReactNode,
  search = ''
): InputOptionBody {
  const labelId = `${id}-label`
  const descriptionId = option.description ? `${id}-desc` : undefined

  if (custom !== undefined) {
    return {
      attrs: {
        'aria-describedby': descriptionId,
        'aria-label': option.label
      },
      content: [
        h('span', {
          key: 'c',
          'aria-hidden': true,
          className: 'gds-option-custom'
        },
          custom
        ),
        descriptionId && h('span', {
          key: 'd',
          className: 'gds-sr',
          id: descriptionId
        },
          option.description
        )
      ]
    }
  }

  const lead = option.icon && h('span', {
    key: 'i',
    className: 'gds-option-lead'
  },
    renderIcon(option.icon)
  )
  const label = renderInputOptionMark(option.label, search)

  if (!descriptionId) {
    return {
      attrs: {},
      content: [lead, h('span', { key: 't', className: 'gds-option-text' }, label)]
    }
  }

  return {
    attrs: {
      'aria-describedby': descriptionId,
      'aria-labelledby': labelId
    },
    content: [
      lead,
      h('span', { key: 't', className: 'gds-option-text' },
        h('span', { id: labelId }, label),
        h('span', { className: 'gds-option-desc', id: descriptionId }, option.description)
      )
    ]
  }
}

/** The options of a listbox, already ordered, with a labelled group around each section. */
function renderInputOptions<T extends InputListOption>(
  options: T[],
  id: string,
  renderOption: (option: T, index: number) => ReactElement
): ReactNode {
  const items = options.map(renderOption)
  const nodes: ReactNode[] = []
  let start = 0

  while (start < options.length) {
    const group = options[start].group
    let end = start + 1

    while (end < options.length && options[end].group === group) {
      end++
    }

    if (group) {
      const labelId = `${id}-g${start}`

      nodes.push(h('li', { key: 'group:' + group, className: 'gds-option-group', role: 'presentation' },
        h('div', { className: 'gds-menu-label', id: labelId }, group),
        h('ul', { 'aria-labelledby': labelId, role: 'group' }, items.slice(start, end))
      ))
    } else {
      nodes.push(...items.slice(start, end))
    }

    start = end
  }

  return nodes
}

/** Scrolls the list only as far as needed to show the option, with its section name when it is the first. */
function scrollInputOptionActive(list: HTMLUListElement, id: string): void {
  const option = list.querySelector<HTMLElement>(`[id="${id}"]`)

  if (!option) {
    return
  }

  const isFirstInGroup = !option.previousElementSibling
  const group = isFirstInGroup ? option.closest<HTMLElement>('.gds-option-group') : null
  const top = (group ?? option).offsetTop
  const bottom = option.offsetTop + option.offsetHeight

  if (top < list.scrollTop) {
    list.scrollTop = top
  } else if (bottom > list.scrollTop + list.clientHeight) {
    list.scrollTop = bottom - list.clientHeight
  }
}

export {
  isInputOptionMatch,
  orderInputOptions,
  renderInputOptionBody,
  renderInputOptionMask,
  renderInputOptions,
  scrollInputOptionActive
}
