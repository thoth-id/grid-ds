type Control = HTMLElement & { disabled?: boolean };

export function controlsMove(root: ParentNode, selector: string, e: { key: string; preventDefault(): void }, wrap?: boolean): HTMLElement | null {
  const els = Array.from(root.querySelectorAll<Control>(selector)).filter((x) => !x.disabled);
  const i = els.findIndex((x) => x === document.activeElement);
  let n: HTMLElement | null = null;
  if (i < 0 || !els.length) return null;
  const k = e.key;
  if (k === 'ArrowRight') n = els[wrap ? (i + 1) % els.length : Math.min(i + 1, els.length - 1)];
  else if (k === 'ArrowLeft') n = els[wrap ? (i - 1 + els.length) % els.length : Math.max(i - 1, 0)];
  else if (k === 'Home') n = els[0];
  else if (k === 'End') n = els[els.length - 1];
  else if (k === 'ArrowDown' || k === 'ArrowUp') {
    const cur = els[i].getBoundingClientRect(), dir = k === 'ArrowDown' ? 1 : -1;
    let best: HTMLElement | null = null, bd = Infinity;
    els.forEach((x) => {
      const r = x.getBoundingClientRect(), dy = (r.top - cur.top) * dir;
      if (dy < 2) return;
      const d = dy * 1000 + Math.abs(r.left - cur.left);
      if (d < bd) { bd = d; best = x; }
    });
    n = best;
  }
  if (!n) return null;
  e.preventDefault();
  n.focus();
  return n;
}

export function controlsRove(root: ParentNode, selector: string, active?: Element | null): void {
  const els = Array.from(root.querySelectorAll<Control>(selector));
  let cur: Control | undefined = els.find((x) => x === active);
  if (!cur) cur = els.filter((x) => !x.disabled && x.getAttribute('aria-checked') === 'true')[0] || els.filter((x) => !x.disabled)[0];
  els.forEach((x) => { x.tabIndex = x === cur ? 0 : -1; });
}
