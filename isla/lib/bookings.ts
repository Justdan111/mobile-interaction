import { fromKey } from './dates';
import type { Booking } from './store';

/** A trip is past once its last day is before today; cancelled trips stand apart. */
export function splitBookings(bookings: Booking[], today: Date) {
  const isPast = (b: Booking) => fromKey(b.end ?? b.start) < today;
  return {
    upcoming: bookings.filter((b) => b.status === 'confirmed' && !isPast(b)).sort((a, b) => a.start.localeCompare(b.start)),
    past: bookings.filter((b) => b.status === 'confirmed' && isPast(b)).sort((a, b) => b.start.localeCompare(a.start)),
    cancelled: bookings.filter((b) => b.status === 'cancelled'),
  };
}
