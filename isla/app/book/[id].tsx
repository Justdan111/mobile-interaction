import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calendar } from '../../components/booking/Calendar';
import { Choice, PAYMENT_METHODS, QuoteLines, Stepper } from '../../components/booking/parts';
import { FlightRoute } from '../../components/cards/FlightCard';
import { Header } from '../../components/ui/Header';
import { Empty, GUTTER, Panel, Photo, PrimaryButton, T } from '../../components/ui/kit';
import { CABINS, cityById, CITIES, flightById, placeLine, stayById } from '../../data/catalog';
import { addDays, formatDay, formatRange, nightsBetween, startOfDay, toKey } from '../../lib/dates';
import { money, quoteFlight, quoteStay } from '../../lib/pricing';
import { useStore } from '../../lib/store';
import { C } from '../../theme/colors';

/** How long Confirm shows its spinner before the booking lands. */
const PROCESSING_MS = 900;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Panel style={{ marginHorizontal: GUTTER, marginBottom: 12 }}>
      <T size={17} weight="medium" color={C.ink} style={{ marginBottom: 12 }}>{title}</T>
      {children}
    </Panel>
  );
}

/** Booking form for a stay (dates, guests, room) or a flight (date, passengers, cabin). */
export default function Book() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const insets = useSafeAreaInsets();
  const today = useMemo(() => startOfDay(new Date()), []);
  const stay = stayById(id);
  const flight = flightById(id);

  const [start, setStart] = useState<Date | null>(addDays(today, 14));
  const [end, setEnd] = useState<Date | null>(addDays(today, 17));
  const [guests, setGuests] = useState(2);
  const [roomId, setRoomId] = useState(stay?.rooms[0].id ?? '');
  const [cabinId, setCabinId] = useState<string>(CABINS[0].id);
  const [pay, setPay] = useState(PAYMENT_METHODS[0].id);
  const [paying, setPaying] = useState(false);

  if (!stay && !flight) {
    return (
      <View style={{ flex: 1, backgroundColor: C.page }}>
        <Header title="Book" />
        <Empty icon="compass" title="Nothing to book" body="This listing is no longer available." action="Back to home" onAction={() => router.replace('/home')} />
      </View>
    );
  }

  const from = cityById(store.cityId) ?? CITIES[0];
  const nights = start && end ? nightsBetween(start, end) : 0;
  const quote = stay ? (nights > 0 ? quoteStay(stay, roomId, nights, guests) : null) : start ? quoteFlight(flight!, cabinId, guests) : null;
  const ready = !!quote;
  const room = stay?.rooms.find((r) => r.id === roomId);
  const maxGuests = stay ? (room?.sleeps ?? 2) + 1 : 6;

  const confirm = () => {
    if (!quote || !start || paying) return;
    setPaying(true);
    // A short beat for the payment to "go through" before the confirmation.
    setTimeout(() => {
    const booking = store.book({
      itemId: id,
      type: stay ? 'stay' : 'flight',
      start: toKey(start),
      end: stay && end ? toKey(end) : undefined,
      guests,
      option: stay ? room!.name : CABINS.find((c) => c.id === cabinId)!.name,
      total: quote.total,
    });
    router.replace(`/booking/confirmed?id=${booking.id}`);
    }, PROCESSING_MS);
  };

  const dateLabel = stay
    ? start && end
      ? `${formatRange(start, end)} · ${nights} ${nights === 1 ? 'night' : 'nights'}`
      : start
        ? 'Now pick your check-out date'
        : 'Pick your check-in date'
    : start
      ? formatDay(start)
      : 'Pick a departure date';

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <Header title={stay ? 'Book your stay' : 'Book your flight'} />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <Panel style={{ marginHorizontal: GUTTER, marginBottom: 12, flexDirection: 'row', alignItems: 'center' }}>
          <Photo slug={stay ? stay.photo : flight!.photo} style={{ width: 64, height: 64, borderRadius: 16 }} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <T size={17} weight="medium" color={C.ink} numberOfLines={1}>{stay ? stay.name : `${from.city} to ${flight!.to.city}`}</T>
            <T size={14} color={C.muted}>{stay ? placeLine(stay) : `${flight!.carrier} · ${flight!.number}`}</T>
          </View>
        </Panel>

        {flight ? (
          <Panel style={{ marginHorizontal: GUTTER, marginBottom: 12 }}>
            <FlightRoute flight={flight} from={from} />
          </Panel>
        ) : null}

        <Section title={stay ? 'Dates' : 'Departure'}>
          <T size={14} weight="medium" color={ready || !stay ? C.brandText : C.body} style={{ marginBottom: 12 }}>{dateLabel}</T>
          {stay ? (
            <Calendar mode="range" start={start} end={end} today={today} onChange={(a, b) => { setStart(a); setEnd(b); }} />
          ) : (
            <Calendar mode="single" start={start} today={today} onChange={(a) => setStart(a)} />
          )}
        </Section>

        <Section title={stay ? 'Who’s coming' : 'Travellers'}>
          <Stepper
            label={stay ? 'Guests' : 'Passengers'}
            hint={stay ? `This room sleeps ${room?.sleeps}` : 'Adults and children over 2'}
            value={guests}
            min={1}
            max={maxGuests}
            onChange={setGuests}
          />
        </Section>

        <Section title={stay ? 'Room' : 'Cabin'}>
          <View style={{ gap: 10 }}>
            {stay
              ? stay.rooms.map((r) => (
                  <Choice
                    key={r.id}
                    title={r.name}
                    detail={`Sleeps ${r.sleeps}`}
                    right={`${money(stay.price + r.extra)}/night`}
                    selected={r.id === roomId}
                    onPress={() => {
                      setRoomId(r.id);
                      setGuests((g) => Math.min(g, r.sleeps + 1));
                    }}
                  />
                ))
              : CABINS.map((c) => (
                  <Choice key={c.id} title={c.name} right={money(Math.round(flight!.price * c.multiplier))} selected={c.id === cabinId} onPress={() => setCabinId(c.id)} />
                ))}
          </View>
        </Section>

        <Section title="Payment">
          <View style={{ gap: 10 }}>
            {PAYMENT_METHODS.map((m) => (
              <Choice key={m.id} icon={m.icon} title={m.title} detail={m.detail} selected={pay === m.id} onPress={() => setPay(m.id)} />
            ))}
          </View>
        </Section>

        {quote ? (
          <Section title="Price details">
            <QuoteLines quote={quote} />
          </Section>
        ) : null}
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.page, paddingHorizontal: GUTTER, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 12), borderTopWidth: 1, borderColor: '#E4E4E4' }}>
        <PrimaryButton label={quote ? `Confirm · ${money(quote.total)}` : stay ? 'Select your dates' : 'Select a date'} onPress={confirm} disabled={!ready} loading={paying} />
      </View>
    </View>
  );
}
