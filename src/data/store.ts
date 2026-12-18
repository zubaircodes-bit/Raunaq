import type { Event, UserState, ReviewLogEntry } from '../types/index';

const EVENTS_KEY = 'raunaq:events';
const USER_KEY = 'raunaq:user';

export type ReviewerName = string;

export interface StoreState {
  events: Event[];
  user: UserState;
}

export type StoreAction =
  | { type: 'INIT'; payload: { events: Event[]; user: UserState } }
  | { type: 'SET_EVENTS'; payload: Event[] }
  | { type: 'ADD_EVENT'; payload: Event }
  | { type: 'UPDATE_EVENT'; payload: Event }
  | { type: 'REMOVE_EVENT'; payload: string }
  | { type: 'SAVE_EVENT'; payload: string }
  | { type: 'UNSAVE_EVENT'; payload: string }
  | { type: 'ADD_REMINDER'; payload: { eventId: string; offset: '1d' | '1h' } }
  | { type: 'REMOVE_REMINDER'; payload: { eventId: string; offset: '1d' | '1h' } }
  | { type: 'CLEAR_REMINDERS_FOR_EVENT'; payload: string }
  | { type: 'SET_USER_FIELD'; payload: Partial<UserState> }
  | { type: 'ADD_REVIEW_LOG'; payload: ReviewLogEntry }
  | { type: 'RESET_DATA' };

export interface Store {
  state: StoreState;
  dispatch: (action: StoreAction) => void;
  subscribe: (listener: () => void) => () => void;
}

const defaultUser: UserState = {
  savedEventIds: [],
  reminders: [],
  theme: 'system',
  notifications: 'in_app',
  reviewerMode: false,
  reviewerName: '',
};

function loadFromStorage(): {
  events: Event[];
  user: UserState;
} {
  let events: Event[] = [];
  let user: UserState = { ...defaultUser };

  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    if (raw) events = JSON.parse(raw);
  } catch {
    events = [];
  }
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (raw) user = { ...defaultUser, ...JSON.parse(raw) };
  } catch {
    user = { ...defaultUser };
  }

  return { events, user };
}

function saveToStorage(state: StoreState) {
  try {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(state.events));
  } catch {
    // ignore quota errors in prototype
  }
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(state.user));
  } catch {
    // ignore
  }
}

export function createStore(seedEvents: Event[]): Store {
  let listeners = new Set<() => void>();

  const stored = loadFromStorage();
  const events: Event[] = stored.events.length > 0 ? stored.events : seedEvents;

  let state: StoreState = {
    events,
    user: stored.user,
  };

  function dispatch(action: StoreAction) {
    switch (action.type) {
      case 'INIT': {
        state = {
          events: action.payload.events,
          user: action.payload.user,
        };
        saveToStorage(state);
        break;
      }
      case 'SET_EVENTS': {
        state = { ...state, events: action.payload };
        saveToStorage(state);
        break;
      }
      case 'ADD_EVENT': {
        const next = [...state.events, action.payload];
        state = { ...state, events: next };
        saveToStorage(state);
        break;
      }
      case 'UPDATE_EVENT': {
        const next = state.events.map((e) => (e.id === action.payload.id ? action.payload : e));
        state = { ...state, events: next };
        saveToStorage(state);
        break;
      }
      case 'REMOVE_EVENT': {
        const next = state.events.filter((e) => e.id !== action.payload);
        state = { ...state, events: next };
        saveToStorage(state);
        break;
      }
      case 'SAVE_EVENT': {
        const ids = state.user.savedEventIds;
        if (!ids.includes(action.payload)) {
          state = {
            ...state,
            user: { ...state.user, savedEventIds: [...ids, action.payload] },
          };
        }
        saveToStorage(state);
        break;
      }
      case 'UNSAVE_EVENT': {
        state = {
          ...state,
          user: {
            ...state.user,
            savedEventIds: state.user.savedEventIds.filter((id) => id !== action.payload),
          },
        };
        saveToStorage(state);
        break;
      }
      case 'ADD_REMINDER': {
        const { eventId, offset } = action.payload;
        const existing = state.user.reminders.find((r) => r.eventId === eventId);
        if (existing) {
          if (!existing.offsets.includes(offset)) {
            existing.offsets.push(offset);
          }
        } else {
          state.user.reminders.push({ eventId, offsets: [offset] });
        }
        state = { ...state, user: { ...state.user } };
        saveToStorage(state);
        break;
      }
      case 'REMOVE_REMINDER': {
        const { eventId, offset } = action.payload;
        const next = state.user.reminders.map((r) => {
          if (r.eventId === eventId) {
            return { ...r, offsets: r.offsets.filter((o) => o !== offset) };
          }
          return r;
        });
        const filtered = next.filter((r) => r.offsets.length > 0);
        state = { ...state, user: { ...state.user, reminders: filtered } };
        saveToStorage(state);
        break;
      }
      case 'CLEAR_REMINDERS_FOR_EVENT': {
        state = {
          ...state,
          user: {
            ...state.user,
            reminders: state.user.reminders.filter((r) => r.eventId !== action.payload),
          },
        };
        saveToStorage(state);
        break;
      }
      case 'SET_USER_FIELD': {
        state = { ...state, user: { ...state.user, ...action.payload } };
        saveToStorage(state);
        break;
      }
      case 'ADD_REVIEW_LOG': {
        // Review log is kept in memory only for this prototype; persisted separately if needed
        break;
      }
      case 'RESET_DATA': {
        state = {
          events: seedEvents,
          user: { ...defaultUser },
        };
        try {
          localStorage.removeItem(EVENTS_KEY);
          localStorage.removeItem(USER_KEY);
        } catch {
          // ignore
        }
        break;
      }
    }
    listeners.forEach((fn) => fn());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return {
    get state() {
      return state;
    },
    dispatch,
    subscribe,
  };
}
