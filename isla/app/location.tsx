import React from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Icon } from '../components/ui/icons';
import { GUTTER, SoftButton, T } from '../components/ui/kit';
import { Press } from '../components/ui/Press';
import { CITIES } from '../data/catalog';
import { useStore } from '../lib/store';
import { C } from '../theme/colors';

/** Where the traveller is starting from. Flights depart from this city's airport. */
export default function Location() {
  const store = useStore();
  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: GUTTER, paddingTop: 18 }}>
        <SoftButton icon="close" label="Close" onPress={() => router.back()} />
        <T size={20} weight="medium" color={C.ink} style={{ flex: 1, textAlign: 'center', marginRight: 46 }} accessibilityRole="header">Your location</T>
      </View>
      <T size={14} color={C.muted} style={{ paddingHorizontal: GUTTER, marginBottom: 12 }}>Flights will depart from the city you choose.</T>
      <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 40 }}>
        <View style={{ backgroundColor: C.card, borderRadius: 22, overflow: 'hidden' }}>
          {CITIES.map((c, i) => {
            const on = c.id === store.cityId;
            return (
              <Press
                key={c.id}
                onPress={() => {
                  store.setCity(c.id);
                  router.back();
                }}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${c.city}, ${c.country}`}
                style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderTopWidth: i ? 1 : 0, borderColor: '#F0F0F0' }}
              >
                <Icon name="pin" color={on ? C.brandText : C.muted} size={20} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <T size={16} weight={on ? 'semibold' : 'regular'} color={C.ink}>{c.city}, {c.country}</T>
                  <T size={13} color={C.muted}>{c.airport} airport</T>
                </View>
                {on ? (
                  <Animated.View entering={ZoomIn.springify().damping(12)}>
                    <Icon name="check" color={C.brandText} size={20} strokeWidth={2.4} />
                  </Animated.View>
                ) : null}
              </Press>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
