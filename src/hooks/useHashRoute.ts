import { useCallback, useEffect, useState } from 'react';
import type { AppRoute } from '../types/phrenology';

function parseHashToRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  if (cleaned === 'scan') return 'scan';
  if (cleaned === 'about') return 'about';
  return 'home';
}

export function useHashRoute(): {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
} {
  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window === 'undefined') return 'home';
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && !window.location.hash) {
      return 'scan';
    }
    return parseHashToRoute(window.location.hash);
  });

  useEffect(() => {
    const onHashChange = () => {
      const nextRoute = parseHashToRoute(window.location.hash);
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    const targetHash = next === 'home' ? '#/' : `#/${next}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  return { route, navigate };
}
