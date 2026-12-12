import { CABINS, type Flight, type Stay } from '../data/catalog';

/** Taxes and service fee as a share of the subtotal. */
export const TAX_RATE = 0.1;
export const SERVICE_FEE = 12;

export type Quote = { lines: { label: string; amount: number }[]; total: number };

function finish(lines: Quote['lines']): Quote {
  const subtotal = lines.reduce((sum, l) => sum + l.amount, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const all = [...lines, { label: 'Taxes', amount: tax }, { label: 'Service fee', amount: SERVICE_FEE }];
  return { lines: all, total: subtotal + tax + SERVICE_FEE };
}

export function quoteStay(stay: Stay, roomId: string, nights: number, guests: number): Quote {
  const room = stay.rooms.find((r) => r.id === roomId) ?? stay.rooms[0];
  const rate = stay.price + room.extra;
  // Each guest beyond two adds a quarter of the base rate per night.
  const extraGuests = Math.max(0, guests - 2);
  const lines = [{ label: `$${rate} × ${nights} ${nights === 1 ? 'night' : 'nights'}`, amount: rate * nights }];
  if (extraGuests) lines.push({ label: `Extra ${extraGuests === 1 ? 'guest' : 'guests'}`, amount: Math.round(stay.price * 0.25) * extraGuests * nights });
  return finish(lines);
}

export function quoteFlight(flight: Flight, cabinId: string, passengers: number): Quote {
  const cabin = CABINS.find((c) => c.id === cabinId) ?? CABINS[0];
  const fare = Math.round(flight.price * cabin.multiplier);
  return finish([{ label: `$${fare} × ${passengers} ${passengers === 1 ? 'passenger' : 'passengers'}`, amount: fare * passengers }]);
}

export function money(n: number) {
  return `$${n.toLocaleString('en-US')}`;
}
