import { useCallback, useEffect, useState } from 'react';

const aliases = { home: 'invitation', album: 'invitation', ceremony: 'details' };
const validRoutes = ['cover', 'invitation', 'details', 'rsvp', 'gifts'];
function readRoute() {
  const name = location.hash.slice(1);
  return aliases[name] || (validRoutes.includes(name) ? name : 'cover');
}

export function useHashRoute() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const update = () => setRoute(readRoute());
    window.addEventListener('hashchange', update);
    window.addEventListener('popstate', update);
    return () => {
      window.removeEventListener('hashchange', update);
      window.removeEventListener('popstate', update);
    };
  }, []);
  const navigate = useCallback((next) => {
    const safeRoute = validRoutes.includes(next) ? next : 'cover';
    history.pushState(null, '', safeRoute === 'cover' ? location.pathname + location.search : `#${safeRoute}`);
    setRoute(safeRoute);
    window.scrollTo(0, 0);
  }, []);
  return [route, navigate];
}
