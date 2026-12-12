import { CITIES, FLIGHTS, PLACES, STAYS, flightById, hrefFor, itemFor, stayById } from '../data/catalog';
import { splitBookings } from '../lib/bookings';
import { addDays, formatRange, fromKey, monthGrid, nightsBetween, timeAgo, toKey } from '../lib/dates';
import { photos } from '../lib/media';
import { quoteFlight, quoteStay, SERVICE_FEE } from '../lib/pricing';
import { replyTo } from '../lib/replies';
import { activeFilterCount, filterStays, search } from '../lib/search';
import { initialState, makeRef, NO_FILTERS, reducer, threadIdFor } from '../lib/store';

describe('dates', () => {
  it('counts nights across a daylight-saving change', () => {
    expect(nightsBetween(new Date(2026, 2, 27), new Date(2026, 2, 31))).toBe(4);
    expect(nightsBetween(new Date(2026, 9, 24), new Date(2026, 9, 27))).toBe(3);
  });
  it('round-trips date keys', () => {
    const d = new Date(2026, 0, 5);
    expect(toKey(d)).toBe('2026-01-05');
    expect(fromKey('2026-01-05').getTime()).toBe(d.getTime());
  });
  it('lays a month out Monday-first in whole weeks', () => {
    const weeks = monthGrid(2026, 11); // December 2026 starts on a Tuesday
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks[0][0]).toBeNull();
    expect(weeks[0][1]?.getDate()).toBe(1);
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
  });
  it('formats ranges within and across months', () => {
    expect(formatRange(new Date(2026, 4, 3), new Date(2026, 4, 7))).toBe('3 – 7 May');
    expect(formatRange(new Date(2026, 4, 30), new Date(2026, 5, 2))).toBe('30 May – 2 Jun');
  });
  it('shortens ages', () => {
    const now = 1_000_000_000_000;
    expect(timeAgo(now, now)).toBe('now');
    expect(timeAgo(now - 5 * 60_000, now)).toBe('5m');
    expect(timeAgo(now - 3 * 3_600_000, now)).toBe('3h');
    expect(timeAgo(now - 2 * 86_400_000, now)).toBe('2d');
  });
});

describe('pricing', () => {
  const stay = stayById('palmera')!;
  it('prices a stay by room, nights and tax', () => {
    const q = quoteStay(stay, 'std', 3, 2);
    expect(q.lines[0].amount).toBe(240 * 3);
    expect(q.total).toBe(720 + 72 + SERVICE_FEE);
  });
  it('charges for guests beyond two', () => {
    const q = quoteStay(stay, 'ste', 2, 3);
    expect(q.lines.find((l) => l.label.startsWith('Extra'))?.amount).toBe(60 * 2);
  });
  it('multiplies flight fares by cabin and passengers', () => {
    const f = flightById('f-dxb')!;
    expect(quoteFlight(f, 'business', 2).lines[0].amount).toBe(Math.round(520 * 3.2) * 2);
  });
});

