import { useSyncExternalStore } from 'react';

const query = '(max-width: 900px)';
const getSnapshot = () => window.matchMedia(query).matches;
function subscribe(onChange) {
  const media = window.matchMedia(query);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

// Match the CSS breakpoint before mounting either layout's image elements.
export function useMobileLayout() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
