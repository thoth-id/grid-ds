export interface NumberSeps { dec: string; group: string }

export function numberDecimals(n: number | string): number {
  const m = String(n).match(/(?:\.(\d+))?(?:e-(\d+))?$/)!;
  return (m[1] ? m[1].length : 0) + (m[2] ? +m[2] : 0);
}

export function numberSeps(locale?: string): NumberSeps {
  const seps: NumberSeps = { dec: '.', group: ',' };
  new Intl.NumberFormat(locale).formatToParts(1000000.1).forEach((x) => {
    if (x.type === 'decimal') seps.dec = x.value;
    else if (x.type === 'group') seps.group = x.value;
  });
  return seps;
}

export function numberParse(text: string, seps: NumberSeps): number | null {
  let s = text.replace(/[\s  ]/g, '');
  if (!s) return null;
  if (s.indexOf(seps.dec) >= 0) s = s.split(seps.group).join('').replace(seps.dec, '.');
  else if (seps.group === '.') { if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) s = s.split('.').join(''); }
  else s = s.split(seps.group).join('');
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
}
