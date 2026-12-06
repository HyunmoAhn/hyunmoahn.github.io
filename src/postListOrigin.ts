import { useSyncExternalStore } from 'react';
import type { ClientModule } from '@docusaurus/types';
import siteConfig from '@generated/docusaurus.config';

const mainListPattern = new RegExp(`^${siteConfig.baseUrl}(page/\\d+/?)?$`);
const tagListPattern = new RegExp(`^${siteConfig.baseUrl}tags/`);
const storageKey = 'postListOrigin';

// Whether the last post list the reader visited was the main list (`/`, `/page/N`).
// Saved in sessionStorage so it survives a reload in the same tab.
let fromMainList = readStored();
const listeners = new Set<() => void>();

function readStored(): boolean {
  try {
    return typeof window !== 'undefined' && window.sessionStorage.getItem(storageKey) === 'main';
  } catch {
    return false;
  }
}

function setFromMainList(value: boolean) {
  try {
    window.sessionStorage.setItem(storageKey, value ? 'main' : 'tag');
  } catch {
    // Storage can be unavailable (e.g. blocked); the in-memory value still works.
  }
  if (fromMainList === value) {
    return;
  }
  fromMainList = value;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// The server snapshot is always `false`, so the hydration render matches SSR
// (and Argos screenshots). The stored value is applied right after hydration.
export const useIsFromMainList = () =>
  useSyncExternalStore(
    subscribe,
    () => fromMainList,
    () => false,
  );

const clientModule: ClientModule = {
  onRouteDidUpdate({ location }) {
    if (mainListPattern.test(location.pathname)) {
      setFromMainList(true);
    } else if (tagListPattern.test(location.pathname)) {
      setFromMainList(false);
    }
  },
};

export default clientModule;
