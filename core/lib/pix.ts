export interface PixPayloadArgs {
  /** The Pix key: CPF, CNPJ, phone (+55...), email or random key. */
  key: string;
  /** Receiver name, up to 25 characters after removing accents. */
  name: string;
  /** Receiver city, up to 15 characters after removing accents. */
  city: string;
  /** Omit for a code where the payer types the amount. */
  amount?: number | string;
  /** 1 to 25 letters or digits. Defaults to '***'. */
  txid?: string;
  description?: string;
}

function pixTlv(id: string, value: string): string {
  const n = String(value.length);
  return id + (n.length < 2 ? '0' : '') + n + value;
}

export function pixCrc16(text: string): string {
  let crc = 0xFFFF;
  for (let i = 0; i < text.length; i++) {
    crc ^= text.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
  }
  return ('000' + crc.toString(16).toUpperCase()).slice(-4);
}

export function pixRound(v: unknown): number { return Math.round(Number(v) * 100) / 100; }

function pixAscii(value: unknown, field: string, max: number, upper?: boolean): string {
  let s = String(value == null ? '' : value).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
  if (upper) s = s.toUpperCase();
  if (!s) throw new Error('pixPayload: "' + field + '" is required');
  if (upper) return s.slice(0, max).replace(/\s+$/, '');
  if (s.length > max) throw new Error('pixPayload: "' + field + '" has ' + s.length + ' characters, the maximum is ' + max);
  return s;
}

export function pixPayload(args: PixPayloadArgs): string {
  const o: Partial<PixPayloadArgs> = args || {};
  const key = String(o.key == null ? '' : o.key).trim();
  if (!key) throw new Error('pixPayload: "key" is required');
  if (!/^[\x21-\x7e]+$/.test(key)) throw new Error('pixPayload: "key" must be plain ASCII without spaces');
  const desc = o.description ? pixAscii(o.description, 'description', 72) : '';
  const account = pixTlv('00', 'br.gov.bcb.pix') + pixTlv('01', key) + (desc ? pixTlv('02', desc) : '');
  if (account.length > 99) throw new Error('pixPayload: "key" and "description" are too long together (the merchant account field holds 99 characters)');
  let amount = '';
  if (o.amount != null && o.amount !== '') {
    const n = pixRound(o.amount);
    if (!isFinite(n) || n <= 0) throw new Error('pixPayload: "amount" must be a number greater than zero');
    amount = n.toFixed(2);
    if (amount.length > 13) throw new Error('pixPayload: "amount" is too large');
  }
  const txid = o.txid == null || o.txid === '' ? '***' : String(o.txid);
  if (txid !== '***' && !/^[A-Za-z0-9]{1,25}$/.test(txid)) throw new Error('pixPayload: "txid" must be 1 to 25 letters or digits');
  const body = pixTlv('00', '01') + pixTlv('26', account) + pixTlv('52', '0000') + pixTlv('53', '986') +
    (amount ? pixTlv('54', amount) : '') + pixTlv('58', 'BR') +
    pixTlv('59', pixAscii(o.name, 'name', 25, true)) + pixTlv('60', pixAscii(o.city, 'city', 15, true)) +
    pixTlv('62', pixTlv('05', txid)) + '6304';
  return body + pixCrc16(body);
}

export function pixTime(v?: Date | number | string | null): number | null {
  if (v == null || v === '') return null;
  const n = v instanceof Date ? v.getTime() : typeof v === 'number' ? v : new Date(v).getTime();
  return isNaN(n) ? null : n;
}

export function pixClock(sec: number): string {
  const m = Math.floor(sec / 60), s = sec % 60;
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}

export const PIX_BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
