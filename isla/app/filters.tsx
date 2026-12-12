import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../components/ui/icons';
import { GUTTER, Panel, PrimaryButton, SoftButton, T } from '../components/ui/kit';
import { Press } from '../components/ui/Press';
import type { OfferIcon } from '../data/catalog';
import { filterStays } from '../lib/search';
import { NO_FILTERS, useStore, type Filters } from '../lib/store';
import { C } from '../theme/colors';

const PRICES: (number | null)[] = [null, 150, 250, 400, 700];
const RATINGS = [0, 4, 4.5, 4.7];
const AMENITIES: { id: OfferIcon; label: string }[] = [
  { id: 'pool', label: 'Pool' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'spa', label: 'Spa' },
  { id: 'gym', label: 'Gym' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'parking', label: 'Parking' },
  { id: 'ac', label: 'AC' },
];

function Pill({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={label} style={{ paddingHorizontal: 16, height: 40, borderRadius: 20, justifyContent: 'center', backgroundColor: on ? C.brand : '#F2F2F2' }}>
      <T size={14} weight="medium" color={on ? C.onBrand : C.ink}>{label}</T>
    </Press>
  );
}

/** Filters for hotels and resorts. Applied on "Show", discarded on close. */
export default function FiltersScreen() {
  const store = useStore();
  const insets = useSafeAreaInsets();
  const [f, setF] = useState<Filters>(store.filters);
  const count = filterStays('hotel', f).length + filterStays('resort', f).length;

  const toggle = (a: OfferIcon) => setF((p) => ({ ...p, amenities: p.amenities.includes(a) ? p.amenities.filter((x) => x !== a) : [...p.amenities, a] }));

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: GUTTER, paddingTop: 18 }}>
        <SoftButton icon="close" label="Close" onPress={() => router.back()} />
        <T size={20} weight="medium" color={C.ink} style={{ flex: 1, textAlign: 'center' }} accessibilityRole="header">Filters</T>
        <Press onPress={() => setF(NO_FILTERS)} accessibilityRole="button" hitSlop={10} style={{ width: 46, alignItems: 'flex-end' }}>
          <T size={15} weight="medium" color={C.brandText}>Reset</T>
        </Press>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 120, gap: 12 }}>
        <Panel>
          <T size={17} weight="medium" color={C.ink} style={{ marginBottom: 4 }}>Price per night</T>
          <T size={13} color={C.muted} style={{ marginBottom: 12 }}>Maximum, before taxes</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {PRICES.map((p) => (
              <Pill key={String(p)} label={p == null ? 'Any' : `Up to $${p}`} on={f.maxPrice === p} onPress={() => setF((x) => ({ ...x, maxPrice: p }))} />
            ))}
          </View>
        </Panel>
        <Panel>
          <T size={17} weight="medium" color={C.ink} style={{ marginBottom: 12 }}>Guest rating</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {RATINGS.map((r) => (
              <Pill key={r} label={r ? `${r.toFixed(1)}+` : 'Any'} on={f.minRating === r} onPress={() => setF((x) => ({ ...x, minRating: r }))} />
            ))}
          </View>
        </Panel>
        <Panel>
          <T size={17} weight="medium" color={C.ink} style={{ marginBottom: 6 }}>Amenities</T>
          {AMENITIES.map((a, i) => {
            const on = f.amenities.includes(a.id);
            return (
              <Press key={a.id} onPress={() => toggle(a.id)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={a.label} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderColor: '#F0F0F0' }}>
                <Icon name={a.id} color={C.ink} size={20} />
                <T size={16} color={C.ink} style={{ flex: 1, marginLeft: 12 }}>{a.label}</T>
                <View style={{ width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: on ? C.brand : C.line, backgroundColor: on ? C.brand : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                  {on ? <Icon name="check" color={C.onBrand} size={16} strokeWidth={2.6} /> : null}
                </View>
              </Press>
            );
          })}
        </Panel>
      </ScrollView>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: GUTTER, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 16), backgroundColor: C.page }}>
        <PrimaryButton
          label={count ? `Show ${count} ${count === 1 ? 'stay' : 'stays'}` : 'No stays match'}
          disabled={!count}
          onPress={() => {
            store.setFilters(f);
            router.back();
          }}
        />
      </View>
    </View>
  );
}
