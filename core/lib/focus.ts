export const OVERLAY_FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled):not([type=hidden]), select:not(:disabled), textarea:not(:disabled), summary, iframe, [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex^="-"])';

type Inertable = Element & { inert?: boolean };

const overlayInertState = new WeakMap<Element, { n: number; was: boolean | undefined }>();

export function overlayChain<E extends { defaultPrevented: boolean }>(trigger: { props: { onClick?: (e: E) => void } }, run: () => void): (e: E) => void {
  return (e) => {
    if (trigger.props.onClick) trigger.props.onClick(e);
    if (!e || !e.defaultPrevented) run();
  };
}

function overlayFocusables(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(OVERLAY_FOCUSABLE)).filter((el) => {
    return !el.closest('[inert], [hidden]') && el.getClientRects().length > 0;
  });
}

export function overlayTrap(e: { shiftKey: boolean; preventDefault(): void }, panel: HTMLElement): void {
  const f = overlayFocusables(panel), a = document.activeElement;
  if (!f.length) { e.preventDefault(); panel.focus(); return; }
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && (a === first || a === panel)) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
}

export function overlayInert(root: Node | null): () => void {
  const held: Inertable[] = [];
  // The toaster stays live, so a sibling that holds it is covered child by child.
  function cover(el: Inertable): void {
    if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.classList.contains('gds-toaster')) return;
    if (el.querySelector('.gds-toaster')) { Array.prototype.forEach.call(el.children, cover); return; }
    const s = overlayInertState.get(el);
    if (s) s.n++;
    else { overlayInertState.set(el, { n: 1, was: el.inert }); el.inert = true; }
    held.push(el);
  }
  for (let node = root; node && node !== document.body; node = node.parentNode) {
    const kids = node.parentNode ? node.parentNode.children : [];
    for (let i = 0; i < kids.length; i++) if (kids[i] !== node) cover(kids[i]);
  }
  return () => {
    held.forEach((el) => {
      const s = overlayInertState.get(el);
      if (!s || --s.n) return;
      overlayInertState.delete(el);
      el.inert = s.was;
    });
  };
}
