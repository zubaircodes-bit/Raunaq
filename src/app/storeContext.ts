import { createContext } from 'react';
import type { Store } from '../data/store';

export const StoreContext = createContext<{ store: Store } | null>(null);
