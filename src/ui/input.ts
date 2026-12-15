// Tap-anywhere input: pointer taps on the stage (not on buttons) and keyboard keys.
export type TapHandler = (t: number) => void;

/** Calls fn on every tap/keypress until the returned function is called. */
export function onTap(fn: TapHandler, root: HTMLElement = document.body): () => void {
  const pd = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, a, .no-tap')) return;
    if (e.button !== undefined && e.button > 0) return;
    e.preventDefault();
    fn(e.timeStamp && e.timeStamp > 1e12 ? performance.now() : (e.timeStamp || performance.now()));
  };
  const kd = (e: KeyboardEvent) => {
    if (e.repeat) return;
    if ((e.target as HTMLElement).closest?.('button, a, input')) return;
    if ([' ', 'Enter', 'f', 'j', 'k', 'd', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      fn(e.timeStamp || performance.now());
    }
  };
  root.addEventListener('pointerdown', pd);
  window.addEventListener('keydown', kd);
  return () => { root.removeEventListener('pointerdown', pd); window.removeEventListener('keydown', kd); };
}

/** Resolves on the next tap. */
export function nextTap(root?: HTMLElement): Promise<number> {
  return new Promise(res => { const off = onTap(t => { off(); res(t); }, root); });
}