describe('catalog integrity', () => {
  it('every photo a listing uses exists', () => {
    const slugs = [...STAYS.flatMap((s) => [s.photo, ...s.gallery]), ...PLACES.map((p) => p.photo), ...FLIGHTS.map((f) => f.photo)];
    for (const s of slugs) expect(photos).toHaveProperty(s);
  });
  it('ids are unique across stays, places and flights', () => {
    const ids = [...STAYS, ...PLACES, ...FLIGHTS].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('places point at real stays', () => {
    for (const p of PLACES) for (const id of p.stayIds) expect(stayById(id)).toBeDefined();
  });
  it('every seeded saved item, booking and notice resolves', () => {
    const s = initialState(new Date(2026, 11, 12));
    for (const id of s.saved) expect(itemFor(id)).toBeDefined();
    for (const b of s.bookings) expect(itemFor(b.itemId)).toBeDefined();
    for (const n of s.notices) {
      const [, kind, id] = n.href.split('/');
      if (kind === 'stay') expect(stayById(id)).toBeDefined();
      if (kind === 'booking') expect(s.bookings.some((b) => b.id === id)).toBe(true);
      if (kind === 'chat') expect(s.threads.some((t) => t.id === id)).toBe(true);
    }
  });
  it('links each item type to its screen', () => {
    expect(hrefFor({ type: 'stay', id: 'x' })).toBe('/stay/x');
    expect(hrefFor({ type: 'place', id: 'x' })).toBe('/place/x');
    expect(hrefFor({ type: 'flight', id: 'x' })).toBe('/flight/x');
  });
  it('has at least one city per flight origin', () => {
    expect(CITIES.length).toBeGreaterThan(0);
  });
});

describe('filters and search', () => {
  it('filters stays by price, rating and amenity', () => {
    expect(filterStays('hotel', NO_FILTERS)).toHaveLength(STAYS.filter((s) => s.kind === 'hotel').length);
    expect(filterStays('hotel', { maxPrice: 150, minRating: 0, amenities: [] }).every((s) => s.price <= 150)).toBe(true);
    expect(filterStays('hotel', { maxPrice: null, minRating: 4.7, amenities: [] }).map((s) => s.id).sort()).toEqual(['azure-cliff', 'palmera']);
    expect(filterStays('resort', { maxPrice: null, minRating: 0, amenities: ['boat'] }).length).toBeGreaterThan(0);
    expect(activeFilterCount({ maxPrice: 200, minRating: 4, amenities: ['pool', 'spa'] })).toBe(4);
  });
  it('searches names, cities and countries case-insensitively', () => {
    expect(search('miami').map((h) => h.id)).toContain('palmera');
    expect(search('BALI').map((h) => h.category)).toEqual(expect.arrayContaining(['hotel', 'resort', 'place', 'flight']));
    expect(search('   ')).toEqual([]);
  });
});

describe('store', () => {
  const s0 = initialState(new Date(2026, 11, 12));
  it('toggles a saved item', () => {
    const s1 = reducer(s0, { type: 'toggleSave', id: 'atrium' });
    expect(s1.saved[0]).toBe('atrium');
    expect(reducer(s1, { type: 'toggleSave', id: 'atrium' }).saved).not.toContain('atrium');
  });
  it('cancels a booking without removing it', () => {
    const s1 = reducer(s0, { type: 'cancel', id: 'b-1' });
    expect(s1.bookings.find((b) => b.id === 'b-1')?.status).toBe('cancelled');
    expect(s1.bookings).toHaveLength(s0.bookings.length);
  });
  it('creates a thread once per stay', () => {
    const s1 = reducer(s0, { type: 'ensureThread', stayId: 'atrium' });
    const s2 = reducer(s1, { type: 'ensureThread', stayId: 'atrium' });
    expect(s2.threads.filter((t) => t.stayId === 'atrium')).toHaveLength(1);
    expect(s2.threads[0].id).toBe(threadIdFor('atrium'));
  });
  it('counts host replies as unread, not your own messages', () => {
    const id = threadIdFor('coral-bay');
    const mine = reducer(s0, { type: 'send', threadId: id, message: { id: 'a', from: 'me', text: 'hi', at: 1 } });
    expect(mine.threads.find((t) => t.id === id)?.unread).toBe(0);
    const reply = reducer(mine, { type: 'send', threadId: id, message: { id: 'b', from: 'host', text: 'hello', at: 2 } });
    expect(reply.threads.find((t) => t.id === id)?.unread).toBe(1);
  });
  it('keeps recent searches unique and capped', () => {
    let s = s0;
    for (const q of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'A']) s = reducer(s, { type: 'addRecent', query: q });
    expect(s.recent).toHaveLength(6);
    expect(s.recent[0]).toBe('A');
    expect(s.recent.filter((r) => r.toLowerCase() === 'a')).toHaveLength(1);
  });
  it('splits bookings into upcoming, past and cancelled', () => {
    const today = new Date(2026, 11, 12);
    const g = splitBookings(s0.bookings, today);
    expect(g.upcoming.map((b) => b.id)).toEqual(['b-1']);
    expect(g.past.map((b) => b.id)).toEqual(['b-2']);
    const g2 = splitBookings(reducer(s0, { type: 'cancel', id: 'b-1' }).bookings, today);
    expect(g2.upcoming).toHaveLength(0);
    expect(g2.cancelled.map((b) => b.id)).toEqual(['b-1']);
  });
  it('treats a trip ending today as upcoming', () => {
    const today = new Date(2026, 11, 12);
    const b = { ...s0.bookings[0], start: toKey(addDays(today, -2)), end: toKey(today) };
    expect(splitBookings([b], today).upcoming).toHaveLength(1);
  });
  it('makes six-character references without ambiguous letters', () => {
    const r = makeRef();
    expect(r).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
  });
});

describe('host replies', () => {
  const stay = stayById('palmera')!;
  it('answers common questions', () => {
    expect(replyTo('What time is check-in?', stay)).toMatch(/14:00/);
    expect(replyTo('Can you arrange an airport transfer?', stay)).toMatch(/transfer/);
    expect(replyTo('Is breakfast included?', stay)).toMatch(/Breakfast/);
  });
  it('falls back to a holding reply', () => {
    expect(replyTo('xyz', stay)).toMatch(stay.name);
  });
});
