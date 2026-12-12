import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { stayById, type OfferIcon } from '../data/catalog';
import { addDays, startOfDay, toKey } from './dates';
import { replyTo } from './replies';

export type Booking = {
  id: string;
  /** Six-character confirmation code. */
  ref: string;
  itemId: string;
  type: 'stay' | 'flight';
  /** `YYYY-MM-DD`. Flights have no end. */
  start: string;
  end?: string;
  guests: number;
  /** Room or cabin name. */
  option: string;
  total: number;
  status: 'confirmed' | 'cancelled';
};

export type Message = { id: string; from: 'me' | 'host'; text: string; at: number };
export type Thread = { id: string; stayId: string; messages: Message[]; unread: number };

export type Notice = { id: string; title: string; body: string; at: number; read: boolean; href: string };

export type Filters = { maxPrice: number | null; minRating: number; amenities: OfferIcon[] };
export const NO_FILTERS: Filters = { maxPrice: null, minRating: 0, amenities: [] };

export type State = {
  cityId: string;
  saved: string[];
  filters: Filters;
  bookings: Booking[];
  threads: Thread[];
  notices: Notice[];
  recent: string[];
};

type Action =
  | { type: 'toggleSave'; id: string }
  | { type: 'setCity'; id: string }
  | { type: 'setFilters'; filters: Filters }
  | { type: 'book'; booking: Booking }
  | { type: 'cancel'; id: string }
  | { type: 'ensureThread'; stayId: string }
  | { type: 'send'; threadId: string; message: Message }
  | { type: 'readThread'; threadId: string }
  | { type: 'readNotice'; id: string }
  | { type: 'readAllNotices' }
  | { type: 'addRecent'; query: string }
  | { type: 'clearRecent' };

export const threadIdFor = (stayId: string) => `t-${stayId}`;

export function reducer(state: State, a: Action): State {
  switch (a.type) {
    case 'toggleSave':
      return { ...state, saved: state.saved.includes(a.id) ? state.saved.filter((x) => x !== a.id) : [a.id, ...state.saved] };
    case 'setCity':
      return { ...state, cityId: a.id };
    case 'setFilters':
      return { ...state, filters: a.filters };
    case 'book':
      return { ...state, bookings: [a.booking, ...state.bookings] };
    case 'cancel':
      return { ...state, bookings: state.bookings.map((b) => (b.id === a.id ? { ...b, status: 'cancelled' } : b)) };
    case 'ensureThread':
      if (state.threads.some((t) => t.stayId === a.stayId)) return state;
      return { ...state, threads: [{ id: threadIdFor(a.stayId), stayId: a.stayId, messages: [], unread: 0 }, ...state.threads] };
    case 'send':
      return {
        ...state,
        threads: state.threads.map((t) =>
          t.id === a.threadId
            ? { ...t, messages: [...t.messages, a.message], unread: a.message.from === 'host' ? t.unread + 1 : t.unread }
            : t
        ),
      };
    case 'readThread':
      return { ...state, threads: state.threads.map((t) => (t.id === a.threadId ? { ...t, unread: 0 } : t)) };
    case 'readNotice':
      return { ...state, notices: state.notices.map((n) => (n.id === a.id ? { ...n, read: true } : n)) };
    case 'readAllNotices':
      return { ...state, notices: state.notices.map((n) => ({ ...n, read: true })) };
    case 'addRecent': {
      const q = a.query.trim();
      if (!q) return state;
      return { ...state, recent: [q, ...state.recent.filter((r) => r.toLowerCase() !== q.toLowerCase())].slice(0, 6) };
    }
    case 'clearRecent':
      return { ...state, recent: [] };
  }
}

const REF_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function makeRef(seed = Math.random) {
  return Array.from({ length: 6 }, () => REF_CHARS[Math.floor(seed() * REF_CHARS.length)]).join('');
}

