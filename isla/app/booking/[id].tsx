import React from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Stagger } from '../../components/motion';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bookingPhoto, bookingTitle, bookingWhen, StatusTag } from '../../components/cards/BookingCard';
import { Header } from '../../components/ui/Header';
import { Icon, type IconName } from '../../components/ui/icons';
import { Empty, GUTTER, Panel, Photo, PrimaryButton, T } from '../../components/ui/kit';
import { Press } from '../../components/ui/Press';
import { flightById, placeLine, stayById } from '../../data/catalog';
import { fromKey, nightsBetween, startOfDay } from '../../lib/dates';
import { money } from '../../lib/pricing';
import { useStore } from '../../lib/store';
import { C } from '../../theme/colors';

function Action({ icon, label, onPress, color = C.ink }: { icon: IconName; label: string; onPress: () => void; color?: string }) {
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14 }}>
      <Icon name={icon} color={color} size={21} />
      <T size={16} color={color} style={{ marginLeft: 12, flex: 1 }}>{label}</T>
      <Icon name="chevronRight" color={C.muted} size={18} />
    </Press>
  );
}

export default function BookingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const insets = useSafeAreaInsets();
  const b = store.bookings.find((x) => x.id === id);

  if (!b) {
    return (
      <View style={{ flex: 1, backgroundColor: C.page }}>
        <Header title="Booking" />
        <Empty icon="calendar" title="Booking not found" body="It may have been removed." action="All bookings" onAction={() => router.replace('/bookings')} />
      </View>
    );
  }

  const today = startOfDay(new Date());
  const startDate = fromKey(b.start);
  const past = fromKey(b.end ?? b.start) < today;
  const daysAway = nightsBetween(today, startDate);
  const canCancel = b.status === 'confirmed' && !past;
  const stay = b.type === 'stay' ? stayById(b.itemId) : undefined;
  const flight = b.type === 'flight' ? flightById(b.itemId) : undefined;

  const cancel = () =>
    Alert.alert('Cancel this booking?', daysAway >= 2 ? `You’ll get a full refund of ${money(b.total)}.` : 'This is within 48 hours of your trip, so it can’t be refunded.', [
      { text: 'Keep booking', style: 'cancel' },
      { text: 'Cancel booking', style: 'destructive', onPress: () => store.cancel(b.id) },
    ]);

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <Header title="Booking" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: insets.bottom + 110, gap: 12 }}>
        <Stagger>
        <Photo slug={bookingPhoto(b)} style={{ height: 200, borderRadius: 22 }} />
        <Panel>
          <StatusTag booking={b} past={past} />
          <T size={21} weight="medium" color={C.ink} style={{ marginTop: 8 }}>{bookingTitle(b)}</T>
          <T size={14} color={C.muted}>{stay ? placeLine(stay) : flight ? `${flight.carrier} · ${flight.number}` : ''}</T>
          {canCancel && daysAway > 0 ? (
            <View style={{ marginTop: 12, padding: 12, borderRadius: 14, backgroundColor: C.mist, flexDirection: 'row', alignItems: 'center' }}>
              <Icon name="clock" color={C.brandText} size={18} />
              <T size={14} weight="medium" color={C.brandText} style={{ marginLeft: 8 }}>
                {daysAway === 1 ? 'Tomorrow' : `In ${daysAway} days`}
              </T>
            </View>
          ) : null}
        </Panel>
        <Panel>
          {[
            ['When', bookingWhen(b)],
            [b.type === 'stay' ? 'Room' : 'Cabin', b.option],
            [b.type === 'stay' ? 'Guests' : 'Passengers', String(b.guests)],
            ['Reference', b.ref],
            ['Total paid', money(b.total)],
          ].map(([k, v]) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
              <T size={15} color={C.muted}>{k}</T>
              <T size={15} weight="medium" color={C.ink}>{v}</T>
            </View>
          ))}
        </Panel>
        <Panel style={{ paddingVertical: 4 }}>
          {stay ? <Action icon="chat" label="Message the hotel" onPress={() => router.push(`/chat/${store.threadFor(stay.id)}`)} /> : null}
          <Action icon="compass" label={stay ? 'View the stay' : 'View the flight'} onPress={() => router.push(stay ? `/stay/${stay.id}` : `/flight/${b.itemId}`)} />
          {canCancel ? <Action icon="trash" label="Cancel booking" color={C.danger} onPress={cancel} /> : null}
        </Panel>
        </Stagger>
      </ScrollView>
      {past || b.status === 'cancelled' ? (
        <View style={{ position: 'absolute', left: GUTTER, right: GUTTER, bottom: Math.max(insets.bottom, 12) }}>
          <PrimaryButton label="Book again" onPress={() => router.push(`/book/${b.itemId}`)} />
        </View>
      ) : null}
    </View>
  );
}
