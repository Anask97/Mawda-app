import { useEffect, useRef } from 'react';

// Polls while the page is visible, and refreshes immediately on return —
// so a reveal appears without anyone pressing refresh.
export function usePoll(fn, ms, enabled = true) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!enabled) return undefined;
    const tick = () => document.visibilityState === 'visible' && ref.current();
    const id = setInterval(tick, ms);
    const onVis = () => document.visibilityState === 'visible' && ref.current();
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('focus', onVis);
    };
  }, [ms, enabled]);
}
