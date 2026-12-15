import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import { router } from 'expo-router';
import { cityById, CITIES, FLIGHTS, PLACES, type Category } from '../../data/catalog';
import { activeFilterCount, filterStays } from '../../lib/search';
import { NO_FILTERS, useStore } from '../../lib/store';
import { FlightCard } from '../cards/FlightCard';
import { PhotoCard } from '../cards/PhotoCard';
import { rise } from '../motion';
import { Empty, GUTTER } from '../ui/kit';

/** The cards under the category chips. Stays obey the filter sheet. */
export function CategoryFeed({ category }: { category: Category }) {
  const { width } = useWindowDimensions();
  const store = useStore();
  const cardH = Math.round((width - GUTTER * 2) * 0.95);
  const from = cityById(store.cityId) ?? CITIES[0];

  let cards: React.ReactNode[] = [];
  if (category === 'hotel' || category === 'resort') {
    const stays = filterStays(category, store.filters);
    if (!stays.length) {
      return (
        <Empty
          icon="sliders"
          title="No stays match"
          body={`None of our ${category}s fit your ${activeFilterCount(store.filters)} filters. Try widening them.`}
          action="Clear filters"
          onAction={() => store.setFilters(NO_FILTERS)}
        />
      );
    }
    cards = stays.map((s) => (
      <PhotoCard
        key={s.id}
        photo={s.photo}
        rating={s.rating}
        location={s.city}
        title={s.name}
        height={cardH}
        saved={store.saved.includes(s.id)}
        onToggleSave={() => store.toggleSave(s.id)}
        onPress={() => router.push(`/stay/${s.id}`)}
        onArrow={() => router.push(`/stay/${s.id}`)}
        arrowLabel={`Open ${s.name}`}
      />
    ));
  } else if (category === 'place') {
    cards = PLACES.map((p) => (
      <PhotoCard
        key={p.id}
        photo={p.photo}
        rating={p.rating}
        location={p.country}
        title={p.name}
        height={cardH}
        saved={store.saved.includes(p.id)}
        onToggleSave={() => store.toggleSave(p.id)}
        onPress={() => router.push(`/place/${p.id}`)}
        onArrow={() => router.push(`/place/${p.id}`)}
        arrowLabel={`Open ${p.name}`}
      />
    ));
  } else {
    cards = FLIGHTS.map((f) => (
      <FlightCard
        key={f.id}
        flight={f}
        from={from}
        saved={store.saved.includes(f.id)}
        onToggleSave={() => store.toggleSave(f.id)}
        onPress={() => router.push(`/flight/${f.id}`)}
      />
    ));
  }
  // Keyed by category, so switching chips re-deals the cards with a staggered rise.
  return (
    <View style={{ paddingHorizontal: GUTTER, gap: 16 }}>
      {cards.map((card, i) => (
        <Animated.View key={`${category}-${React.isValidElement(card) ? card.key : i}`} entering={rise(i)}>
          {card}
        </Animated.View>
      ))}
    </View>
  );
}
