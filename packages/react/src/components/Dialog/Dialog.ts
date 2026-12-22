import { focusWithRing, overlayInert, overlayTrap } from '../../../../web/src/focus'
import { cx } from '../../../../web/src/utils'
import { useOpen, useOpenHandle } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { warnOnce } from '../../shared/dev'
import { createOverlayTrigger, renderOverlayTrigger } from '../../shared/overlays'
import type { OverlayTriggerProps } from '../../shared/overlays'
import { PartIdsProvider, findPart, splitParts, usePartIds, warnLooseParts } from '../../shared/parts'
import { React, h, useEffect, useId, useRef } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type {
  ForwardRefExoticComponent,
  ForwardedRef,
  KeyboardEvent as ReactKeyboardEvent,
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
  /** `Dialog.Trigger`, then `Dialog.Header`, `.Content` and `.Footer`, rendered in the order written. */
  children?: ReactNode
  defaultOpen?: boolean
  /**
   * Whether Esc, a press outside and the close button close it. Defaults to true. With `false` only the
   * dialog's own buttons (`Dialog.Footer` `close`), the ref and a controlled `open` close it, and
   * `showClose` is ignored.
   */
  dismissible?: boolean
  /** Accessible name when there is no `Dialog.Title`. */
  label?: string
  /** Controlled state. The dialog asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  /** Shows the close button in the corner. Defaults to true, and is never shown when not `dismissible`. */
  showClose?: boolean
  /** Makes it a panel that slides in from an edge instead of a centred dialog. */
  side?: DialogSide
  width?: number | string
  onClose?: () => void
  onOpen?: () => void
}

/**
 * Props of the layer behind `Dialog`. `role` is for presets such as `AlertDialog`, not for apps:
 * an `alertdialog` closes with Esc but not with a press outside, and has no close button.
 */
export interface DialogLayerProps extends DialogProps {
  role?: 'alertdialog' | 'dialog'
}

export type DialogTriggerProps = OverlayTriggerProps

export interface DialogPartProps {
  children?: ReactNode
  className?: string
}

export interface DialogFooterProps {
  /** A function receives `close`. */
  children?: ReactNode | ((close: () => void) => ReactNode)
  className?: string
}

export interface DialogComponent extends ForwardRefExoticComponent<DialogProps & RefAttributes<OpenHandle>> {
  Content: (props: DialogPartProps) => ReactElement
  Description: (props: DialogPartProps) => ReactElement
  Footer: (props: DialogFooterProps) => ReactElement
  Header: (props: DialogPartProps) => ReactElement
  Title: (props: DialogPartProps) => ReactElement
  Trigger: (props: DialogTriggerProps) => ReactElement
}

interface DialogContextValue {
  close: () => void
}

const DIALOG_AUTOFOCUS = [
  '[data-autofocus]',
  'input:not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '.gds-dialog-foot button'
].join(', ')

const DialogTrigger = createOverlayTrigger('DialogTrigger')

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

function DialogLayerField(props: DialogLayerProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    children,
    defaultOpen,
    dismissible,
    label,
    open,
    role,
    showClose: showCloseProp,
    side,
    width,
    onClose: onCloseProp,
    onOpen: onOpenProp
  } = props
  const isDismissible = dismissible !== false
  const isAlert = role === 'alertdialog'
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

      if (isDismissible) {
        setOpen(false)
      }

      return
    }

    if (!isTab || !panel) {
      return
    }

    overlayTrap(event, panel)
  }

  function onBackdropDown(event: ReactPointerEvent<HTMLDivElement>): void {
    const isBackdrop = event.target === event.currentTarget

    if (isBackdrop && isDismissible && !isAlert) {
      onClose()
    }
  }

  const t = useT()
  const shouldShowClose = isDismissible && !isAlert && showCloseProp !== false
  const { rest: body } = splitParts(children, DialogTrigger)
  const through = [DialogHeader, DialogContent]
  const hasTitle = Boolean(findPart(children, DialogTitle, through))
  const hasDescription = Boolean(findPart(children, DialogDescription, through))

  warnLooseParts(
    'Dialog',
    children,
    [DialogTrigger, DialogHeader, DialogTitle, DialogDescription, DialogContent, DialogFooter],
    [DialogTrigger]
  )

  if (!hasTitle && !label) {
    warnOnce('Dialog:name', 'Dialog has no accessible name. Add a Dialog.Title or pass `label`.')
  }
  const ids = {
    descriptionId: autoId + 'd',
    titleId: autoId + 't'
  }

  return h(React.Fragment, null,
    renderOverlayTrigger(children, DialogTrigger, onOpen),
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
        role: role ?? 'dialog',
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
          h(PartIdsProvider, { ids }, body)
        )
      )
    )
  )
}

const DialogLayer = React.forwardRef<OpenHandle, DialogLayerProps>(DialogLayerField)

function DialogField(props: DialogProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  return h(DialogLayer, {
    ...props,
    ref,
    role: 'dialog'
  })
}

const DialogBase = React.forwardRef<OpenHandle, DialogProps>(DialogField)

const Dialog: DialogComponent = Object.assign(DialogBase, {
  Content: DialogContent,
  Description: DialogDescription,
  Footer: DialogFooter,
  Header: DialogHeader,
  Title: DialogTitle,
  Trigger: DialogTrigger
})

export {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogLayer,
  DialogTitle,
  DialogTrigger
}
