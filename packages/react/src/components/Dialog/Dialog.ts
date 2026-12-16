import { overlayChain, overlayInert, overlayTrap } from '../../../../core/src/focus'
import { cx } from '../../../../core/src/utils'
import { useOpen, useOpenHandle } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { React, h, useEffect, useId, useRef } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type {
  ForwardedRef,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode
} from 'react'

export type DialogSide =
  | 'bottom'
  | 'left'
  | 'right'

export interface DialogProps {
  alert?: boolean
  children?: ReactNode
  defaultOpen?: boolean
  description?: ReactNode
  footer?: ReactNode | ((close: () => void) => ReactNode)
  /** Controlled state. The dialog asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  title: ReactNode
  trigger?: ReactElement
  width?: number | string
  onClose?: () => void
  onOpen?: () => void
}

export interface DialogSideProps extends DialogProps {
  side?: DialogSide
}

interface DialogTriggerProps {
  'aria-haspopup'?: 'dialog'
  onClick?: (event: ReactMouseEvent) => void
}

const DIALOG_AUTOFOCUS = [
  '[data-autofocus]',
  'input:not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '.gds-dialog-foot button'
].join(', ')

function renderDialogTrigger(
  trigger: ReactElement<DialogTriggerProps> | undefined,
  onOpen: () => void
): ReactElement | undefined {
  if (!trigger) {
    return undefined
  }

  const onClick = overlayChain(trigger, onOpen)

  return React.cloneElement(trigger, {
    'aria-haspopup': 'dialog',
    onClick
  })
}

function renderDialogFooter(
  footer: DialogProps['footer'],
  onClose: () => void
): ReactElement | null {
  if (!footer) {
    return null
  }

  const content = typeof footer === 'function' ? footer(onClose) : footer

  return h('footer', { className: 'gds-dialog-foot' }, content)
}

function DialogField(props: DialogSideProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    alert: isAlert,
    children,
    defaultOpen,
    description,
    footer,
    open,
    side,
    title,
    trigger,
    width,
    onClose: onCloseProp,
    onOpen: onOpenProp
  } = props
  const t = useT()
  const autoId = useId()
  const [isOpen, setOpen] = useOpen({
    defaultOpen,
    open,
    onClose: onCloseProp,
    onOpen: onOpenProp
  })
  const panelRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLElement | SVGElement | null>(null)

  useOpenHandle(ref, setOpen)

  useEffect(() => {
    const panel = panelRef.current

    if (!isOpen || !panel) {
      return
    }

    const active = document.activeElement
    const isHtml = active instanceof HTMLElement
    const isSvg = active instanceof SVGElement

    backRef.current = isHtml || isSvg ? active : null

    const focusable = panel.querySelector<HTMLElement>(DIALOG_AUTOFOCUS)
    const release = overlayInert(panel.parentNode)
    const target = focusable || panel

    target.focus({ preventScroll: true })

    return () => {
      release()
      backRef.current?.focus()
    }
  }, [isOpen])

  function onClose(): void {
    setOpen(false)
  }

  function onOpen(): void {
    setOpen(true)
  }

  function onKey(event: ReactKeyboardEvent<HTMLDivElement>): void {
    const panel = panelRef.current
    const isTab = event.key === 'Tab'

    if (event.key === 'Escape') {
      event.stopPropagation()
      setOpen(false)

      return
    }

    if (!isTab || !panel) {
      return
    }

    overlayTrap(event, panel)
  }

  function onBackdropDown(event: ReactPointerEvent<HTMLDivElement>): void {
    const isBackdrop = event.target === event.currentTarget

    if (isBackdrop && !isAlert) {
      onClose()
    }
  }

  const triggerElement = trigger as ReactElement<DialogTriggerProps> | undefined

  return h(React.Fragment, null,
    renderDialogTrigger(triggerElement, onOpen),
    isOpen && h('div', {
      className: cx('gds-overlay', side && 'gds-overlay--' + side),
      onPointerDown: onBackdropDown
    },
      h('div', {
        ref: panelRef,
        'aria-describedby': description ? autoId + 'd' : undefined,
        'aria-labelledby': autoId + 't',
        'aria-modal': true,
        className: cx('gds-dialog', side && 'gds-sheet gds-sheet--' + side),
        role: isAlert ? 'alertdialog' : 'dialog',
        style: width ? { width } : undefined,
        tabIndex: -1,
        onKeyDown: onKey
      },
        h('header', { className: 'gds-dialog-head' },
          h('h2', {
            className: 'gds-dialog-title',
            id: autoId + 't'
          },
            title
          ),
          !isAlert && h('button', {
            'aria-label': t('dialog.close'),
            className: 'gds-btn gds-btn--ghost gds-btn--icon gds-dialog-x',
            type: 'button',
            onClick: onClose
          },
            h(Icon, { name: 'close' })
          )
        ),
        (description || children) && h('div', { className: 'gds-dialog-body' },
          description && h('p', {
            className: 'gds-dialog-desc',
            id: autoId + 'd'
          },
            description
          ),
          children
        ),
        renderDialogFooter(footer, onClose)
      )
    )
  )
}

const Dialog = React.forwardRef<OpenHandle, DialogSideProps>(DialogField)

export { Dialog }
