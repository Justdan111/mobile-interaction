import { FLIGHTS, PLACES, placeLine, STAYS, type Category, type Stay } from '../data/catalog';
import type { Filters } from './store';

/** Stays of one kind that pass the filter sheet. */
export function filterStays(kind: 'hotel' | 'resort', f: Filters): Stay[] {
  return STAYS.filter(
    (s) =>
      s.kind === kind &&
      (f.maxPrice == null || s.price <= f.maxPrice) &&
      s.rating >= f.minRating &&
      f.amenities.every((a) => s.offers.some((o) => o.icon === a))
  );
}

export function activeFilterCount(f: Filters) {
  return (f.maxPrice != null ? 1 : 0) + (f.minRating > 0 ? 1 : 0) + f.amenities.length;
}

export type Hit = { id: string; category: Category; title: string; subtitle: string };

/** Case-insensitive match on names, cities and countries across the catalog. */
export function search(query: string): Hit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const has = (...fields: string[]) => fields.some((f) => f.toLowerCase().includes(q));
  return [
    ...STAYS.filter((s) => has(s.name, s.city, s.country)).map((s) => ({
      id: s.id,
      category: s.kind,
      title: s.name,
      subtitle: placeLine(s),
    })),
    ...PLACES.filter((p) => has(p.name, p.country)).map((p) => ({ id: p.id, category: 'place' as const, title: p.name, subtitle: p.country })),
    ...FLIGHTS.filter((f) => has(f.to.city, f.to.code, f.carrier)).map((f) => ({
      id: f.id,
      category: 'flight' as const,
      title: `Flight to ${f.to.city}`,
      subtitle: `${f.carrier} · ${f.number}`,
    })),
  ];
}
