import React from 'react';
import { View } from 'react-native';
import { flightById, stayById } from '../../data/catalog';
import { formatDay, formatRange, fromKey } from '../../lib/dates';
import { money } from '../../lib/pricing';
import type { Booking } from '../../lib/store';
import { C } from '../../theme/colors';
import { Icon } from '../ui/icons';
import { Photo, T } from '../ui/kit';
import { Press } from '../ui/Press';

export function bookingTitle(b: Booking) {
  if (b.type === 'stay') return stayById(b.itemId)?.name ?? 'Stay';
  const f = flightById(b.itemId);
  return f ? `Flight to ${f.to.city}` : 'Flight';
}

export function bookingWhen(b: Booking) {
  return b.end ? formatRange(fromKey(b.start), fromKey(b.end)) : formatDay(fromKey(b.start));
}

export function bookingPhoto(b: Booking) {
  return (b.type === 'stay' ? stayById(b.itemId)?.photo : flightById(b.itemId)?.photo) ?? 'hero-island';
}

export function StatusTag({ booking, past }: { booking: Booking; past: boolean }) {
  const [label, fg, bg] =
    booking.status === 'cancelled' ? ['Cancelled', C.danger, '#FBE9E8'] : past ? ['Completed', C.body, '#EFEFEF'] : ['Confirmed', C.success, '#E5F4EC'];
  return (
    <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, height: 24, borderRadius: 12, backgroundColor: bg, justifyContent: 'center' }}>
      <T size={12} weight="semibold" color={fg}>{label}</T>
    </View>
  );
}

export function BookingCard({ booking, past, onPress }: { booking: Booking; past: boolean; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={`${bookingTitle(booking)}, ${bookingWhen(booking)}`} pressedStyle={{ transform: [{ scale: 0.985 }] }}>
      <View style={{ backgroundColor: C.card, borderRadius: 22, padding: 12, flexDirection: 'row', alignItems: 'center' }}>
        <Photo slug={bookingPhoto(booking)} style={{ width: 84, height: 84, borderRadius: 16 }} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <StatusTag booking={booking} past={past} />
          <T size={16} weight="medium" color={C.ink} numberOfLines={1} style={{ marginTop: 6 }}>{bookingTitle(booking)}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
            <Icon name="calendar" color={C.muted} size={14} />
            <T size={13} color={C.muted} style={{ marginLeft: 5 }}>{bookingWhen(booking)} · {money(booking.total)}</T>
          </View>
        </View>
        <Icon name="chevronRight" color={C.muted} size={20} />
      </View>
    </Press>
  );
}
