import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CategoryChips } from '../../components/home/CategoryChips';
import { CategoryFeed } from '../../components/home/CategoryFeed';
import { rise, TabScene } from '../../components/motion';
import { useTabBarSpace } from '../../components/tabs/GlassTabBar';
import { Icon } from '../../components/ui/icons';
import { GUTTER, Inset, SoftButton, T } from '../../components/ui/kit';
import { Press } from '../../components/ui/Press';
import { CATEGORIES, cityById, type Category } from '../../data/catalog';
import { activeFilterCount } from '../../lib/search';
import { useStore } from '../../lib/store';
import { C } from '../../theme/colors';

export default function Home() {
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const store = useStore();
  const [category, setCategory] = useState<Category>('hotel');
  const city = cityById(store.cityId);
  const unread = store.notices.some((n) => !n.read);
  const filters = activeFilterCount(store.filters);
  const heading = CATEGORIES.find((c) => c.id === category)!.heading;
  const filtersApply = category === 'hotel' || category === 'resort';
  const [refreshing, setRefreshing] = useState(false);
  // There is no server; the refresh re-deals the feed so the gesture still answers.
  const [deal, setDeal] = useState(0);
  const refresh = useCallback(() => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setTimeout(() => {
      setDeal((d) => d + 1);
      setRefreshing(false);
    }, 900);
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <StatusBar style="dark" />
      <TabScene>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: bottom }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.brand} progressViewOffset={insets.top} />}
      >
        <Animated.View entering={rise(0)} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: GUTTER }}>
          <Press
            onPress={() => router.push('/location')}
            accessibilityRole="button"
            accessibilityLabel={`Location, ${city?.city}, ${city?.country}. Change`}
            style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}
          >
            <SoftButton icon="pin" label="Change location" onPress={() => router.push('/location')} />
            <T size={18} color={C.ink} style={{ marginLeft: 12 }} numberOfLines={1}>
              {city?.city}, {city?.country}
            </T>
          </Press>
          <SoftButton icon="bell" label={unread ? 'Notifications, unread' : 'Notifications'} badge={unread} onPress={() => router.push('/notifications')} />
        </Animated.View>

        <Animated.View entering={rise(1)} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: GUTTER, marginTop: 18 }}>
          <Press onPress={() => router.push('/search')} accessibilityRole="search" accessibilityLabel="Search" style={{ flex: 1 }} pressedStyle={{ opacity: 0.8 }} scaleTo={0.98}>
            <Inset style={{ height: 52, paddingHorizontal: 18 }}>
              <Icon name="search" color={C.ink} size={22} />
              <T size={17} color={C.muted} style={{ marginLeft: 12 }}>
                Search...
              </T>
            </Inset>
          </Press>
          <View style={{ marginLeft: 12 }}>
            <SoftButton icon="sliders" label={filters ? `Filters, ${filters} on` : 'Filters'} size={52} onPress={() => router.push('/filters')} />
            {filters && filtersApply ? (
              <View pointerEvents="none" style={{ position: 'absolute', top: -2, right: -2, minWidth: 20, height: 20, borderRadius: 10, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center' }}>
                <T size={11} weight="bold" color={C.onBrand}>{filters}</T>
              </View>
            ) : null}
          </View>
        </Animated.View>

        <Animated.View entering={rise(2)} style={{ marginTop: 18 }}>
          <CategoryChips value={category} onChange={setCategory} />
        </Animated.View>

        <View style={{ marginTop: 22 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: GUTTER, marginBottom: 12, height: 28 }}>
            {/* The heading fades in afresh when the category changes. */}
            <Animated.View key={heading} entering={FadeIn.duration(260)}>
              <T size={20} weight="medium" color={C.ink} accessibilityRole="header">
                {heading}
              </T>
            </Animated.View>
            <Press onPress={() => router.push(`/explore/${category}`)} accessibilityRole="button" accessibilityLabel="See all" hitSlop={10}>
              <T size={15} weight="medium" color={C.brandText}>
                See all
              </T>
            </Press>
          </View>
          <CategoryFeed key={deal} category={category} />
        </View>
      </ScrollView>
      </TabScene>
      {/* Keeps the clock readable once cards scroll up under the status bar. */}
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top, backgroundColor: C.page, opacity: 0.96 }} />
    </View>
  );
}
