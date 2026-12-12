import React from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Stagger } from '../../components/motion';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PhotoCard } from '../../components/cards/PhotoCard';
import { Header } from '../../components/ui/Header';
import { Icon } from '../../components/ui/icons';
import { Empty, GUTTER, Panel, Photo, PrimaryButton, T } from '../../components/ui/kit';
import { Press } from '../../components/ui/Press';
import { FLIGHTS, placeById, stayById, type Stay } from '../../data/catalog';
import { money } from '../../lib/pricing';
import { useStore } from '../../lib/store';
import { C } from '../../theme/colors';

export default function PlaceDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const place = placeById(id);
  const store = useStore();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  if (!place) {
    return (
      <View style={{ flex: 1, backgroundColor: C.page }}>
        <Header title="Place" />
        <Empty icon="compass" title="Place not found" body="Try searching for it instead." action="Search" onAction={() => router.replace('/search')} />
      </View>
    );
  }

  const stays = place.stayIds.map(stayById).filter((s): s is Stay => !!s);
  const flight = FLIGHTS.find((f) => f.to.code === place.airport);

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <Header title="Place" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: (flight ? 100 : 24) + insets.bottom, gap: 14 }} showsVerticalScrollIndicator={false}>
        <Stagger>
        <PhotoCard
          photo={place.photo}
          rating={place.rating}
          location={place.country}
          title={place.name}
          height={Math.round((width - GUTTER * 2) * 1.05)}
          saved={store.saved.includes(place.id)}
          onToggleSave={() => store.toggleSave(place.id)}
        />
        <Panel>
          <T size={16} color={C.body} style={{ lineHeight: 23 }}>{place.blurb}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
            <Icon name="calendar" color={C.brandText} size={18} />
            <T size={14} weight="medium" color={C.brandText} style={{ marginLeft: 8 }}>Best time to visit: {place.bestTime}</T>
          </View>
        </Panel>

        <T size={20} weight="medium" color={C.ink} style={{ marginTop: 6 }}>Where to stay</T>
        {stays.length ? (
          stays.map((s) => (
            <Press key={s.id} onPress={() => router.push(`/stay/${s.id}`)} accessibilityRole="button" accessibilityLabel={`${s.name}, ${money(s.price)} a night`} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 22, padding: 12 }}>
              <Photo slug={s.photo} style={{ width: 76, height: 76, borderRadius: 16 }} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <T size={16} weight="medium" color={C.ink} numberOfLines={1}>{s.name}</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
                  <Icon name="star" color={C.star} fill={C.star} size={14} strokeWidth={1.2} />
                  <T size={13} color={C.body} style={{ marginLeft: 4 }}>{s.rating.toFixed(1)} · {money(s.price)} / night</T>
                </View>
              </View>
              <Icon name="chevronRight" color={C.muted} size={20} />
            </Press>
          ))
        ) : (
          <Panel>
            <T size={15} color={C.body}>We don’t list stays here yet. Save this place and we’ll let you know when we do.</T>
          </Panel>
        )}
        </Stagger>
      </ScrollView>
      {flight ? (
        <View style={{ position: 'absolute', left: GUTTER, right: GUTTER, bottom: Math.max(insets.bottom, 12) }}>
          <PrimaryButton label={`Flights from ${money(flight.price)}`} onPress={() => router.push(`/flight/${flight.id}`)} />
        </View>
      ) : null}
    </View>
  );
}