/** A believable starting point: one trip behind you, one ahead, two conversations. */
export function initialState(now = new Date()): State {
  const today = startOfDay(now);
  const t = now.getTime();
  const min = 60_000;
  return {
    cityId: 'abuja',
    saved: ['palmera', 'lagoon-pearl', 'bali'],
    filters: NO_FILTERS,
    bookings: [
      { id: 'b-1', ref: 'K7QM2A', itemId: 'azure-cliff', type: 'stay', start: toKey(addDays(today, 21)), end: toKey(addDays(today, 25)), guests: 2, option: 'Deluxe, sea view', total: 1684, status: 'confirmed' },
      { id: 'b-2', ref: 'P3XN8D', itemId: 'coral-bay', type: 'stay', start: toKey(addDays(today, -62)), end: toKey(addDays(today, -57)), guests: 2, option: 'Standard double', total: 1002, status: 'confirmed' },
    ],
    threads: [
      {
        id: threadIdFor('azure-cliff'),
        stayId: 'azure-cliff',
        unread: 1,
        messages: [
          { id: 'm1', from: 'me', text: 'Hi! Could we have a room facing the caldera?', at: t - 26 * 60 * min },
          { id: 'm2', from: 'host', text: 'Of course — we’ve noted a caldera-view room for your stay. Would you like us to arrange an airport transfer too?', at: t - 25 * 60 * min },
        ],
      },
      {
        id: threadIdFor('coral-bay'),
        stayId: 'coral-bay',
        unread: 0,
        messages: [
          { id: 'm3', from: 'host', text: 'Thank you for staying with us! We hope to welcome you back to Zanzibar soon.', at: t - 56 * 24 * 60 * min },
        ],
      },
    ],
    notices: [
      { id: 'n1', title: 'Your trip is coming up', body: 'Azure Cliff Hotel, Santorini — check-in in 3 weeks.', at: t - 2 * 60 * min, read: false, href: '/booking/b-1' },
      { id: 'n2', title: 'New message', body: 'Azure Cliff Hotel replied about your room.', at: t - 25 * 60 * min, read: false, href: `/chat/${threadIdFor('azure-cliff')}` },
      { id: 'n3', title: 'Price drop on a saved stay', body: 'Lagoon Pearl Villas is $40 cheaper per night this month.', at: t - 3 * 24 * 60 * min, read: true, href: '/stay/lagoon-pearl' },
      { id: 'n4', title: 'Rate your stay', body: 'How was Coral Bay Retreat? Your review helps other travellers.', at: t - 55 * 24 * 60 * min, read: true, href: '/stay/coral-bay' },
    ],
    recent: ['Maldives', 'Miami'],
  };
}

type Api = State & {
  toggleSave: (id: string) => void;
  setCity: (id: string) => void;
  setFilters: (f: Filters) => void;
  book: (b: Omit<Booking, 'id' | 'ref' | 'status'>) => Booking;
  cancel: (id: string) => void;
  /** Opens (creating if needed) the conversation with a stay's host. */
  threadFor: (stayId: string) => string;
  send: (threadId: string, text: string) => void;
  readThread: (threadId: string) => void;
  readNotice: (id: string) => void;
  readAllNotices: () => void;
  addRecent: (q: string) => void;
  clearRecent: () => void;
};

const Ctx = createContext<Api | null>(null);

const REPLY_DELAY = 1400;

export function StoreProvider({ children, initial }: { children: React.ReactNode; initial?: State }) {
  const [state, dispatch] = useReducer(reducer, initial ?? null, (s) => s ?? initialState());
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const stateRef = useRef(state);
  stateRef.current = state;

  const send = useCallback((threadId: string, text: string) => {
    const body = text.trim();
    if (!body) return;
    dispatch({ type: 'send', threadId, message: { id: `m-${Date.now()}`, from: 'me', text: body, at: Date.now() } });
    const thread = stateRef.current.threads.find((t) => t.id === threadId);
    const stay = thread && stayById(thread.stayId);
    if (!stay) return;
    timers.current.push(
      setTimeout(() => {
        dispatch({ type: 'send', threadId, message: { id: `m-${Date.now()}-h`, from: 'host', text: replyTo(body, stay), at: Date.now() } });
      }, REPLY_DELAY)
    );
  }, []);

  const api = useMemo<Api>(
    () => ({
      ...state,
      toggleSave: (id) => dispatch({ type: 'toggleSave', id }),
      setCity: (id) => dispatch({ type: 'setCity', id }),
      setFilters: (filters) => dispatch({ type: 'setFilters', filters }),
      book: (b) => {
        const booking: Booking = { ...b, id: `b-${Date.now()}`, ref: makeRef(), status: 'confirmed' };
        dispatch({ type: 'book', booking });
        return booking;
      },
      cancel: (id) => dispatch({ type: 'cancel', id }),
      threadFor: (stayId) => {
        dispatch({ type: 'ensureThread', stayId });
        return threadIdFor(stayId);
      },
      send,
      readThread: (threadId) => dispatch({ type: 'readThread', threadId }),
      readNotice: (id) => dispatch({ type: 'readNotice', id }),
      readAllNotices: () => dispatch({ type: 'readAllNotices' }),
      addRecent: (query) => dispatch({ type: 'addRecent', query }),
      clearRecent: () => dispatch({ type: 'clearRecent' }),
    }),
    [state, send]
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore outside StoreProvider');
  return ctx;
}
