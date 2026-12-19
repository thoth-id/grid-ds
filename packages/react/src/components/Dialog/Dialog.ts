import { focusWithRing, overlayChain, overlayInert, overlayTrap } from '../../../../web/src/focus'
import { cx } from '../../../../web/src/utils'
import { useOpen, useOpenHandle } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { warnOnce } from '../../shared/dev'
import { PartIdsProvider, findPart, usePartIds, warnLooseParts } from '../../shared/parts'
import { React, h, useEffect, useId, useRef } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type {
  ForwardRefExoticComponent,
  ForwardedRef,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export type DialogSide =
  | 'bottom'
  | 'left'
  | 'right'

export interface DialogProps {
  alert?: boolean
  /** `Dialog.Header`, `.Content` and `.Footer`, rendered in the order written. */
  children?: ReactNode
  defaultOpen?: boolean
  /** Accessible name when there is no `Dialog.Title`. */
  label?: string
  /** Controlled state. The dialog asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  /** Shows the close button in the corner. Defaults to true, and to false for an `alert` dialog. */
  showClose?: boolean
  trigger?: ReactElement
  width?: number | string
  onClose?: () => void
  onOpen?: () => void
}

export interface DialogSideProps extends DialogProps {
  side?: DialogSide
}

export interface DialogPartProps {
  children?: ReactNode
  className?: string
}

export interface DialogFooterProps {
  /** A function receives `close`. */
  children?: ReactNode | ((close: () => void) => ReactNode)
  className?: string
}

export interface DialogComponent extends ForwardRefExoticComponent<DialogSideProps & RefAttributes<OpenHandle>> {
  Content: (props: DialogPartProps) => ReactElement
  Description: (props: DialogPartProps) => ReactElement
  Footer: (props: DialogFooterProps) => ReactElement
  Header: (props: DialogPartProps) => ReactElement
  Title: (props: DialogPartProps) => ReactElement
}

interface DialogContextValue {
  close: () => void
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

const DialogContext = React.createContext<DialogContextValue>({
  close: () => undefined
})

function DialogHeader(props: DialogPartProps): ReactElement {
  const {
    children,
    className
  } = props

  return h('header', { className: cx('gds-dialog-head', className) }, children)
}

function DialogTitle(props: DialogPartProps): ReactElement {
  const {
    children,
    className
  } = props
  const ids = usePartIds()

  return h('h2', {
    className: cx('gds-dialog-title', className),
    id: ids?.titleId
  },
    children
  )
}

function DialogDescription(props: DialogPartProps): ReactElement {
  const {
    children,
    className
  } = props
  const ids = usePartIds()

  return h('p', {
    className: cx('gds-dialog-desc', className),
    id: ids?.descriptionId
  },
    children
  )
}

function DialogContent(props: DialogPartProps): ReactElement {
  const {
    children,
    className
  } = props

  return h('div', { className: cx('gds-dialog-body', className) }, children)
}

function DialogFooter(props: DialogFooterProps): ReactElement {
  const {
    children,
    className
  } = props
  const { close } = React.useContext(DialogContext)

  return h('footer', { className: cx('gds-dialog-foot', className) },
    typeof children === 'function' ? children(close) : children
  )
}

function DialogField(props: DialogSideProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    alert: isAlert,
    children,
    defaultOpen,
    label,
    open,
    showClose: showCloseProp,
    side,
    trigger,
    width,
    onClose: onCloseProp,
    onOpen: onOpenProp
  } = props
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

    if (focusable) {
      focusWithRing(focusable)
    } else {
      panel.focus({ preventScroll: true })
    }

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
  const t = useT()
  const shouldShowClose = showCloseProp ?? !isAlert
  const through = [DialogHeader, DialogContent]
  const hasTitle = Boolean(findPart(children, DialogTitle, through))
  const hasDescription = Boolean(findPart(children, DialogDescription, through))

  warnLooseParts('Dialog', children, [DialogHeader, DialogTitle, DialogDescription, DialogContent, DialogFooter])

  if (!hasTitle && !label) {
    warnOnce('Dialog:name', 'Dialog has no accessible name. Add a Dialog.Title or pass `label`.')
  }
  const ids = {
    descriptionId: autoId + 'd',
    titleId: autoId + 't'
  }

  return h(React.Fragment, null,
    renderDialogTrigger(triggerElement, onOpen),
    isOpen && h('div', {
      className: cx('gds-overlay', side && 'gds-overlay--' + side),
      onPointerDown: onBackdropDown
    },
      h('div', {
        ref: panelRef,
        'aria-describedby': hasDescription ? ids.descriptionId : undefined,
        'aria-label': hasTitle ? undefined : label,
        'aria-labelledby': hasTitle ? ids.titleId : undefined,
        'aria-modal': true,
        className: cx('gds-dialog', side && 'gds-sheet gds-sheet--' + side),
        role: isAlert ? 'alertdialog' : 'dialog',
        style: width ? { width } : undefined,
        tabIndex: -1,
        onKeyDown: onKey
      },
        shouldShowClose && h('button', {
          'aria-label': t('dialog.close'),
          className: 'gds-btn gds-btn--ghost gds-btn--icon gds-dialog-x',
          type: 'button',
          onClick: onClose
        },
          h(Icon, { name: 'close' })
        ),
        h(DialogContext.Provider, { value: { close: onClose } },
          h(PartIdsProvider, { ids }, children)
        )
      )
    )
  )
}

const DialogBase = React.forwardRef<OpenHandle, DialogSideProps>(DialogField)

const Dialog: DialogComponent = Object.assign(DialogBase, {
  Content: DialogContent,
  Description: DialogDescription,
  Footer: DialogFooter,
  Header: DialogHeader,
  Title: DialogTitle
})

export {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
}
