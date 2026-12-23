import { apiPart } from '../../src/page'
import Countdown from '../../../examples/pix_payment/countdown'
import countdownRust from '../../../examples/pix_payment/countdown.rs?raw'
import countdownTsx from '../../../examples/pix_payment/countdown.tsx?raw'
import Paid from '../../../examples/pix_payment/paid'
import paidRust from '../../../examples/pix_payment/paid.rs?raw'
import paidTsx from '../../../examples/pix_payment/paid.tsx?raw'
import PayerTypesTheAmount from '../../../examples/pix_payment/payer_types_the_amount'
import payerTypesTheAmountRust from '../../../examples/pix_payment/payer_types_the_amount.rs?raw'
import payerTypesTheAmountTsx from '../../../examples/pix_payment/payer_types_the_amount.tsx?raw'
import WaitingForPayment from '../../../examples/pix_payment/waiting_for_payment'
import waitingForPaymentRust from '../../../examples/pix_payment/waiting_for_payment.rs?raw'
import waitingForPaymentTsx from '../../../examples/pix_payment/waiting_for_payment.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { PixPaymentProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<PixPaymentProps>('PixPayment', [
      { name: 'pixKey', text: 'Pix key of the receiver.', types: ['string'] },
      { name: 'name', text: 'Receiver name, cut at 25 characters.', types: ['string'] },
      { name: 'city', text: 'Receiver city, cut at 15 characters.', types: ['string'] },
      {
        name: 'amount',
        text: 'Shown in R$ and written into the code. Leave it out for the payer to type.',
        types: ['number', 'string']
      },
      {
        name: 'description',
        text: 'Text inside the code. It shares 99 characters with the key.',
        types: ['string']
      },
      { def: "'***'", name: 'txid', text: '1 to 25 letters or digits.', types: ['string'] },
      { name: 'payload', text: 'A ready copy and paste code, instead of the fields.', types: ['string'] },
      {
        name: 'expiresAt',
        text: 'Shows a countdown and ends the code at zero.',
        types: ['Date', 'number', 'string']
      },
      { name: 'now', text: 'Fixes the clock. No timer runs.', types: ['Date', 'number', 'string'] },
      {
        name: 'status',
        text: 'Without it the code waits until the countdown ends.',
        types: ["'waiting'", "'paid'", "'expired'"]
      },
      { def: '192', name: 'size', text: 'Size of the QR code in px.', types: ['number'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'onCopy', text: 'Runs after the code was copied.', types: ['(payload) => void'] },
      { name: 'onExpire', text: 'Runs once when the countdown ends.', types: ['() => void'] },
      { name: 'onRegenerate', text: 'The payer asked for a new code.', types: ['() => void'] }
    ], 'A missing or invalid field shows an error instead. pixPayload() and pixCrc16() are also exported.')
  ],
  donts: ['Show an expired QR code.'],
  dos: ['Show it where the payer chose Pix, and create a new code when asked.'],
  examples: [
    {
      title: 'Waiting for payment',
      code: { rust: waitingForPaymentRust, tsx: waitingForPaymentTsx },
      component: WaitingForPayment,
      text: 'The amount is shown and written into the code.'
    },
    {
      title: 'Countdown',
      code: { rust: countdownRust, tsx: countdownTsx },
      component: Countdown,
      text: 'Generate a new code to start a 15 minute countdown.'
    },
    {
      title: 'Paid',
      code: { rust: paidRust, tsx: paidTsx },
      component: Paid,
      text: 'The app sets the state when it receives the payment.'
    },
    {
      title: 'Payer types the amount',
      code: { rust: payerTypesTheAmountRust, tsx: payerTypesTheAmountTsx },
      component: PayerTypesTheAmount,
      text: 'Without an amount, the bank app asks for it.'
    }
  ],
  instead: [
    { name: 'QrCode', text: 'Only the code, with your own layout.' },
    { name: 'Alert', text: 'Only the result of a payment.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the code and to the Copy or Generate button.' },
    { keys: ['Enter', 'Space'], text: 'Copies the code, or asks for a new one.' }
  ],
  playground,
  summary: 'What a payer needs to pay with Pix: amount, QR code, copy and paste code, countdown and state.'
}

export default page
