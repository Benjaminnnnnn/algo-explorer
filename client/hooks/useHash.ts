import { useSyncExternalStore } from 'react';

const subscribe = (listener: () => void) => {
  addEventListener('hashchange', listener);
  return () => removeEventListener('hashchange', listener);
};
/** The part after `#/`, so the site works on any static host without rewrite rules. */
export const useHash = () => useSyncExternalStore(subscribe, () => location.hash.slice(2));
