import React, { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import Animated, { LinearTransition, ZoomOut } from 'react-native-reanimated';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { HeartButton } from '../../components/cards/PhotoCard';
import { rise, TabScene } from '../../components/motion';
import { useTabBarSpace } from '../../components/tabs/GlassTabBar';
import { Empty, GUTTER, Photo, Scrim, T } from '../../components/ui/kit';
import { Press } from '../../components/ui/Press';
import { Segments, TabHeader } from '../../components/ui/TabHeader';
import { hrefFor, itemFor, type Item } from '../../data/catalog';
import { useStore } from '../../lib/store';
import { C } from '../../theme/colors';

type Filter = 'all' | 'stay' | 'place' | 'flight';

export default function Saved() {
  const store = useStore();
  const bottom = useTabBarSpace();
  const { width } = useWindowDimensions();
  const [filter, setFilter] = useState<Filter>('all');
  const items = store.saved.map(itemFor).filter((i): i is Item => !!i);
  const shown = filter === 'all' ? items : items.filter((i) => i.type === filter);
  const tileW = (width - GUTTER * 2 - 12) / 2;
  const count = (t: Filter) => (t === 'all' ? items.length : items.filter((i) => i.type === t).length);

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <StatusBar style="dark" />
      <TabScene>
      <TabHeader title="Saved" subtitle={`${items.length} ${items.length === 1 ? 'favourite' : 'favourites'}`} />
      <Segments
        value={filter}
        onChange={setFilter}
        options={[
          { id: 'all', label: 'All' },
          { id: 'stay', label: 'Stays', count: count('stay') },
          { id: 'place', label: 'Places', count: count('place') },
          { id: 'flight', label: 'Flights', count: count('flight') },
        ]}
      />
      <ScrollView contentContainerStyle={{ padding: GUTTER, paddingBottom: bottom, flexDirection: 'row', flexWrap: 'wrap', gap: 12 }} showsVerticalScrollIndicator={false}>
        {shown.length === 0 ? (
          <View style={{ width: '100%' }}>
            <Empty
              icon="heart"
              title={filter === 'all' ? 'Nothing saved yet' : 'Nothing here yet'}
              body="Tap the heart on any hotel, place or flight and it will wait for you here."
              action="Start exploring"
              onAction={() => router.navigate('/home')}
            />
          </View>
        ) : (
          shown.map((item, i) => (
            <Animated.View key={`${filter}-${item.id}`} entering={rise(i)} exiting={ZoomOut.duration(220)} layout={LinearTransition.springify().damping(18)}>
            <Press onPress={() => router.push(hrefFor(item) as never)} accessibilityRole="button" accessibilityLabel={`${item.title}, ${item.subtitle}`} scaleTo={0.97}>
              <Photo slug={item.photo} style={{ width: tileW, height: tileW * 1.3, borderRadius: 20 }}>
                <Scrim slug={item.photo} height="60%" />
                <View style={{ position: 'absolute', top: 10, right: 10 }}>
                  <HeartButton saved onToggle={() => store.toggleSave(item.id)} size={34} />
                </View>
                <View style={{ position: 'absolute', left: 12, right: 12, bottom: 12 }}>
                  <T size={15} weight="semibold" color={C.white} numberOfLines={2}>{item.title}</T>
                  <T size={12} color="rgba(255,255,255,0.9)" numberOfLines={1}>{item.subtitle}</T>
                </View>
              </Photo>
            </Press>
            </Animated.View>
          ))
        )}
      </ScrollView>
      </TabScene>
    </View>
  );
}
