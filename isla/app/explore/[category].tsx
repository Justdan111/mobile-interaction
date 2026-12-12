import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { rise } from '../../components/motion';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlightCard } from '../../components/cards/FlightCard';
import { HeartButton } from '../../components/cards/PhotoCard';
import { Header } from '../../components/ui/Header';
import { Icon } from '../../components/ui/icons';
import { Empty, GUTTER, Photo, T } from '../../components/ui/kit';
import { Press } from '../../components/ui/Press';
import { CATEGORIES, cityById, CITIES, FLIGHTS, PLACES, placeLine, type Category } from '../../data/catalog';
import { money } from '../../lib/pricing';
import { filterStays } from '../../lib/search';
import { NO_FILTERS, useStore } from '../../lib/store';
import { C } from '../../theme/colors';

type Sort = 'recommended' | 'price' | 'rating';
const SORTS: { id: Sort; label: string }[] = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'price', label: 'Lowest price' },
  { id: 'rating', label: 'Top rated' },
];

type Row = { id: string; href: string; photo: (typeof PLACES)[number]['photo']; title: string; subtitle: string; rating: number; price?: number };

/** "See all": every item in a category as compact rows, sortable. */
export default function Explore() {
  const { category: raw } = useLocalSearchParams<{ category: string }>();
  const category = (CATEGORIES.some((c) => c.id === raw) ? raw : 'hotel') as Category;
  const meta = CATEGORIES.find((c) => c.id === category)!;
  const store = useStore();
  const insets = useSafeAreaInsets();
  const [sort, setSort] = useState<Sort>('recommended');
  const from = cityById(store.cityId) ?? CITIES[0];

  let rows: Row[] = [];
  if (category === 'hotel' || category === 'resort') {
    rows = filterStays(category, store.filters).map((s) => ({ id: s.id, href: `/stay/${s.id}`, photo: s.photo, title: s.name, subtitle: placeLine(s), rating: s.rating, price: s.price }));
  } else if (category === 'place') {
    rows = PLACES.map((p) => ({ id: p.id, href: `/place/${p.id}`, photo: p.photo, title: p.name, subtitle: p.country, rating: p.rating }));
  }
  if (sort === 'price') rows = [...rows].sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
  if (sort === 'rating') rows = [...rows].sort((a, b) => b.rating - a.rating);
  const flights = sort === 'price' ? [...FLIGHTS].sort((a, b) => a.price - b.price) : FLIGHTS;
  const sorts = category === 'place' ? SORTS.filter((s) => s.id !== 'price') : SORTS;

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <Header title={meta.heading} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: GUTTER, gap: 8, paddingBottom: 12 }}>
        {(category === 'flight' ? SORTS.filter((s) => s.id !== 'rating') : sorts).map((s) => (
          <Press
            key={s.id}
            onPress={() => setSort(s.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: sort === s.id }}
            style={{ paddingHorizontal: 16, height: 38, borderRadius: 19, justifyContent: 'center', backgroundColor: sort === s.id ? C.ink : C.card }}
          >
            <T size={14} weight="medium" color={sort === s.id ? C.white : C.ink}>{s.label}</T>
          </Press>
        ))}
      </ScrollView>
      <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: insets.bottom + 24, gap: 12 }} showsVerticalScrollIndicator={false}>
        {category === 'flight'
          ? flights.map((f, i) => (
              <Animated.View key={f.id} entering={rise(i)} layout={LinearTransition.springify().damping(18)}>
              <FlightCard flight={f} from={from} saved={store.saved.includes(f.id)} onToggleSave={() => store.toggleSave(f.id)} onPress={() => router.push(`/flight/${f.id}`)} />
              </Animated.View>
            ))
          : rows.length === 0
            ? <Empty icon="sliders" title="No matches" body="Your filters hide everything in this list." action="Clear filters" onAction={() => store.setFilters(NO_FILTERS)} />
            : rows.map((r, i) => (
                <Animated.View key={r.id} entering={rise(i)} layout={LinearTransition.springify().damping(18)}>
                <Press onPress={() => router.push(r.href as never)} accessibilityRole="button" accessibilityLabel={`${r.title}, ${r.subtitle}`} style={{ flexDirection: 'row', backgroundColor: C.card, borderRadius: 22, padding: 10 }}>
                  <Photo slug={r.photo} style={{ width: 104, height: 104, borderRadius: 16 }} />
                  <View style={{ flex: 1, marginLeft: 12, paddingVertical: 4, justifyContent: 'space-between' }}>
                    <View>
                      <T size={16} weight="medium" color={C.ink} numberOfLines={2}>{r.title}</T>
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
                        <Icon name="pin" color={C.muted} size={14} />
                        <T size={13} color={C.muted} style={{ marginLeft: 4 }} numberOfLines={1}>{r.subtitle}</T>
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Icon name="star" color={C.star} fill={C.star} size={15} strokeWidth={1.2} />
                      <T size={14} weight="medium" color={C.ink} style={{ marginLeft: 4, flex: 1 }}>{r.rating.toFixed(1)}</T>
                      {r.price ? (
                        <T size={15} weight="semibold" color={C.ink}>
                          {money(r.price)}
                          <T size={12} color={C.muted}> /night</T>
                        </T>
                      ) : null}
                    </View>
                  </View>
                  <View style={{ position: 'absolute', top: 16, left: 16 }}>
                    <HeartButton saved={store.saved.includes(r.id)} onToggle={() => store.toggleSave(r.id)} size={30} />
                  </View>
                </Press>
                </Animated.View>
              ))}
      </ScrollView>
    </View>
  );
}
