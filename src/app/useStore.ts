import { useContext, useSyncExternalStore } from 'react';
import { StoreContext } from './storeContext';

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within a StoreProvider');
  const store = ctx.store;
  const state = useSyncExternalStore(store.subscribe, () => store.state);
  return { state, dispatch: store.dispatch };
}
