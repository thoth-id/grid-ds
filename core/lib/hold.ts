const HOLD_MS = 300, HOLD_SLOP = 8;

interface Hold {
  armed: boolean;
  t: number;
  slipped(ev: { clientX: number; clientY: number }): boolean;
  end(): void;
}

let activeHold: Hold | null = null;

export function holdBlock(ev: Event): void { if (activeHold && activeHold.armed && ev.cancelable) ev.preventDefault(); }

export function dragHold(e: { pointerType: string; target: EventTarget | null; clientX: number; clientY: number }, card: Element, immediate?: boolean): Hold {
  const el = e.target, x = e.clientX, y = e.clientY;
  const hold: Hold = {
    armed: immediate || e.pointerType !== 'touch',
    t: 0,
    slipped(ev) {
      const dx = ev.clientX - x, dy = ev.clientY - y;
      return !hold.armed && Math.sqrt(dx * dx + dy * dy) > HOLD_SLOP;
    },
    end() {
      clearTimeout(hold.t);
      card.classList.remove('is-armed');
      if (el) el.removeEventListener('touchmove', holdBlock);
      if (activeHold === hold) activeHold = null;
    }
  };
  activeHold = hold;
  if (!hold.armed) hold.t = setTimeout(() => {
    hold.armed = true;
    card.classList.add('is-armed');
    if (el) el.addEventListener('touchmove', holdBlock, { passive: false });
  }, HOLD_MS);
  return hold;
}
