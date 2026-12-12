import React, { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { goBack } from '../components/ui/Header';
import { Icon, type IconName } from '../components/ui/icons';
import { GUTTER, Inset, Photo, SoftButton, T } from '../components/ui/kit';
import { Press } from '../components/ui/Press';
import { PLACES, type Category } from '../data/catalog';
import { search } from '../lib/search';
import { useStore } from '../lib/store';
import { C, F } from '../theme/colors';

const ICON: Record<Category, IconName> = { hotel: 'bed', resort: 'pool', place: 'compass', flight: 'plane' };
const HREF: Record<Category, string> = { hotel: '/stay/', resort: '/stay/', place: '/place/', flight: '/flight/' };

export default function Search() {
  const insets = useSafeAreaInsets();
  const store = useStore();
  const [q, setQ] = useState('');
  const hits = search(q);

  const open = (category: Category, id: string) => {
    store.addRecent(q || id);
    router.push(`${HREF[category]}${id}` as never);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.page, paddingTop: insets.top + 8 }}>
      <StatusBar style="dark" />
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: GUTTER, gap: 12 }}>
        <SoftButton icon="chevronLeft" label="Back" onPress={() => goBack()} />
        <Inset style={{ flex: 1, height: 52, paddingHorizontal: 16 }}>
          <Icon name="search" color={C.ink} size={20} />
          <TextInput
            autoFocus
            value={q}
            onChangeText={setQ}
            onSubmitEditing={() => store.addRecent(q)}
            placeholder="Hotels, places, flights…"
            placeholderTextColor={C.muted}
            returnKeyType="search"
            accessibilityLabel="Search"
            style={{ flex: 1, marginLeft: 10, fontFamily: F.regular, fontSize: 17, color: C.ink, paddingVertical: 0 }}
          />
          {q ? (
            <Press onPress={() => setQ('')} accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={10}>
              <Icon name="close" color={C.muted} size={18} />
            </Press>
          ) : null}
        </Inset>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: GUTTER, paddingBottom: insets.bottom + 24 }}>
        {q.trim() ? (
          hits.length ? (
            <Animated.View entering={FadeIn.duration(180)} layout={LinearTransition.duration(220)} style={{ backgroundColor: C.card, borderRadius: 22, overflow: 'hidden' }}>
              {hits.map((h, i) => (
                <Animated.View key={`${h.category}-${h.id}`} entering={FadeInDown.delay(Math.min(i, 8) * 35).duration(260)} layout={LinearTransition.duration(220)}>
                <Press onPress={() => open(h.category, h.id)} accessibilityRole="button" accessibilityLabel={`${h.title}, ${h.subtitle}`} style={{ flexDirection: 'row', alignItems: 'center', padding: 14, borderTopWidth: i ? 1 : 0, borderColor: '#F0F0F0' }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.mist, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={ICON[h.category]} color={C.brandText} size={20} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <T size={16} weight="medium" color={C.ink}>{h.title}</T>
                    <T size={13} color={C.muted}>{h.subtitle}</T>
                  </View>
                  <Icon name="chevronRight" color={C.muted} size={18} />
                </Press>
                </Animated.View>
              ))}
            </Animated.View>
          ) : (
            <View style={{ alignItems: 'center', paddingTop: 60 }}>
              <T size={17} weight="semibold" color={C.ink}>No results for “{q.trim()}”</T>
              <T size={15} color={C.body} style={{ marginTop: 6, textAlign: 'center' }}>Try a city, a country or a hotel name.</T>
            </View>
          )
        ) : (
          <>
            {store.recent.length ? (
              <>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <T size={18} weight="medium" color={C.ink}>Recent searches</T>
                  <Press onPress={store.clearRecent} accessibilityRole="button" hitSlop={8}>
                    <T size={14} weight="medium" color={C.brandText}>Clear</T>
                  </Press>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 26 }}>
                  {store.recent.map((r) => (
                    <Press key={r} onPress={() => setQ(r)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, height: 38, borderRadius: 19, backgroundColor: C.card }}>
                      <Icon name="clock" color={C.muted} size={15} />
                      <T size={14} color={C.ink} style={{ marginLeft: 6 }}>{r}</T>
                    </Press>
                  ))}
                </View>
              </>
            ) : null}
            <T size={18} weight="medium" color={C.ink} style={{ marginBottom: 10 }}>Popular destinations</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {PLACES.map((p) => (
                <Press key={p.id} onPress={() => router.push(`/place/${p.id}`)} accessibilityRole="button" accessibilityLabel={p.name} style={{ width: '47.5%' }}>
                  <Photo slug={p.photo} style={{ height: 110, borderRadius: 18 }} />
                  <T size={15} weight="medium" color={C.ink} style={{ marginTop: 6 }}>{p.name}</T>
                  <T size={13} color={C.muted}>{p.country}</T>
                </Press>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
