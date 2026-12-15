import React from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Stagger } from '../../components/motion';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlightRoute } from '../../components/cards/FlightCard';
import { HeartButton } from '../../components/cards/PhotoCard';
import { Header } from '../../components/ui/Header';
import { Icon, type IconName } from '../../components/ui/icons';
import { Empty, GUTTER, Panel, Photo, PrimaryButton, Scrim, T } from '../../components/ui/kit';
import { CABINS, cityById, CITIES, flightById } from '../../data/catalog';
import { money } from '../../lib/pricing';
import { useStore } from '../../lib/store';
import { C } from '../../theme/colors';

export default function FlightDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const flight = flightById(id);
  const store = useStore();
  const insets = useSafeAreaInsets();

  if (!flight) {
    return (
      <View style={{ flex: 1, backgroundColor: C.page }}>
        <Header title="Flight" />
        <Empty icon="plane" title="Flight not found" body="It may no longer be on sale." action="Back to home" onAction={() => router.replace('/home')} />
      </View>
    );
  }

  const from = cityById(store.cityId) ?? CITIES[0];
  const perks: { icon: IconName; text: string }[] = [
    { icon: 'bed', text: '1 cabin bag and 1 checked bag (23 kg)' },
    { icon: 'dinner', text: 'Meals and drinks included' },
    { icon: 'wifi', text: 'Wi-Fi on board' },
    { icon: 'shield', text: 'Free changes up to 24 hours before departure' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <Header title="Flight" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 100 + insets.bottom, gap: 12 }} showsVerticalScrollIndicator={false}>
        <Stagger>
        <Photo slug={flight.photo} style={{ height: 220, borderRadius: 22 }}>
          <Scrim slug={flight.photo} />
          <View style={{ position: 'absolute', top: 14, right: 14 }}>
            <HeartButton saved={store.saved.includes(flight.id)} onToggle={() => store.toggleSave(flight.id)} />
          </View>
          <View style={{ position: 'absolute', left: 16, bottom: 16 }}>
            <T size={14} color={C.white}>{flight.carrier} · {flight.number}</T>
            <T size={22} weight="medium" color={C.white}>{from.city} to {flight.to.city}</T>
          </View>
        </Photo>
        <Panel>
          <FlightRoute flight={flight} from={from} />
        </Panel>
        <Panel>
          <T size={17} weight="medium" color={C.ink} style={{ marginBottom: 10 }}>Fares</T>
          {CABINS.map((c, i) => (
            <View key={c.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderColor: '#F0F0F0' }}>
              <T size={15} color={C.body}>{c.name}</T>
              <T size={15} weight="semibold" color={C.ink}>{money(Math.round(flight.price * c.multiplier))}</T>
            </View>
          ))}
        </Panel>
        <Panel>
          <T size={17} weight="medium" color={C.ink} style={{ marginBottom: 6 }}>Included</T>
          {perks.map((p) => (
            <View key={p.text} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 7 }}>
              <Icon name={p.icon} color={C.body} size={19} />
              <T size={15} color={C.body} style={{ marginLeft: 10, flex: 1 }}>{p.text}</T>
            </View>
          ))}
        </Panel>
        </Stagger>
      </ScrollView>
      <View style={{ position: 'absolute', left: GUTTER, right: GUTTER, bottom: Math.max(insets.bottom, 12) }}>
        <PrimaryButton label={`Book from ${money(flight.price)}`} onPress={() => router.push(`/book/${flight.id}`)} />
      </View>
    </View>
  );
}
