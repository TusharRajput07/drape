import { type PointerEvent, type ReactNode, useEffect, useState } from 'react';

type Tip = { text: string; x: number; y: number } | null;

// The prototype's chart tooltip: anything inside with `data-tip` shows its text above the pointer,
// on hover and on tap. Scrolling hides it.
export function ChartTipArea({ children }: { children: ReactNode }) {
  const [tip, setTip] = useState<Tip>(null);
  const open = tip !== null;

  // Listens only while a tip is open (not added again on every pointer move).
  useEffect(() => {
    if (!open) return;
    const hide = () => setTip(null);
    // A tap anywhere that isn't a chart part also hides it (a finger never "leaves" the chart).
    const hideOutside = (e: Event) => {
      if (!(e.target as Element).closest?.('[data-tip]')) hide();
    };
    window.addEventListener('scroll', hide, { passive: true });
    window.addEventListener('pointerdown', hideOutside);
    return () => {
      window.removeEventListener('scroll', hide);
      window.removeEventListener('pointerdown', hideOutside);
    };
  }, [open]);

  const show = (e: PointerEvent) => {
    const el = (e.target as Element).closest?.('[data-tip]');
    const text = el?.getAttribute('data-tip');
    if (!text) return setTip(null);
    setTip({ text, x: Math.min(window.innerWidth - 90, Math.max(90, e.clientX)), y: e.clientY });
  };

  return (
    // Only a mouse leaving hides the tip: a touch fires pointerleave as the finger lifts, which
    // hid the tip the moment a slice was tapped.
    <div
      onPointerMove={show}
      onPointerDown={show}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setTip(null)}
    >
      {children}
      {tip && (
        <div
          aria-hidden
          className="pointer-events-none fixed z-[90] -translate-x-1/2 -translate-y-[calc(100%+12px)] rounded-lg bg-foreground px-2.5 py-1.5 text-[12.5px] whitespace-nowrap text-white"
          style={{ left: tip.x, top: tip.y }}
        >
          {tip.text}
        </div>
      )}
    </div>
  );
}
