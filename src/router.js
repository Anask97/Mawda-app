import { useEffect, useState } from 'react';

// Tiny hash router: #/tonight, #/play/12, #/reveal/12 …
export function useRoute() {
  const read = () => (window.location.hash.replace(/^#\/?/, '') || 'tonight').split('/');
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export function go(path, { replace = false } = {}) {
  const h = `#/${path}`;
  if (replace) window.location.replace(h);
  else window.location.hash = h;
}
