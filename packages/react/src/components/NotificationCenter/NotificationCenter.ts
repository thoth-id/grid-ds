import type { IconName } from '../../../../core/src/icons'
import { NOTIFY_KEYS, notifyAgo, notifyDate, notifyGroups } from '../../../../core/src/dates'
import { notifyPlural } from '../../../../core/src/i18n'
import { cx } from '../../../../core/src/utils'
import { Button } from '../Button/Button'
import { EmptyState } from '../EmptyState/EmptyState'
import { NotificationBell } from '../NotificationBell/NotificationBell'
import { SegmentedControl } from '../SegmentedControl/SegmentedControl'
import { Sheet } from '../Sheet/Sheet'
import { Spinner } from '../Spinner/Spinner'
import { useControlled, useDismiss, useFocusWithin, useOpen, useOpenHandle } from '../../shared/hooks'
import { useLocale, useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { React, h, useEffect, useId, useRef, useState } from '../../shared/react'
import type { OpenHandle, Tone } from '../../shared/types'
import type { ForwardedRef, KeyboardEvent as ReactKeyboardEvent, ReactElement, ReactNode } from 'react'
import type { BottomSheet } from '../BottomSheet/BottomSheet'

export type NotificationId = string | number

export type NotificationTime = Date | number | string

export type NotificationFilter = 'all' | 'unread'

export type NotificationTone = Exclude<Tone, 'neutral'>

export interface NotificationItem {
  body?: ReactNode
  icon?: IconName
  id: NotificationId
  read?: boolean
  time?: NotificationTime
  title: ReactNode
  tone?: NotificationTone
}

export interface NotificationCenterProps {
  align?: 'start' | 'end'
  className?: string
  closeOnSelect?: boolean
  defaultFilter?: NotificationFilter
  defaultOpen?: boolean
  filter?: NotificationFilter
  infinite?: boolean
  items: NotificationItem[]
  label?: string
  loading?: boolean
  locale?: string
  now?: Date | number
  /** Controlled state. The center asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  unreadCount?: number
  width?: number | string
  onFilterChange?: (filter: NotificationFilter) => void
  onClose?: () => void
  onLoadMore?: () => void
  onOpen?: () => void
  onRead?: (id: NotificationId) => void
  onReadAll?: () => void
  onSelect?: (item: NotificationItem) => void
  onUnread?: (id: NotificationId) => void
}

type NotificationKind =
  | 'mob'
  | 'pop'
  | 'sheet'

type NotificationSheet = typeof BottomSheet

interface NotificationGrid {
  BottomSheet?: NotificationSheet
}

type NotificationWindow = Window & { Grid?: NotificationGrid }

interface NotificationGroup {
  items: NotificationItem[]
  key: string
  label: string
}

type NotificationTabId = NotificationId | null | undefined

interface NotificationRefocus {
  id: NotificationId | null
  index: number
}

function isNotificationFilter(value: string): value is NotificationFilter {
  const isAll = value === 'all'
  const isUnread = value === 'unread'

  return isAll || isUnread
}

function getNotificationSheet(isNarrow: boolean): NotificationSheet | undefined {
  const hasWindow = typeof window !== 'undefined'

  if (!isNarrow || !hasWindow) {
    return undefined
  }

  const notificationWindow: NotificationWindow = window

  return notificationWindow.Grid?.BottomSheet
}

function getNotificationTabId(
  shown: NotificationItem[],
  activeId: NotificationId | null
): NotificationTabId {
  const hasActive = shown.some((item) => item.id === activeId)

  if (hasActive) {
    return activeId
  }

  return shown[0]?.id
}

function getNotificationNavTarget(
  key: string,
  mains: HTMLElement[],
  index: number,
  item: Element,
  source: HTMLElement
): HTMLElement | null {
  if (key === 'ArrowDown') {
    return mains[Math.min(index + 1, mains.length - 1)]
  }

  if (key === 'ArrowUp') {
    return mains[Math.max(index - 1, 0)]
  }

  if (key === 'Home') {
    return mains[0]
  }

  if (key === 'End') {
    return mains[mains.length - 1]
  }

  const isMain = source.classList.contains('gds-nc-main')
  const isToggle = source.classList.contains('gds-nc-toggle')

  if (key === 'ArrowRight' && isMain) {
    return item.querySelector<HTMLElement>('.gds-nc-toggle')
  }

  if (key === 'ArrowLeft' && isToggle) {
    return item.querySelector<HTMLElement>('.gds-nc-main')
  }

  return null
}

function renderNotificationEmpty(
  isUnreadFilter: boolean,
  t: ReturnType<typeof useT>
): ReactElement {
  const title = isUnreadFilter
    ? t('notify.emptyUnread.title', 'No unread notifications')
    : t('notify.empty.title', 'You are all caught up')
  const description = isUnreadFilter
    ? t('notify.emptyUnread.desc', 'Switch to All to see earlier ones.')
    : t('notify.empty.desc', 'New notifications will show up here.')

  return h(EmptyState, {
    className: 'gds-nc-empty',
    icon: 'notifications'
  },
    h(EmptyState.Title, null, title),
    h(EmptyState.Description, null, description)
  )
}

function useNotificationNarrow(): boolean {
  const queryRef = useRef<MediaQueryList | null>(null)
  const [, rerender] = useState(0)
  const hasWindow = typeof window !== 'undefined'

  if (!queryRef.current && hasWindow && window.matchMedia) {
    queryRef.current = window.matchMedia('(max-width: 639px)')
  }

  useEffect(() => {
    const query = queryRef.current

    if (!query) {
      return
    }

    function onChange(): void {
      rerender((count) => count + 1)
    }

    query.addEventListener('change', onChange)

    return () => query.removeEventListener('change', onChange)
  }, [])

  return queryRef.current?.matches ?? false
}

function NotificationCenterField(props: NotificationCenterProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    align,
    className,
    closeOnSelect,
    defaultFilter: defaultFilterProp,
    defaultOpen,
    filter: filterProp,
    infinite: isInfinite = false,
    items: itemsProp,
    label,
    loading: isLoading = false,
    locale: localeProp,
    now: nowProp,
    open,
    unreadCount,
    width,
    onClose,
    onFilterChange,
    onLoadMore,
    onOpen,
    onRead,
    onReadAll,
    onSelect,
    onUnread
  } = props
  const defaultFilter = defaultFilterProp || 'all'
  const t = useT()
  const locale = useLocale(localeProp)
  const autoId = useId()
  const isNarrow = useNotificationNarrow()
  const [isOpen, setOpen] = useOpen({
    defaultOpen,
    open,
    onClose,
    onOpen
  })
  const [filter, setFilterRaw] = useControlled<NotificationFilter>(filterProp, defaultFilter)
  const [activeId, setActiveId] = useState<NotificationId | null>(null)
  const [live, setLive] = useState('')
  const wrapRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const knownRef = useRef<NotificationId[] | null>(null)
  const refocusRef = useRef<NotificationRefocus | null>(null)
  const keepTimerRef = useRef(0)
  const wasOpenRef = useRef(isOpen)
  const focus = useFocusWithin()
  const items = itemsProp || []
  const now = new Date(nowProp ?? Date.now())
  const unreadItems = items.filter((item) => !item.read)
  const unread = unreadCount ?? unreadItems.length
  const shown = filter === 'unread' ? unreadItems : items
  const tabId = getNotificationTabId(shown, activeId)
  const title = label || t('notify.title', 'Notifications')
  const MobileSheet = getNotificationSheet(isNarrow)

  useOpenHandle(ref, setOpen)

  function onDismiss(): void {
    focus.within.current = false
    setOpen(false)
  }

  function onFilter(value: string): void {
    if (!isNotificationFilter(value)) {
      return
    }

    setFilterRaw(value)
    onFilterChange?.(value)
  }

  function keepFocus(id: NotificationId | null, index: number): void {
    refocusRef.current = {
      id,
      index
    }
    clearTimeout(keepTimerRef.current)
    keepTimerRef.current = setTimeout(() => {
      refocusRef.current = null
    }, 300)
  }

  useEffect(() => () => clearTimeout(keepTimerRef.current), [])

  useDismiss(wrapRef, isOpen && !isNarrow, onDismiss)

  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      setLive('')

      if (focus.within.current) {
        wrapRef.current?.querySelector<HTMLElement>('.gds-nc-bell')?.focus()
      }
    }

    wasOpenRef.current = isOpen
  }, [isOpen])

  useEffect(() => {
    const box = boxRef.current

    if (!isOpen || isNarrow || !box) {
      return
    }

    const main = box.querySelector<HTMLElement>('.gds-nc-main')
    const target = main || box

    target.focus({ preventScroll: true })
  }, [isOpen, isNarrow])

  useEffect(() => {
    const ids = items.map((item) => item.id)
    const previous = knownRef.current

    if (previous && isOpen) {
      const fresh = ids.filter((id) => previous.indexOf(id) < 0).length

      if (fresh) {
        setLive(notifyPlural(t, 'notify.new', fresh, '1 new notification', '{n} new notifications'))
      }
    }

    knownRef.current = ids

    const refocus = refocusRef.current
    const box = boxRef.current

    if (refocus && isOpen && box) {
      refocusRef.current = null

      let target: HTMLElement | null = null

      if (refocus.id !== null) {
        for (const toggle of box.querySelectorAll<HTMLElement>('.gds-nc-toggle')) {
          if (toggle.dataset.id === String(refocus.id)) {
            target = toggle
          }
        }
      }

      if (!target) {
        const mains = box.querySelectorAll<HTMLElement>('.gds-nc-main')
        const index = Math.min(refocus.index, mains.length - 1)

        target = mains[index] || box.querySelector<HTMLElement>('.gds-seg-item[aria-checked=true]')
      }

      target?.focus({ preventScroll: true })
    }
  }, [itemsProp])

  useEffect(() => {
    const more = onLoadMore
    const sentinel = sentinelRef.current
    const isObserverMissing = typeof IntersectionObserver === 'undefined'

    if (!isOpen || !isInfinite || !more || isLoading || !sentinel || isObserverMissing) {
      return
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        more()
      }
    })

    observer.observe(sentinel)

    return () => observer.disconnect()
  }, [isOpen, isInfinite, onLoadMore, isLoading, shown.length])

  function onOpenItem(item: NotificationItem): void {
    const shouldClose = closeOnSelect !== false

    onSelect?.(item)

    if (shouldClose) {
      setOpen(false)
    }
  }

  function onToggle(item: NotificationItem, index: number): void {
    keepFocus(item.id, index)

    if (item.read) {
      onUnread?.(item.id)

      return
    }

    onRead?.(item.id)
  }

  function onMarkAll(): void {
    keepFocus(null, 0)
    onReadAll?.()
  }

  function onKey(event: ReactKeyboardEvent<HTMLDivElement>): void {
    const box = boxRef.current
    const isNavKey = NOTIFY_KEYS.indexOf(event.key) >= 0

    if (!isNavKey || !box) {
      return
    }

    const source = event.target as HTMLElement
    const item = source.closest('.gds-nc-item')

    if (!item) {
      return
    }

    const mains = Array.from(box.querySelectorAll<HTMLElement>('.gds-nc-main'))
    const main = item.querySelector('.gds-nc-main')
    const index = mains.findIndex((entry) => entry === main)
    const target = getNotificationNavTarget(event.key, mains, index, item, source)

    if (!target) {
      return
    }

    event.preventDefault()
    target.focus()
  }

  function renderTime(date: Date | null): ReactElement | null {
    if (!date) {
      return null
    }

    const iso = date.toISOString()
    const full = date.toLocaleString(locale)
    const ago = notifyAgo(date, now, locale)

    return h('time', {
      className: 'gds-nc-time',
      dateTime: iso,
      title: full
    },
      ago
    )
  }

  function renderItem(item: NotificationItem, index: number, isFirst: boolean): ReactElement {
    const date = notifyDate(item.time)
    const tabIndex = item.id === tabId ? 0 : -1
    const toggleLabel = item.read
      ? t('notify.markUnread', 'Mark as unread')
      : t('notify.markRead', 'Mark as read')

    function onOpenItemClick(): void {
      onOpenItem(item)
    }

    function onItemFocus(): void {
      setActiveId(item.id)
    }

    function onToggleClick(): void {
      onToggle(item, index)
    }

    return h('li', {
      key: item.id,
      className: cx('gds-nc-item', !item.read && 'is-unread', item.tone && 'is-' + item.tone)
    },
      h('button', {
        'data-autofocus': isFirst ? true : undefined,
        className: 'gds-nc-main',
        tabIndex,
        type: 'button',
        onClick: onOpenItemClick,
        onFocus: onItemFocus
      },
        h('span', {
          'aria-hidden': true,
          className: 'gds-nc-icon'
        },
          h(Icon, {
            name: item.icon || 'notifications',
            size: 18
          })
        ),
        h('span', { className: 'gds-nc-text' },
          h('span', { className: 'gds-nc-name' },
            !item.read && h('span', { className: 'gds-sr' }, t('notify.unreadItem', 'Unread') + ': '),
            item.title
          ),
          item.body && h('span', { className: 'gds-nc-desc' }, item.body),
          renderTime(date)
        ),
        !item.read && h('span', {
          'aria-hidden': true,
          className: 'gds-nc-dot'
        })
      ),
      h('button', {
        'aria-label': toggleLabel,
        'data-id': item.id,
        className: 'gds-btn gds-btn--ghost gds-btn--sm gds-btn--icon gds-nc-toggle',
        tabIndex,
        title: toggleLabel,
        type: 'button',
        onClick: onToggleClick
      },
        h(Icon, { name: item.read ? 'mail' : 'done' })
      )
    )
  }

  function renderMore(): ReactElement | null {
    if (!onLoadMore || isLoading) {
      return null
    }

    if (isInfinite) {
      return h('div', {
        ref: sentinelRef,
        'aria-hidden': true,
        className: 'gds-nc-sentinel'
      })
    }

    return h('div', { className: 'gds-nc-more' },
      h(Button, {
        size: 'sm',
        variant: 'ghost',
        onClick: onLoadMore
      },
        t('notify.loadMore', 'Load more')
      )
    )
  }

  function renderContent(kind: NotificationKind): ReactElement {
    const groups = notifyGroups(shown, now, locale, t)
    const unreadLabel = notifyPlural(t, 'notify.unread', unread, '1 unread', '{n} unread')
    let itemIndex = 0

    function renderGroupItem(item: NotificationItem): ReactElement {
      const position = itemIndex

      itemIndex += 1

      return renderItem(item, position, position === 0)
    }

    function renderGroup(group: NotificationGroup, groupIndex: number): ReactElement {
      const headingId = autoId + 'g' + groupIndex

      return h('section', {
        key: group.key || 'none',
        'aria-label': group.label ? undefined : title,
        'aria-labelledby': group.label ? headingId : undefined,
        className: 'gds-nc-group'
      },
        group.label && h('h3', {
          className: 'gds-nc-day',
          id: headingId
        },
          group.label
        ),
        h('ul', { className: 'gds-nc-list' },
          group.items.map(renderGroupItem)
        )
      )
    }

    return h('div', {
      ref: boxRef,
      className: cx('gds-nc', 'is-' + kind),
      tabIndex: -1,
      onKeyDown: onKey
    },
      h('div', { className: 'gds-nc-top' },
        h('div', { className: 'gds-nc-head' },
          kind === 'pop' && h('h2', { className: 'gds-nc-h' }, title),
          h('span', { className: 'gds-nc-count' }, unreadLabel),
          h(Button, {
            className: 'gds-nc-all',
            disabled: unread === 0,
            icon: 'done_all',
            size: 'sm',
            variant: 'ghost',
            onClick: onMarkAll
          },
            t('notify.markAll', 'Mark all as read')
          )
        ),
        h('div', { className: 'gds-nc-filter' },
          h(SegmentedControl, {
            items: [
              {
                label: t('notify.filter.all', 'All'),
                value: 'all'
              },
              {
                label: t('notify.filter.unread', 'Unread'),
                value: 'unread'
              }
            ],
            label: t('notify.filter.label', 'Filter notifications'),
            value: filter,
            onValueChange: onFilter
          })
        )
      ),
      h('div', {
        'aria-busy': isLoading || undefined,
        className: 'gds-nc-scroll gds-scroll'
      },
        shown.length === 0 && !isLoading && renderNotificationEmpty(filter === 'unread', t),
        groups.map(renderGroup),
        isLoading && h('div', { className: 'gds-nc-loading' },
          h(Spinner, {
            label: null,
            size: 'sm'
          }),
          h('span', null, t('notify.loading', 'Loading notifications'))
        ),
        renderMore()
      )
    )
  }

  function onBellClick(): void {
    setOpen(!isOpen)
  }

  function onPopKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (event.key === 'Escape') {
      event.stopPropagation()
      setOpen(false)
    }
  }

  function onLayerClose(): void {
    setOpen(false)
  }

  function renderLayer(): ReactElement | null {
    if (!isOpen) {
      return null
    }

    if (!isNarrow) {
      return h('div', {
        'aria-label': title,
        className: cx('gds-pop gds-popover gds-nc-pop', align !== 'start' && 'is-end'),
        id: autoId,
        role: 'dialog',
        style: width ? { width } : undefined,
        onKeyDown: onPopKeyDown
      },
        renderContent('pop')
      )
    }

    if (MobileSheet) {
      return h(MobileSheet, {
        label: title,
        open: true,
        snapPoints: ['85%'],
        onClose: onLayerClose
      },
        h(MobileSheet.Header, null,
          h(MobileSheet.Title, null, title)
        ),
        h(MobileSheet.Content, null, renderContent('mob'))
      )
    }

    return h(Sheet, {
      open: true,
      side: 'right',
      onClose: onLayerClose
    },
      h(Sheet.Header, null,
        h(Sheet.Title, null, title)
      ),
      h(Sheet.Content, null, renderContent('sheet'))
    )
  }

  const isPopover = isOpen && !isNarrow
  const bell = h(NotificationBell, {
    'aria-controls': isPopover ? autoId : undefined,
    'aria-expanded': isOpen,
    'aria-haspopup': 'dialog',
    count: unread,
    onClick: onBellClick
  })

  return h('div', {
    ...focus.props,
    ref: wrapRef,
    className: cx('gds-pop-wrap gds-inline gds-nc-wrap', className)
  },
    bell,
    h('div', {
      'aria-live': 'polite',
      className: 'gds-sr',
      role: 'status'
    },
      live
    ),
    renderLayer()
  )
}

const NotificationCenter = React.forwardRef<OpenHandle, NotificationCenterProps>(NotificationCenterField)

export { NotificationCenter }
