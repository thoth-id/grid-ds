import { pad } from './utils'

export interface PixPayloadArgs {
  /** Omit for a code where the payer types the amount. */
  amount?: number | string
  /** Receiver city, up to 15 characters after removing accents. */
  city: string
  description?: string
  /** The Pix key: CPF, CNPJ, phone (+55...), email or random key. */
  key: string
  /** Receiver name, up to 25 characters after removing accents. */
  name: string
  /** 1 to 25 letters or digits. Defaults to '***'. */
  txid?: string
}

export const PIX_BRL = new Intl.NumberFormat('pt-BR', {
  currency: 'BRL',
  style: 'currency'
})

function buildPixTLV(id: string, value: string): string {
  const length = String(value.length)
  const prefix = length.length < 2 ? '0' : ''

  return id + prefix + length + value
}

function getPixMillis(value: Date | number | string): number {
  if (value instanceof Date) {
    return value.getTime()
  }

  if (typeof value === 'number') {
    return value
  }

  return new Date(value).getTime()
}

export function pixCrc16(text: string): string {
  let crc = 0xFFFF

  for (let i = 0; i < text.length; i++) {
    crc ^= text.charCodeAt(i) << 8

    for (let bit = 0; bit < 8; bit++) {
      if (crc & 0x8000) {
        crc = ((crc << 1) ^ 0x1021) & 0xFFFF
      } else {
        crc = (crc << 1) & 0xFFFF
      }
    }
  }

  return ('000' + crc.toString(16).toUpperCase()).slice(-4)
}

export function pixRound(value: unknown): number {
  return Math.round(Number(value) * 100) / 100
}

function pixAscii(value: unknown, field: string, max: number, isUpper?: boolean): string {
  let text = String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\x20-\x7e]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (isUpper) {
    text = text.toUpperCase()
  }

  if (!text) {
    throw new Error('pixPayload: "' + field + '" is required')
  }

  if (isUpper) {
    return text.slice(0, max).replace(/\s+$/, '')
  }

  if (text.length > max) {
    throw new Error('pixPayload: "' + field + '" has ' + text.length + ' characters, the maximum is ' + max)
  }

  return text
}

export function pixPayload(args: PixPayloadArgs): string {
  const options: Partial<PixPayloadArgs> = args || {}
  const key = String(options.key ?? '').trim()

  if (!key) {
    throw new Error('pixPayload: "key" is required')
  }

  if (!/^[\x21-\x7e]+$/.test(key)) {
    throw new Error('pixPayload: "key" must be plain ASCII without spaces')
  }

  const description = options.description ? pixAscii(options.description, 'description', 72) : ''
  const descriptionField = description ? buildPixTLV('02', description) : ''
  const account = buildPixTLV('00', 'br.gov.bcb.pix') + buildPixTLV('01', key) + descriptionField

  if (account.length > 99) {
    throw new Error(
      'pixPayload: "key" and "description" are too long together (the merchant account field holds 99 characters)'
    )
  }

  let amount = ''

  const isAmountMissing = options.amount === null || options.amount === undefined
  const isAmountBlank = options.amount === ''

  if (!isAmountMissing && !isAmountBlank) {
    const value = pixRound(options.amount)
    const isInvalidNumber = !isFinite(value)
    const isNotPositive = value <= 0

    if (isInvalidNumber || isNotPositive) {
      throw new Error('pixPayload: "amount" must be a number greater than zero')
    }

    amount = value.toFixed(2)

    if (amount.length > 13) {
      throw new Error('pixPayload: "amount" is too large')
    }
  }

  const isTxidMissing = options.txid === null || options.txid === undefined
  const isTxidBlank = options.txid === ''
  const txid = isTxidMissing || isTxidBlank ? '***' : String(options.txid)
  const isCustomTxid = txid !== '***'
  const isTxidInvalid = !/^[A-Za-z0-9]{1,25}$/.test(txid)

  if (isCustomTxid && isTxidInvalid) {
    throw new Error('pixPayload: "txid" must be 1 to 25 letters or digits')
  }

  const name = pixAscii(options.name, 'name', 25, true)
  const city = pixAscii(options.city, 'city', 15, true)
  const amountField = amount ? buildPixTLV('54', amount) : ''
  const additionalData = buildPixTLV('62', buildPixTLV('05', txid))
  const body = [
    buildPixTLV('00', '01'),
    buildPixTLV('26', account),
    buildPixTLV('52', '0000'),
    buildPixTLV('53', '986'),
    amountField,
    buildPixTLV('58', 'BR'),
    buildPixTLV('59', name),
    buildPixTLV('60', city),
    additionalData,
    '6304'
  ].join('')

  return body + pixCrc16(body)
}

export function pixTime(value?: Date | number | string | null): number | null {
  const isMissing = value === null || value === undefined
  const isBlank = value === ''

  if (isMissing || isBlank) {
    return null
  }

  const time = getPixMillis(value)

  return isNaN(time) ? null : time
}

export function pixClock(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60

  return pad(minutes) + ':' + pad(rest)
}
