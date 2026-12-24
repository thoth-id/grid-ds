import { closeToast, holdToasts, subscribeToasts, toast, toasts } from '../../../../web/src/toast'
import type { ToastItem, ToastOptions as CoreToastOptions } from '../../../../web/src/toast'
import { cx } from '../../../../web/src/utils'
import { Button } from '../Button/Button'
import { warnOnce } from '../../shared/dev'
import { ALERT_ICON } from '../../shared/feedback'
import { whenHostMissing } from '../../shared/host'
import { useIsoLayoutEffect } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { React, h } from '../../shared/react'
import type { Tone } from '../../shared/types'
import type {
  FocusEvent as ReactFocusEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode
} from 'react'

const TOAST_PHONE_WIDTH = 800
const TOAST_BAR_GAP = 48
const TOAST_BARS = '.gds-mob-tabbar, .gds-chat-composer'

type ToastNodeOptions = CoreToastOptions<ReactNode>

export interface ToastOptions extends Omit<ToastNodeOptions, 'tone'> {
  tone?: Tone
}

export interface ToastNamespace {
  /** Closes a toast from code. It does nothing when the toast is already closed. */
  close: (id: number) => void
  /** Shows a toast and returns its id. */
  show: (options: string | ToastOptions) => number
}

function showToast(options: string | ToastOptions): number {
  whenHostMissing(() => {
    warnOnce('Toast:host', 'Toast.show needs a mounted GridProvider, which draws the toasts.')
  })

  return toast(options)
}

function getToasts(): ToastItem[] {
  return toasts.items
}

const Toast: ToastNamespace = {
  close: closeToast,
  show: showToast
}

/**
 * How much of the bottom of a phone screen the tab bar and the chat composer take, so toasts do not
 * cover their buttons. 0 on a wider window.
 */
function getToastClearance(doc: Document): number {
  const view = doc.defaultView

  if (!view || (view.innerWidth > TOAST_PHONE_WIDTH && !doc.querySelector('.gds-shell.is-narrow'))) {
    return 0
  }

  const bars = Array.from(doc.querySelectorAll(TOAST_BARS))
    .map((element) => element.getBoundingClientRect())
    .filter((rect) => rect.height > 0)
    .sort((first, second) => second.bottom - first.bottom)
  let clearance = 0

  // From the bottom up: a composer sits on the tab bar, with at most the page padding between them.
  for (const rect of bars) {
    const edge = view.innerHeight - clearance

    if (rect.top < edge && rect.bottom >= edge - TOAST_BAR_GAP) {
      clearance = view.innerHeight - rect.top
    }
  }

  return clearance
}

// Reports the clearance now and whenever a bar mounts, leaves or changes size, until stopped.
function watchToastClearance(view: Window & typeof globalThis, onChange: (clearance: number) => void): () => void {
  const doc = view.document
  const observer = typeof view.ResizeObserver === 'undefined' ? null : new view.ResizeObserver(measure)
  const mutations = new view.MutationObserver(measure)
  // Observing an element again reports it again, so each bar is observed once.
  const observed = new WeakSet<Element>()

  function measure(): void {
    doc.querySelectorAll(TOAST_BARS).forEach((bar) => {
      if (!observed.has(bar)) {
        observed.add(bar)
        observer?.observe(bar)
      }
    })
    onChange(getToastClearance(doc))
  }

  measure()
  mutations.observe(doc.body, { childList: true, subtree: true })
  view.addEventListener('resize', measure, { passive: true })
  view.addEventListener('scroll', measure, { capture: true, passive: true })

  return () => {
    observer?.disconnect()
    mutations.disconnect()
    view.removeEventListener('resize', measure)
    view.removeEventListener('scroll', measure, { capture: true })
  }
}

/** Drawn once by `GridProvider`. */
function Toaster(): ReactElement {
  const t = useT()
  const items = React.useSyncExternalStore(subscribeToasts, getToasts, getToasts)
  const regionRef = React.useRef<HTMLDivElement>(null)
  const [clearance, setClearance] = React.useState(0)
  const hasItems = items.length > 0
  const isHoveredRef = React.useRef(false)

  useIsoLayoutEffect(() => {
    const doc = regionRef.current?.ownerDocument
    const view = doc?.defaultView

    if (!doc || !view || !hasItems) {
      return
    }

    return watchToastClearance(view, setClearance)
  }, [hasItems])

  function updateHold(isFocused: boolean): void {
    holdToasts(isHoveredRef.current || isFocused)
  }

  function isFocusInside(): boolean {
    const region = regionRef.current

    return Boolean(region?.contains(region.ownerDocument.activeElement))
  }

  // A toast that closes under the pointer or with the focus sends no leave or blur event.
  useIsoLayoutEffect(() => {
    isHoveredRef.current = false
    updateHold(isFocusInside())
  }, [items])

  useIsoLayoutEffect(() => () => {
    holdToasts(false)
  }, [])

  // A tap has no end to its hover.
  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
    if (event.pointerType !== 'touch') {
      isHoveredRef.current = true
      updateHold(isFocusInside())
    }
  }

  function onPointerLeave(): void {
    isHoveredRef.current = false
    updateHold(isFocusInside())
  }

  function onFocus(): void {
    updateHold(true)
  }

  function onBlur(event: ReactFocusEvent<HTMLDivElement>): void {
    updateHold(event.currentTarget.contains(event.relatedTarget))
  }

  function renderToast(item: ToastItem): ReactElement {
    const tone = item.tone as Tone
    const description = item.description as ReactNode
    const title = item.title as ReactNode
    const {
      action
    } = item

    function onActionClick(): void {
      action?.onClick()
      closeToast(item.id)
    }

    function onCloseClick(): void {
      closeToast(item.id)
    }

    return h('div', {
      key: item.id,
      className: cx('gds-toast', 'gds-toast--' + tone),
      role: tone === 'danger' ? 'alert' : 'status'
    },
      tone !== 'neutral' && h(Icon, { name: ALERT_ICON[tone] }),
      h('div', { className: 'gds-toast-body' },
        h('strong', { className: 'gds-toast-title' }, title),
        description && h('div', { className: 'gds-toast-desc' }, description)
      ),
      action && h(Button, {
        size: 'sm',
        onClick: onActionClick
      },
        action.label
      ),
      h('button', {
        'aria-label': t('toast.dismiss'),
        className: 'gds-btn gds-btn--ghost gds-btn--sm gds-btn--icon',
        type: 'button',
        onClick: onCloseClick
      },
        h(Icon, { name: 'close' })
      )
    )
  }

  return h('div', {
    'aria-label': t('toast.region'),
    className: cx('gds-toaster', clearance > 0 && 'is-raised'),
    ref: regionRef,
    role: 'region',
    style: clearance > 0 ? { bottom: clearance } : undefined,
    onBlur,
    onFocus,
    onPointerLeave,
    onPointerMove
  },
    items.map(renderToast)
  )
}

export { Toast, Toaster }
