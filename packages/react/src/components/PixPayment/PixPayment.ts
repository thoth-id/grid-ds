import { copyText } from '../../../../web/src/clipboard'
import { PIX_BRL, pixClock, pixPayload, pixRound, pixTime } from '../../../../web/src/pix'
import { cx } from '../../../../web/src/utils'
import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'
import { InputTextArea } from '../InputTextArea/InputTextArea'
import { QrCode } from '../QrCode/QrCode'
import { Spinner } from '../Spinner/Spinner'
import { useFitHeight } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { React, h, useEffect, useRef, useState } from '../../shared/react'
import type { FocusEvent as ReactFocusEvent, ReactElement } from 'react'

export type PixPaymentStatus =
  | 'expired'
  | 'paid'
  | 'waiting'

export type PixPaymentTime = Date | number | string

export interface PixPaymentProps {
  amount?: number | string
  city?: string
  className?: string
  description?: string
  /** Date, timestamp in ms or ISO string. Shows a countdown and expires the code at zero. */
  expiresAt?: PixPaymentTime
  name?: string
  /** Fixes the clock for the countdown (no timer runs). Useful for tests and still previews. */
  now?: PixPaymentTime
  /** A ready "copia e cola" string. When omitted, it is built from the fields below. */
  payload?: string
  pixKey?: string
  /** QR size in px. Defaults to 192. */
  size?: number
  /** Controlled status. Without it the code is waiting until the countdown ends. */
  status?: PixPaymentStatus
  txid?: string
  onCopy?: (payload: string) => void
  /** Called once when the countdown reaches zero. */
  onExpire?: () => void
  /** Called by the "Generate new code" button of the expired state. */
  onRegenerate?: () => void
}

interface PixBuiltCode {
  code: string
  error?: undefined
}

interface PixBuiltError {
  code?: undefined
  error: string
}

type PixBuilt = PixBuiltCode | PixBuiltError

function getPixStatus(
  status: PixPaymentStatus | undefined,
  left: number | null
): PixPaymentStatus {
  if (status === 'paid') {
    return 'paid'
  }

  if (status === 'expired' || left === 0) {
    return 'expired'
  }

  return 'waiting'
}

// It mounts with the waiting state, when its height has to be measured.
function PixCode(props: { code: string }): ReactElement {
  const {
    code
  } = props
  const t = useT()
  const ref = useRef<HTMLTextAreaElement>(null)

  useFitHeight(ref, code)

  function onFocus(event: ReactFocusEvent<HTMLTextAreaElement>): void {
    event.target.select()
  }

  return h(InputTextArea, {
    ref,
    className: 'gds-pix-code',
    label: t('pix.code.label', 'Pix copy and paste code'),
    locked: true,
    value: code,
    onFocus
  })
}

