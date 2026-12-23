import { PixPayment } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { PixPaymentStatus } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type PixPaymentValues = {
  amount: boolean
  countdown: boolean
  size: '140' | '192'
  status: PixPaymentStatus
}

function getCode(values: PixPaymentValues): string {
  const hasCountdown = values.countdown && values.status === 'waiting'
  const props = [
    values.amount && 'amount={349.9}',
    'city="São Paulo"',
    hasCountdown && 'expiresAt={expiresAt}',
    'name="Example Store"',
    'pixKey="pagamentos@example.com"',
    values.size !== '192' && `size={${values.size}}`,
    values.status !== 'waiting' && `status="${values.status}"`,
    (hasCountdown || values.status === 'expired') && 'onRegenerate={createCode}'
  ].filter((prop) => typeof prop === 'string')

  return `import { PixPayment } from '@thoth-dev/grid-ds'

${formatTag('PixPayment', props, true)}`
}

function getExpiry(): number {
  return Date.now() + 15 * 60_000
}

function Payment(props: { values: PixPaymentValues }): ReactElement {
  const {
    amount,
    countdown,
    size,
    status: initialStatus
  } = props.values
  const [status, setStatus] = useState<PixPaymentStatus>(initialStatus)
  // The countdown is only for a code that starts waiting, as in the control and the code.
  const hasCountdown = countdown && initialStatus === 'waiting'
  const [expiresAt, setExpiresAt] = useState(() => hasCountdown ? getExpiry() : undefined)

  function createCode(): void {
    setStatus('waiting')
    setExpiresAt(hasCountdown ? getExpiry() : undefined)
  }

  return (
    <div style={{ maxWidth: 720, width: '100%' }}>
      <PixPayment
        amount={amount ? 349.9 : undefined}
        city="São Paulo"
        expiresAt={expiresAt}
        name="Example Store"
        pixKey="pagamentos@example.com"
        size={Number(size)}
        status={status === 'waiting' ? undefined : status}
        onRegenerate={createCode}
      />
    </div>
  )
}

// The key starts a new code when the state or the countdown changes.
function PixPaymentPreview(props: { values: PixPaymentValues }): ReactElement {
  const {
    values
  } = props

  return <Payment key={`${values.status}-${values.countdown}`} values={values} />
}

export const playground = definePlayground<PixPaymentValues>({
  controls: [
    { name: 'status', options: ['waiting', 'paid', 'expired'], type: 'segmented' },
    { name: 'size', options: ['140', '192'], type: 'segmented' },
    { isContent: true, name: 'amount', type: 'switch' },
    { isContent: true, isDisabled: (values) => values.status !== 'waiting', name: 'countdown', type: 'switch' }
  ],
  initial: { amount: true, countdown: false, size: '192', status: 'waiting' },
  isSingleTheme: true,
  preview: PixPaymentPreview,
  code: getCode
})
