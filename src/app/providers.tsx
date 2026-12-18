import { useState } from 'react';
import { createStore } from '../data/store';
import { events as seedEvents } from '../data/seed';
import { StoreContext } from './storeContext';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => createStore(seedEvents));

  return <StoreContext.Provider value={{ store }}>{children}</StoreContext.Provider>;
}