function PixPayment(props: PixPaymentProps): ReactElement {
  const {
    amount,
    city,
    className,
    description,
    expiresAt,
    name,
    now: nowProp,
    payload,
    pixKey,
    size: sizeProp,
    status: statusProp,
    txid,
    onCopy,
    onExpire,
    onRegenerate
  } = props
  const t = useT()
  const [tickNow, setTickNow] = useState(Date.now)
  const [isCopied, setCopied] = useState(false)
  const firedRef = useRef<number | null>(null)
  const timerRef = useRef(0)
  const built = React.useMemo((): PixBuilt => {
    if (payload) {
      return { code: payload }
    }

    try {
      return {
        code: pixPayload({
          amount,
          city: city ?? '',
          description,
          key: pixKey ?? '',
          name: name ?? '',
          txid
        })
      }
    } catch (error) {
      if (error instanceof Error) {
        return { error: error.message }
      }

      return { error: String(error) }
    }
  }, [payload, pixKey, name, city, amount, txid, description])
  const expiry = pixTime(expiresAt)
  const fixedNow = pixTime(nowProp)
  const now = fixedNow ?? tickNow
  const left = expiry === null
    ? null
    : Math.max(0, Math.ceil((expiry - now) / 1000))
  const status = getPixStatus(statusProp, left)
  const isFixedClock = fixedNow !== null
  const hasExpiry = expiry !== null
  const isWaiting = status === 'waiting'
  const isLive = !isFixedClock && hasExpiry && isWaiting
  const isTimedOut = left === 0 && statusProp !== 'paid'

  useEffect(() => {
    if (!isLive) {
      return
    }

    setTickNow(Date.now())

    const id = setInterval(() => {
      setTickNow(Date.now())
    }, 1000)

    return () => {
      clearInterval(id)
    }
  }, [isLive, expiry])

  useEffect(() => {
    if (!isTimedOut) {
      firedRef.current = null

      return
    }

    if (firedRef.current === expiry) {
      return
    }

    firedRef.current = expiry
    onExpire?.()
  }, [isTimedOut, expiry])

  useEffect(() => () => {
    clearTimeout(timerRef.current)
  }, [])

  function onCopyClick(): void {
    const code = built.code

    if (code === undefined) {
      return
    }

    copyText(code).then((wasCopied) => {
      if (!wasCopied) {
        return
      }

      setCopied(true)
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        setCopied(false)
      }, 1500)
      onCopy?.(code)
    })
  }

  const size = sizeProp || 192
  const isAmountSet = amount !== undefined && amount !== null
  const hasAmount = isAmountSet && amount !== ''
  const amountText = hasAmount ? PIX_BRL.format(pixRound(amount)) : null
  const copyLabel = isCopied ? t('pix.copied', 'Copied') : t('pix.copy', 'Copy')

  function renderState(
    stateClass: string,
    icon: 'check_circle' | 'warning'
  ): ReactElement {
    return h('div', {
      className: `gds-pix-state ${stateClass}`,
      style: {
        height: size,
        width: size
      }
    },
      h(Icon, {
        name: icon,
        size: 48
      })
    )
  }

  function renderMedia(): ReactElement | null {
    if (built.error) {
      return null
    }

    if (status === 'paid') {
      return renderState('is-paid', 'check_circle')
    }

    if (status === 'expired') {
      return renderState('is-expired', 'warning')
    }

    return h(QrCode, {
      label: t('pix.qr.label', 'QR code'),
      size,
      value: built.code ?? ''
    })
  }

  const media = renderMedia()
  const isReady = !built.error
  const regenerate = h(Button, {
    size: 'sm',
    onClick: onRegenerate
  },
    t('pix.regenerate', 'Generate new code')
  )

  return h('div', { className: cx('gds-pix', className) },
    h('div', {
      'aria-label': t('pix.title', 'Pay with Pix'),
      className: `gds-pix-box is-${status}`,
      role: 'group'
    },
      media && h('div', { className: 'gds-pix-media' },
        media
      ),
      h('div', { className: 'gds-pix-main' },
        built.error && h(Alert, { tone: 'danger' },
          h(Alert.Title, null, t('pix.error', 'Could not build the Pix code')),
          h(Alert.Content, null, built.error)
        ),
        isReady && h('div', { className: 'gds-pix-head' },
          amountText && h('div', { className: 'gds-pix-amountbox' },
            h('span', { className: 'gds-pix-label' },
              t('pix.amount', 'Amount to pay')
            ),
            h('span', { className: 'gds-pix-amount' },
              amountText
            )
          ),
          isWaiting && left !== null && h('div', { className: 'gds-pix-countdown' },
            h('span', { className: 'gds-pix-label' },
              t('pix.expiresIn', 'Expires in')
            ),
            h('span', {
              className: 'gds-pix-time',
              role: 'timer'
            },
              pixClock(left)
            )
          )
        ),
        isReady && isWaiting && h('div', {
          className: 'gds-pix-status',
          role: 'status'
        },
          h(Spinner, {
            label: '',
            size: 'sm'
          }),
          t('pix.waiting', 'Waiting for payment')
        ),
        isReady && status === 'paid' && h(Alert, { tone: 'success' },
          h(Alert.Title, null, t('pix.paid', 'Payment received')),
          h(Alert.Content, null, t('pix.paidHint', 'Your Pix payment was confirmed.'))
        ),
        isReady && status === 'expired' && h(Alert, { tone: 'warning' },
          h(Alert.Title, null, t('pix.expired', 'This code expired')),
          h(Alert.Content, null, t('pix.expiredHint', 'Generate a new code to pay with Pix.')),
          h(Alert.Actions, null, regenerate)
        ),
        isReady && isWaiting && h('div', { className: 'gds-pix-copy' },
          h(PixCode, { code: built.code ?? '' }),
          h(Button, {
            icon: isCopied ? 'check' : 'content_copy',
            onClick: onCopyClick
          },
            copyLabel
          ),
          h('span', {
            className: 'gds-sr',
            role: 'status'
          },
            isCopied ? copyLabel : ''
          )
        ),
        isReady && isWaiting && h('div', { className: 'gds-pix-steps' },
          h('strong', { className: 'gds-pix-label' },
            t('pix.steps.title', 'How to pay')
          ),
          h('ol', null,
            h('li', null, t('pix.step1', 'Open your bank app and choose Pix.')),
            h('li', null,
              t('pix.step2', 'Scan the QR code, or choose Pix copy and paste and paste the code.')
            ),
            h('li', null, t('pix.step3', 'Check the amount and confirm the payment.'))
          )
        )
      )
    )
  )
}

export { PixPayment }
